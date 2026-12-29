"""Mesh. Separate owner and guest HTTP origins, transactional local storage."""

import argparse
import contextlib
import json
import os
import re
import secrets
import gzip
import sqlite3
import threading
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TYPES = {
    "html": "text/html; charset=utf-8",
    "js": "text/javascript; charset=utf-8",
    "css": "text/css; charset=utf-8",
    "webp": "image/webp",
    "svg": "image/svg+xml",
}
FILES = {
    f.name: (TYPES[f.suffix[1:]], f.read_bytes())
    for f in (ROOT / "static").iterdir()
    if f.is_file() and f.suffix[1:] in TYPES
}
GZIP = {
    k: gzip.compress(body, compresslevel=6)
    for k, (mime, body) in FILES.items()
    if mime.startswith("text/") and len(body) > 900
}
WEEK = 7 * 86400
TOPICS = [
    "Fahrräder reparieren · Hilfe mit Ersatzteilen",
    "Einen Raum für ein Vorhaben finden",
    "Eine App auf Verständlichkeit prüfen",
    "Einen barrierefreien Weg beurteilen",
    "Eine Prognose fachlich prüfen",
    "Gemeinsam einen Kurs vorbereiten",
    "Über einen Berufswechsel sprechen",
    "Einen Text gegenlesen",
    "Ein Gerät im Alltag testen",
    "Etwas ausprobieren",
    "Erfahrungen austauschen",
    "Fachlich mitdenken",
    "Zusammenarbeiten",
]


def token():
    return secrets.token_hex(24)


class Invalid(Exception):
    def __init__(
        self, msg="Diese Einladung ist abgelaufen oder geschlossen.", status=410
    ):
        self.status = status
        super().__init__(msg)


def field(data, key, limit=800, optional=False):
    v = data.get(key, "")
    if not isinstance(v, str) or len(v) > limit or (not optional and not v.strip()):
        raise Invalid("Prüfe deine Eingabe und versuche es noch einmal.", 400)
    return v.strip()


def key(data, k):
    val = field(data, k, 48)
    if not re.fullmatch("[a-f0-9]{48}", val):
        raise Invalid("Der Zugang ist unvollständig.", 403)
    return val


def connect():
    db = sqlite3.connect(config.db, timeout=4)
    db.row_factory = sqlite3.Row
    return db


def init():
    with contextlib.closing(connect()) as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS threads(
        id TEXT PRIMARY KEY, owner TEXT NOT NULL, kind TEXT, question TEXT,
        created INTEGER, closed INTEGER DEFAULT 0, archived INTEGER DEFAULT 0,
        updated INTEGER, outcome TEXT DEFAULT '', rev INTEGER DEFAULT 1);
        CREATE INDEX IF NOT EXISTS user_threads ON threads(owner,updated);
        CREATE TABLE IF NOT EXISTS notes(
        id TEXT PRIMARY KEY, thread TEXT, note TEXT, author TEXT,
        ref TEXT UNIQUE, topic TEXT, ticket TEXT UNIQUE, receiver TEXT, contactA TEXT,
        contactB TEXT, stopped INTEGER DEFAULT 0, posted INTEGER);
        CREATE INDEX IF NOT EXISTS replies ON notes(thread);
        CREATE TABLE IF NOT EXISTS circle(
        thread TEXT PRIMARY KEY, alias TEXT NOT NULL, shared INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS profiles(owner TEXT PRIMARY KEY, bio TEXT, rev INTEGER);
        """)
        db.commit()


def one(db, stmt, *args):
    return db.execute(stmt, args).fetchone()


def active(t, now):
    return bool(
        t and not t["archived"] and not t["closed"] and now < t["created"] + WEEK
    )


def info(t, now):
    return dict(
        id=t["id"],
        question=t["question"],
        kind=t["kind"],
        created=t["created"],
        expires=t["created"] + WEEK,
        active=active(t, now),
        archived=bool(t["archived"]),
        rev=t["rev"],
        outcome=t["outcome"],
        updated=t["updated"],
    )


def bridge(n, side):
    if not n["topic"]:
        return None
    status = "waiting"
    if n["stopped"]:
        status = "closed"
    elif n["contactA"] and n["contactB"]:
        status = "open"
    elif n["contact" + side]:
        status = "accepted"
    return dict(
        topic=n["topic"],
        status=status,
        other=n["contactB" if side == "A" else "contactA"] if status == "open" else "",
    )


def api(db, owner_side, data):
    action = field(data, "action", 28)
    now = int(time.time())

    def thread():
        return one(db, "SELECT * FROM threads WHERE id=?", key(data, "id"))

    def changed(t):
        db.execute("UPDATE threads SET updated=?,rev=rev+1 WHERE id=?", (now, t["id"]))

    def ask(t):
        if not active(t, now):
            raise Invalid()

    if owner_side:
        owner = key(data, "owner")
        if action == "list":
            rows = db.execute(
                "SELECT t.*, (SELECT alias FROM circle WHERE thread=t.id) AS alias, (SELECT count(*) FROM notes n WHERE n.thread=t.id) AS total, EXISTS(SELECT 1 FROM notes n WHERE n.thread=t.id AND n.contactA IS NOT NULL AND n.contactB IS NOT NULL AND n.stopped=0) AS connected, EXISTS(SELECT 1 FROM notes n WHERE n.thread=t.id AND n.topic!='' AND n.stopped=0 AND (n.contactA IS NULL OR n.contactB IS NULL)) AS pending FROM threads t WHERE owner=? ORDER BY updated DESC,rowid DESC",
                (owner,),
            )
            prof = one(db, "SELECT bio,rev FROM profiles WHERE owner=?", owner)
            visible = db.execute(
                """SELECT t.id,t.question,t.kind,c.alias,c.shared
             FROM circle c JOIN threads t ON t.id=c.thread
             WHERE t.owner!=? AND t.archived=0 AND t.closed=0 AND t.created>?
             ORDER BY c.shared DESC LIMIT 100""",
                (owner, now - WEEK),
            )
            return dict(
                circle=[dict(item) for item in visible],
                threads=[
                    dict(
                        **info(t, now),
                        count=t["total"],
                        alias=t["alias"] if active(t, now) else None,
                        connected=bool(t["connected"]),
                        pending=bool(t["pending"])
                    )
                    for t in rows
                ],
                profile=dict(prof) if prof else {"bio": "", "rev": 0},
                guest=guest_url,
                lan=config.lan,
            )
        if action == "profile":
            bio = field(data, "bio", 1200, True)
            old = one(db, "SELECT * FROM profiles WHERE owner=?", owner)
            if data.get("rev") != (old["rev"] if old else 0):
                raise Invalid(
                    "Dein Profil wurde anderswo geändert. Kopiere deinen Text und lade die Seite neu.",
                    409,
                )
            db.execute(
                "INSERT OR REPLACE INTO profiles VALUES(?,?,?)",
                (owner, bio, data["rev"] + 1),
            )
            return dict(bio=bio, rev=data["rev"] + 1)
        if action == "create":
            kind = field(data, "kind", 12)
            if kind not in ["help", "portrait", "intro"]:
                raise Invalid("Unbekannte Frage.", 400)
            q = field(data, "question", 600)
            tid = key(data, "id")
            old = thread()
            if old:
                if old["owner"] != owner or old["question"] != q:
                    raise Invalid(
                        "Diese Fassung wurde bereits geändert. Öffne deine Rückmeldungen.",
                        409,
                    )
            else:
                db.execute(
                    "INSERT INTO threads (id,owner,kind,question,created,updated) VALUES(?,?,?,?,?,?)",
                    (tid, owner, kind, q, now, now),
                )
            return info(thread(), now)
        t = thread()
        if not t or t["owner"] != owner:
            raise Invalid("Diese Frage ist hier nicht verfügbar.", 404)
        if action == "qr" and config.lan:
            import io, base64

            try:
                import qrcode
            except ImportError:
                return {}
            buf = io.BytesIO()
            qrcode.make(guest_url + "#f/" + t["id"]).save(buf, format="PNG")
            return {
                "img": "data:image/png;base64,"
                + base64.b64encode(buf.getvalue()).decode()
            }
        if action in ("share", "unshare"):
            if t["rev"] != data.get("rev"):
                raise Invalid("Die Frage hat sich geändert. Bitte neu laden.", 409)
            if action == "share":
                ask(t)
                db.execute(
                    "INSERT OR REPLACE INTO circle VALUES(?,?,?)",
                    (t["id"], field(data, "alias", 36), now),
                )
            else:
                db.execute("DELETE FROM circle WHERE thread=?", (t["id"],))
            changed(t)
            return info(thread(), now)
        if action == "detail":
            ns = db.execute(
                "SELECT * FROM notes WHERE thread=? ORDER BY rowid DESC", (t["id"],)
            )
            return dict(
                **info(t, now),
                notes=[
                    dict(
                        id=n["ref"],
                        author=n["author"],
                        note=n["note"],
                        posted=n["posted"],
                        bridge=bridge(n, "A"),
                    )
                    for n in ns
                ]
            )
        if action in ["archive", "restore", "close", "outcome", "purge"]:
            if t["rev"] != data.get("rev"):
                raise Invalid(
                    "Es gibt einen neueren Stand. Bitte lade die Frage erneut.", 409
                )
            if action != "outcome":
                db.execute("DELETE FROM circle WHERE thread=?", (t["id"],))
            if action == "purge":
                if not t["archived"]:
                    raise Invalid("Erst ablegen.", 409)
                db.execute("DELETE FROM notes WHERE thread=?", (t["id"],))
                db.execute("DELETE FROM threads WHERE id=?", (t["id"],))
                return {}
            if action == "outcome":
                db.execute(
                    "UPDATE threads SET outcome=? WHERE id=?",
                    (field(data, "outcome", 600, True), t["id"]),
                )
            else:
                db.execute(
                    "UPDATE threads SET archived=?,closed=1 WHERE id=?",
                    (int(action == "archive"), t["id"]),
                )
            changed(t)
            return info(thread(), now)
        if action == "decide":
            n = one(
                db,
                "SELECT * FROM notes WHERE ref=? AND thread=?",
                key(data, "noteId"),
                t["id"],
            )
    else:
        if action in ["read", "reply", "receipt"]:
            t = thread()
            if action == "receipt":
                n = one(
                    db,
                    "SELECT * FROM notes WHERE id=? AND thread=?",
                    key(data, "noteId"),
                    data["id"],
                )
                if not n or not t or t["archived"]:
                    raise Invalid()
                return dict(
                    outcome=t["outcome"],
                    ticket=(
                        n["ticket"]
                        if active(t, now) and not n["receiver"] and not n["stopped"]
                        else ""
                    ),
                    claimed=bool(n["receiver"]),
                    introduced=bool(n["topic"]),
                    active=active(t, now),
                )
            ask(t)
            if action == "read":
                return dict(
                    question=t["question"], kind=t["kind"], expires=t["created"] + WEEK
                )
            nid = key(data, "noteId")
            topic = field(data, "topic", 60, True)
            if topic and topic not in TOPICS:
                raise Invalid("Bitte wähle einen Anlass.", 400)
            note = field(data, "note", 800, bool(topic))
            author = field(data, "author", 48, True)
            n = one(db, "SELECT * FROM notes WHERE id=?", nid)
            if n:
                if (n["thread"], n["note"], n["author"], n["topic"]) != (
                    t["id"],
                    note,
                    author,
                    topic,
                ):
                    raise Invalid(
                        "Diese Rückmeldung liegt schon in einer anderen Fassung vor.",
                        409,
                    )
            else:
                if (
                    one(db, "SELECT count(*) FROM notes WHERE thread=?", t["id"])[0]
                    >= 100
                ):
                    raise Invalid("Für diese Frage ist das Antwortlimit erreicht.", 429)
                db.execute(
                    "INSERT INTO notes(id,thread,note,author,topic,ticket,posted,ref) VALUES(?,?,?,?,?,?,?,?)",
                    (
                        nid,
                        t["id"],
                        note,
                        author,
                        topic,
                        token() if topic else None,
                        now,
                        token(),
                    ),
                )
                changed(t)
            return dict(saved=True)
        if action in ["join", "decide", "status"]:
            n = one(db, "SELECT * FROM notes WHERE ticket=?", key(data, "ticket"))
            if not n:
                raise Invalid()
            t = one(db, "SELECT * FROM threads WHERE id=?", n["thread"])
            if not t or t["archived"]:
                raise Invalid()
            receiver = key(data, "receiver")
            if n["receiver"] and n["receiver"] != receiver:
                raise Invalid(
                    "Diese Einladung wurde schon auf einem anderen Gerät angenommen."
                )
            if action == "status":
                if not n["receiver"]:
                    ask(t)
                return dict(
                    bridge=bridge(n, "B"),
                    claimed=bool(n["receiver"]),
                    active=active(t, now),
                )
            if action == "join":
                ask(t)
                db.execute(
                    "UPDATE notes SET receiver=? WHERE id=?", (receiver, n["id"])
                )
                return dict(claimed=True)
            if n["receiver"] != receiver:
                raise Invalid()
    if action == "decide" and n and n["topic"]:
        ask(t)
        if n["stopped"] or (n["contactA"] and n["contactB"]):
            raise Invalid(
                "Diese Vorstellung ist abgeschlossen. Bitte aktualisieren.", 409
            )
        if data.get("yes") is True:
            col = "contactA" if owner_side else "contactB"
            db.execute(
                "UPDATE notes SET " + col + "=? WHERE id=?",
                (field(data, "contact", 160), n["id"]),
            )
        elif data.get("yes") is False:
            db.execute(
                "UPDATE notes SET stopped=1,contactA=NULL,contactB=NULL WHERE id=?",
                (n["id"],),
            )
        else:
            raise Invalid("Bitte entscheide dich.", 400)
        changed(t)
        return bridge(
            one(db, "SELECT * FROM notes WHERE id=?", n["id"]),
            "A" if owner_side else "B",
        )
    raise Invalid("Diese Aktion ist nicht verfügbar.", 404)


class Handler(BaseHTTPRequestHandler):
    timeout = 8

    def log_message(self, *args):
        pass

    def send(self, status, mime, body, zipped=False):
        self.send_response(status)
        self.send_header("Content-Type", mime)
        if zipped:
            self.send_header("Content-Encoding", "gzip")
            self.send_header("Vary", "Accept-Encoding")
        self.send_header("Content-Length", str(len(body)))
        self.send_header(
            "Cache-Control",
            "no-store" if "webp" not in mime else "private, max-age=3600",
        )
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; img-src 'self' data:",
        )
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        with contextlib.suppress(BrokenPipeError, ConnectionResetError):
            self.wfile.write(body)

    def answer(self, obj, status=200):
        self.send(status, "application/json", json.dumps(obj).encode())

    def allowed(self):
        return self.headers.get("Host") == self.server.host

    def do_GET(self):
        if not self.allowed():
            return self.answer({}, 403)
        k = self.path.split("?")[0][1:] or (
            "index.html" if self.server.owner else "guest.html"
        )
        if k not in FILES or k in (
            ["guest.html", "guest.js"]
            if self.server.owner
            else ["index.html", "app.js"]
        ):
            return self.answer({}, 404)
        if k in GZIP and "gzip" in self.headers.get("Accept-Encoding", ""):
            self.send(200, FILES[k][0], GZIP[k], True)
        else:
            self.send(200, *FILES[k])

    def do_POST(self):
        try:
            if (
                not self.allowed()
                or self.path != "/api"
                or self.headers.get("Origin") != "http://" + self.server.host
                or self.headers.get_content_type() != "application/json"
            ):
                raise Invalid("Zugriff nicht möglich.", 403)
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size < 16384:
                raise Invalid("Bitte kürze die Eingabe.", 413)
            d = json.loads(self.rfile.read(size))
            if not isinstance(d, dict):
                raise ValueError()
            with contextlib.closing(connect()) as db:
                with db:
                    db.execute(
                        "BEGIN"
                        if d.get("action")
                        in ("list", "detail", "read", "receipt", "status", "qr")
                        else "BEGIN IMMEDIATE"
                    )
                    result = api(db, self.server.owner, d)
            self.answer(result)
        except Invalid as e:
            self.answer(dict(error=str(e)), e.status)
        except (ValueError, RecursionError, UnicodeError):
            self.answer(dict(error="Diese Eingabe konnte nicht gelesen werden."), 400)
        except (sqlite3.Error, OSError):
            self.answer(
                dict(error="Speicher nicht verfügbar. Bitte erneut versuchen."), 503
            )


def serve(addr, port, owner):
    s = ThreadingHTTPServer((addr, port), Handler)
    s.host = addr + ":" + str(port)
    s.owner = owner
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


if __name__ == "__main__":
    os.umask(0o077)
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", default=43870, type=int)
    parser.add_argument(
        "--db",
        default=str(
            Path.home()
            / "Library"
            / "Application Support"
            / "Mesh Atelier"
            / "mesh.sqlite"
        ),
    )
    parser.add_argument(
        "--lan", default="", help="Optional private IPv4 interface for guest links"
    )
    parser.add_argument("--open", action="store_true")
    config = parser.parse_args()
    if config.lan:
        import ipaddress

        ip = ipaddress.IPv4Address(config.lan)
        if not ip.is_private or ip.is_unspecified or ip.is_loopback:
            parser.error("Private WLAN-Adresse erforderlich.")
    Path(config.db).parent.mkdir(parents=True, exist_ok=True)
    init()
    guest = serve(config.lan or "127.0.0.1", config.port + 1, False)
    guest_url = "http://" + guest.host + "/"
    home = serve("127.0.0.1", config.port, True)
    url = "http://" + home.host + "/"
    print("Mesh", url, "· Gast", guest_url, flush=True)
    if config.open:
        webbrowser.open(url)
    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        pass
