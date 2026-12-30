"""Private extensions to the Mesh field trial. Additive, no copy of pilot data."""

import base64
import binascii
import struct
import zlib
import secrets
from flask import abort

# A contact is optional. This reserved value never appears as a contact detail.
IN_APP = "#mesh-intern-v1#"
AVAIL = {"open", "think", "together", "paid", "role", "quiet"}
KINDS = {"question", "table", "project", "opportunity"}
ACTIONS = {
    "enable",
    "profile",
    "photo",
    "save",
    "relate",
    "mirror",
    "reflect",
    "withdraw",
    "message",
    "erase",
    "mute",
    "closeIntro",
    "clearProfile",
    "forgetReply",
    "reopen",
    "pause",
    "forgetPhoto",
}


def schema(db):
    db.executescript("""
    CREATE TABLE IF NOT EXISTS circle_person(
        person INTEGER PRIMARY KEY REFERENCES member ON DELETE CASCADE,
        enabled INTEGER NOT NULL, available TEXT NOT NULL DEFAULT 'open', bio TEXT NOT NULL DEFAULT '',
        portrait BLOB, image_key TEXT NOT NULL DEFAULT '', changed INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS circle_meta(
        post INTEGER PRIMARY KEY REFERENCES post ON DELETE CASCADE, kind TEXT NOT NULL,
        budget TEXT NOT NULL DEFAULT '', place TEXT NOT NULL DEFAULT '', prompt TEXT NOT NULL DEFAULT '',
        done INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS circle_mark(
        post INTEGER REFERENCES post ON DELETE CASCADE, person INTEGER REFERENCES member ON DELETE CASCADE,
        kind TEXT NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY(post,person,kind));
    CREATE TABLE IF NOT EXISTS circle_mirror(
        id INTEGER PRIMARY KEY AUTOINCREMENT, asker INTEGER NOT NULL REFERENCES member ON DELETE CASCADE,
        witness INTEGER NOT NULL REFERENCES member ON DELETE CASCADE, question INTEGER NOT NULL,
        ts INTEGER NOT NULL, answer TEXT NOT NULL DEFAULT '', updated INTEGER NOT NULL DEFAULT 0,
        closed INTEGER NOT NULL DEFAULT 0, CHECK(asker<>witness));
    CREATE TABLE IF NOT EXISTS circle_message(
        id INTEGER PRIMARY KEY AUTOINCREMENT, sender INTEGER NOT NULL REFERENCES member ON DELETE CASCADE,
        receiver INTEGER REFERENCES member ON DELETE CASCADE,
        room INTEGER REFERENCES intro ON DELETE CASCADE, body TEXT NOT NULL, ts INTEGER NOT NULL,
        CHECK((receiver IS NULL) <> (room IS NULL)), CHECK(sender<>receiver));
    CREATE TABLE IF NOT EXISTS circle_mute(
        person INTEGER REFERENCES member ON DELETE CASCADE, other INTEGER REFERENCES member ON DELETE CASCADE,
        PRIMARY KEY(person,other), CHECK(person<>other));
    CREATE TABLE IF NOT EXISTS circle_consent(
        pair INTEGER PRIMARY KEY REFERENCES intro ON DELETE CASCADE, ts INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS msg_to ON circle_message(receiver,id);
    CREATE INDEX IF NOT EXISTS msg_from ON circle_message(sender,id);
    CREATE INDEX IF NOT EXISTS mirrors ON circle_mirror(witness,asker);
    CREATE INDEX IF NOT EXISTS by_author ON post(person,ts);
    """)


def require(ok, msg="Das ist hier nicht möglich.", status=400):
    if not ok:
        abort(status, description=msg)


def enable(db, uid, t):
    db.execute(
        "INSERT OR IGNORE INTO circle_person(person,enabled) VALUES(?,?)", (uid, t)
    )


def clear(db, uid):
    """Member is tombstoned on leave, so remove both sides explicitly."""
    for table, clause in (
        ("circle_message", "sender=? OR receiver=?"),
        ("circle_mirror", "asker=? OR witness=?"),
        ("circle_mark", "person=?"),
        ("circle_mute", "person=? OR other=?"),
        ("circle_person", "person=?"),
    ):
        db.execute(f"DELETE FROM {table} WHERE {clause}", (uid,) * clause.count("?"))


def enabled(db, uid):
    return db.execute(
        "SELECT available FROM circle_person WHERE person=?", (uid,)
    ).fetchone()


def muted(db, a, b):
    return db.execute(
        "SELECT 1 FROM circle_mute WHERE (person=? AND other=?) OR (person=? AND other=?)",
        (a, b, b, a),
    ).fetchone()


def can_reach(db, a, b):
    if a == b:
        return False
    return bool(
        db.execute(
            """SELECT 1 FROM member WHERE id=? AND joined IS NOT NULL AND disabled=0""",
            (b,),
        ).fetchone()
    ) and not muted(db, a, b)


def trio(db, pid):
    return db.execute(
        """SELECT i.*,p.person FROM intro i JOIN post p ON p.id=i.post
       JOIN member a ON a.id=p.person AND a.disabled=0
       JOIN member b ON b.id=i.candidate AND b.disabled=0
       JOIN member v ON v.id=i.via AND v.disabled=0 WHERE i.id=?""",
        (pid,),
    ).fetchone()


def intro_opened(db, pid, t):
    i = trio(db, pid)
    if i and i["a"] and i["b"] and not i["stopped"]:
        db.execute("INSERT OR IGNORE INTO circle_consent VALUES(?,?)", (pid, t))


def picture_blob(raw):
    # Only a tiny fixed RGB palette and pixel indices arrive. No user file, EXIF,
    # image parser, paths or executable SVG data ever enter the app or database.
    try:
        pixels = base64.b64decode(raw, validate=True)
    except (binascii.Error, ValueError):
        abort(400, description="Das Bild lässt sich nicht lesen.")
    size = 72
    require(len(pixels) == 768 + size * size, "Bitte wähle das Bild neu aus.")

    def chunk(name, data):
        return (
            struct.pack(">I", len(data))
            + name
            + data
            + struct.pack(">I", binascii.crc32(name + data))
        )

    scanlines = b"".join(
        b"\x00" + pixels[i : i + size] for i in range(768, len(pixels), size)
    )
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 3, 0, 0, 0))
        + chunk(b"PLTE", pixels[:768])
        + chunk(b"IDAT", zlib.compress(scanlines))
        + chunk(b"IEND", b"")
    )


def post_meta(db, pid, d, field, uid):
    kind = d.get("kind", "question")
    require(kind in tuple(KINDS))
    if kind == "question":
        return
    require(enabled(db, uid), "Bitte aktiviere diese Funktionen zuerst.", 403)
    budget = field("budget", 55) if kind == "project" else ""
    place = (
        field("place", 80)
        if kind in ("project", "opportunity") and d.get("place")
        else ""
    )
    prompt = field("prompt", 160) if kind == "table" else ""
    db.execute(
        "INSERT INTO circle_meta(post,kind,budget,place,prompt) VALUES(?,?,?,?,?)",
        (pid, kind, budget, place, prompt),
    )


def state(db, uid, members, posts, pairs):
    def get(sql, *args):
        return [dict(row) for row in db.execute(sql, args)]

    people = {m["id"]: m for m in members}
    public = get("SELECT person,bio,available,image_key FROM circle_person")
    for row in public:
        if row["person"] in people:
            people[row["person"]].update(
                ready=True,
                bio=row["bio"],
                available=row["available"],
                image=row["image_key"],
            )
    own = uid in people and bool(people[uid].get("ready"))
    byid = {p["id"]: p for p in posts}
    for v in get("SELECT * FROM circle_meta"):
        if v["post"] in byid:
            byid[v.pop("post")].update(v)
    for m in get(
        """SELECT cm.* FROM circle_mark cm JOIN member m ON m.id=cm.person
      JOIN post p ON p.id=cm.post WHERE m.disabled=0 AND
      (cm.person=? OR (cm.kind='relate' AND p.person=?))""",
        uid,
        uid,
    ):
        p = byid.get(m["post"])
        if not p:
            continue
        if m["person"] == uid:
            p["saved" if m["kind"] == "save" else "related"] = True
        elif m["kind"] == "relate":
            p.setdefault("support", []).append(dict(person=m["person"], ts=m["ts"]))
    mirrors = [
        m
        for m in get(
            "SELECT * FROM circle_mirror WHERE ? IN (asker,witness) ORDER BY id DESC",
            uid,
        )
        if m["asker"] in people and m["witness"] in people
    ]
    # Group membership is derived from completed introductions, never from a client-supplied list.
    rooms = {i["id"] for i in pairs if i["status"] == "open"}
    messages = []
    for msg in get(
        """SELECT * FROM circle_message WHERE sender=? OR receiver=? OR room IN
      (SELECT i.id FROM intro i JOIN post p ON p.id=i.post WHERE ? IN(i.candidate,i.via,p.person))
      ORDER BY id""",
        uid,
        uid,
        uid,
    ):
        if msg["sender"] not in people:
            continue
        if msg["room"] is not None:
            if msg["room"] not in rooms:
                continue
        elif msg["receiver"] not in people:
            continue
        messages.append(msg)
    return dict(
        ready=own,
        mirrors=mirrors,
        messages=messages,
        muted=[
            r[0]
            for r in db.execute("SELECT other FROM circle_mute WHERE person=?", (uid,))
        ],
    )


def act(db, u, t, action, d, one, number, field):
    def flag(name="on"):
        value = d.get(name)
        require(type(value) is bool)
        return value

    def allowed(other):
        require(
            can_reach(db, u, other) and enabled(db, other),
            "Das ist mit dieser Person gerade nicht möglich.",
            403,
        )

    def rate(table, col, n, seconds=86400):
        require(
            one(f"SELECT count(*) FROM {table} WHERE {col}=? AND ts>?", u, t - seconds)[
                0
            ]
            < n,
            "Das waren viele Anfragen. Bitte mach eine Pause.",
            429,
        )

    if action == "enable":
        require(d.get("accepted") is True, "Bitte bestätige zuerst den Hinweis.")
        enable(db, u, t)
        return
    if action == "mute":
        other = number("other")
        require(
            other != u
            and one("SELECT 1 FROM member WHERE id=? AND joined IS NOT NULL", (other))
        )
        if flag():
            db.execute("INSERT OR IGNORE INTO circle_mute VALUES(?,?)", (u, other))
        else:
            db.execute("DELETE FROM circle_mute WHERE person=? AND other=?", (u, other))
        return
    if action == "forgetReply":
        require(
            db.execute(
                "DELETE FROM reply WHERE id=? AND person=?", (number("id"), u)
            ).rowcount,
            "Antwort nicht verfügbar.",
            404,
        )
        return
    if action == "closeIntro":
        pid = number("id")
        i = trio(db, pid)
        require(
            i and u in (i["person"], i["candidate"]) and not i["stopped"], status=403
        )
        db.execute("UPDATE intro SET stopped=1,a=NULL,b=NULL WHERE id=?", (pid,))
        db.execute("DELETE FROM circle_message WHERE room=?", (pid,))
        return
    require(enabled(db, u), "Bitte lies den Hinweis zu den neuen Funktionen.", 403)
    if action == "profile":
        require(d.get("confirm") is True, "Bitte prüfe deine Freigabe.")
        avail = field("available", 12)
        require(avail in AVAIL)
        bio = field("bio", 420) if d.get("bio") else ""
        db.execute(
            "UPDATE circle_person SET bio=?,available=?,changed=? WHERE person=?",
            (bio, avail, t, u),
        )
    elif action == "clearProfile":
        db.execute(
            "UPDATE circle_person SET bio='',available='open',changed=? WHERE person=?",
            (t, u),
        )
    elif action == "photo":
        require(d.get("confirm") is True)
        blob = picture_blob(field("image", 7936))
        db.execute(
            "UPDATE circle_person SET portrait=?,image_key=? WHERE person=?",
            (blob, secrets.token_hex(8), u),
        )
    elif action == "forgetPhoto":
        db.execute(
            "UPDATE circle_person SET portrait=NULL,image_key='' WHERE person=?", (u,)
        )
    elif action in ("save", "relate"):
        pid = number("id")
        post = one(
            """SELECT p.person FROM post p JOIN member m ON m.id=p.person
              WHERE p.id=? AND m.disabled=0 AND NOT EXISTS (SELECT 1 FROM flag WHERE person=? AND post=p.id)""",
            pid,
            u,
        )
        require(post, "Diese Frage ist nicht mehr verfügbar.", 404)
        if flag():
            if action == "relate":
                require(
                    can_reach(db, u, post["person"]),
                    "Diese Reaktion ist nicht möglich.",
                    403,
                )
            db.execute(
                "INSERT OR IGNORE INTO circle_mark VALUES(?,?,?,?)", (pid, u, action, t)
            )
        else:
            db.execute(
                "DELETE FROM circle_mark WHERE post=? AND person=? AND kind=?",
                (pid, u, action),
            )
    elif action == "mirror":
        other = number("other")
        allowed(other)
        q = number("question")
        require(q <= 3)
        require(
            enabled(db, other)["available"] != "quiet",
            "Die Person möchte gerade keine Anfragen.",
            409,
        )
        rate("circle_mirror", "asker", 6)
        require(
            not one(
                "SELECT 1 FROM circle_mirror WHERE asker=? AND witness=? AND (updated=0 OR ts>?)",
                u,
                other,
                t - 86400,
            ),
            "Du hast diese Person bereits gefragt. Gib ihr etwas Zeit.",
            409,
        )
        db.execute(
            "INSERT INTO circle_mirror(asker,witness,question,ts) VALUES(?,?,?,?)",
            (u, other, q, t),
        )
    elif action in ("reflect", "withdraw"):
        mid = number("id")
        m = one("SELECT * FROM circle_mirror WHERE id=?", mid)
        require(m and u in (m["asker"], m["witness"]), status=403)
        if action == "withdraw":
            db.execute("DELETE FROM circle_mirror WHERE id=?", (mid,))
        else:
            require(m["witness"] == u and not m["updated"], status=403)
            allowed(m["asker"])
            skip = d.get("skip") is True
            body = "" if skip else field("body", 800)
            db.execute(
                "UPDATE circle_mirror SET answer=?,updated=?,closed=? WHERE id=?",
                (body, t, int(skip), mid),
            )
    elif action == "message":
        body = field("body", 1000)
        rate("circle_message", "sender", 45, 300)
        rate("circle_message", "sender", 250)
        if "room" in d:
            require("other" not in d and "proposal" not in d)
            rid = number("room")
            room = trio(db, rid)
            require(
                room and room["a"] and room["b"] and not room["stopped"],
                "Die Vorstellung ist nicht offen.",
                403,
            )
            participants = {room["candidate"], room["person"], room["via"]}
            require(u in participants, status=403)
            for other in participants - {u}:
                allowed(other)
            db.execute(
                "INSERT INTO circle_message(sender,room,body,ts) VALUES(?,?,?,?)",
                (u, rid, body, t),
            )
        else:
            other = number("other")
            allowed(other)
            if "proposal" in d:
                require(
                    d["proposal"] in ("together", "paid", "role")
                    and enabled(db, other)["available"] == d["proposal"],
                    "Die Person hat ihre Auswahl geändert. Bitte öffne ihr Profil erneut.",
                    409,
                )
            if enabled(db, other)["available"] == "quiet":
                require(
                    one(
                        "SELECT 1 FROM circle_message WHERE sender=? AND receiver=?",
                        other,
                        u,
                    )
                    or one(
                        """SELECT 1 FROM intro i JOIN post p ON p.id=i.post
                       WHERE i.stopped=0 AND i.a IS NOT NULL AND i.b IS NOT NULL
                       AND ? IN (p.person,i.candidate) AND ? IN (p.person,i.candidate)""",
                        other,
                        u,
                    ),
                    "Diese Person möchte gerade keine neuen Nachrichten.",
                    409,
                )
            db.execute(
                "INSERT INTO circle_message(sender,receiver,body,ts) VALUES(?,?,?,?)",
                (u, other, body, t),
            )
    elif action == "erase":
        require(
            db.execute(
                "DELETE FROM circle_message WHERE id=? AND sender=?", (number("id"), u)
            ).rowcount,
            "Nachricht nicht mehr verfügbar.",
            404,
        )
    elif action in ("pause", "reopen"):
        pid = number("id")
        require(one("SELECT 1 FROM post WHERE id=? AND person=?", pid, u), status=403)
        db.execute(
            "INSERT OR IGNORE INTO circle_meta(post,kind) VALUES(?,'question')", (pid,)
        )
        db.execute(
            "UPDATE circle_meta SET done=? WHERE post=?", (int(action == "pause"), pid)
        )
    else:
        abort(400)
