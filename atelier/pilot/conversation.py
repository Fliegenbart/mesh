"""Member-only, stateless Qwen requests over a dedicated Unix socket.

Only the action time, consent version and short rate-limit counters exist in SQLite.
No background transmission, hosted fallback, token, profile or tool call.
"""

import http.client
import importlib.util
import json
import os
from pathlib import Path
import socket
import time
from flask import abort, jsonify

# The release allowlist packs just the same audited model adapter next to this module.
_here = Path(__file__).resolve()
_path = _here.with_name("dialog_core.py")
if not _path.is_file():
    _path = _here.parents[2] / "werkstatt" / "dialog.py"
_spec = importlib.util.spec_from_file_location("mesh_question_bank", _path)
core = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(core)

SOCKET = os.getenv("PILOT_QWEN_SOCKET", "")
CONSENT = "qwen-1"
UNAVAILABLE = "Die KI ist gerade nicht erreichbar. Deine Eingabe bleibt hier. Du kannst im Browser weitermachen."
BUSY = "Die KI hat gerade alle Hände voll. Versuch es gleich noch einmal oder bleib im Browser."


def schema(db):
    db.execute("""CREATE TABLE IF NOT EXISTS work_model_use(
          person INTEGER PRIMARY KEY REFERENCES member ON DELETE CASCADE,
          stamp INTEGER NOT NULL, version TEXT NOT NULL, minute INTEGER NOT NULL,
          count INTEGER NOT NULL, lease INTEGER NOT NULL)""")


class ModelSocket(http.client.HTTPConnection):
    def connect(self):
        self.sock = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        self.sock.settimeout(self.timeout)
        self.sock.connect(SOCKET)


def transport(body, deadline):
    if not SOCKET or len(body) > 34000:
        raise core.DialogError("No socket")
    left = deadline - time.monotonic()
    if left < 0.2:
        raise core.DialogError("Deadline")
    conn = ModelSocket("localhost", timeout=min(7, left))
    try:
        conn.request(
            "POST", "/v1/chat/completions", body, {"Content-Type": "application/json"}
        )
        res = conn.getresponse()
        if res.status != 200:
            raise core.DialogError("Unavailable")
        return json.loads(res.read(65536))
    finally:
        conn.close()


def respond(db, member, t, d):
    if (
        set(d) != {"action", "actor", "consent", "kind", "turns"}
        or d.get("consent") != CONSENT
    ):
        abort(403, description="Für jede KI-Anfrage brauchen wir dein Einverständnis.")
    if type(d.get("actor")) is not int or d.get("actor") != member["id"]:
        abort(403, description="Bitte melde dich erneut an.")
    if not SOCKET:
        abort(503, description=UNAVAILABLE)
    kind = d.get("kind")
    turns = d.get("turns")
    try:
        core.messages(turns, kind)
    except (ValueError, TypeError):
        abort(
            400, description="Bitte prüfe deine Eingaben und kürze sie gegebenenfalls."
        )
    u = member["id"]
    row = db.execute("SELECT * FROM work_model_use WHERE person=?", (u,)).fetchone()
    count = (row["count"] if row and row["minute"] == t // 60 else 0) + 1
    if (
        count > 18
        or (row and row["lease"] > t)
        or db.execute(
            "SELECT count(*) FROM work_model_use WHERE lease>?", (t,)
        ).fetchone()[0]
        >= 4
    ):
        abort(429, description=BUSY)
    lease = t + 18
    db.execute(
        """INSERT OR REPLACE INTO work_model_use(person,stamp,version,minute,count,lease)
        VALUES(?,?,?,?,?,?)""",
        (u, t, CONSENT, t // 60, count, lease),
    )
    # Never hold the circle's write lock while waiting for the GPU.
    db.commit()
    deadline = time.monotonic() + 12

    def relay(body):
        return transport(body, deadline)

    try:
        result = core.predict(turns, kind, "vllm", relay=relay)
        mark = core.focus(turns, result, "vllm", relay=relay) if kind == "ask" else ""
    except (core.DialogError, ValueError, TypeError, OverflowError, RecursionError):
        abort(503, description=UNAVAILABLE)
    finally:
        db.execute(
            "UPDATE work_model_use SET lease=0 WHERE person=? AND lease=?", (u, lease)
        )
        db.commit()
    if not db.execute(
        """SELECT 1 FROM member WHERE id=? AND disabled=0 AND session=?
            AND NOT EXISTS(SELECT 1 FROM pilot_end)""",
        (u, member["session"]),
    ).fetchone():
        abort(403, description="Das Gespräch ist beendet.")
    return jsonify(text=result, focus=mark, model="Qwen3.5-9B")
