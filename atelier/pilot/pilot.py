"""Closed Mesh field trial. No demo data and no access to the atelier database."""

import argparse, contextlib, hashlib, json, os, secrets, sqlite3, time
from pathlib import Path
from urllib.parse import urlparse
from datetime import datetime
from zoneinfo import ZoneInfo
from flask import Flask, request, jsonify, send_from_directory, abort, Response
import circle
import teamwork
import conversation

HERE = Path(__file__).resolve().parent
ORIGIN = os.getenv("PILOT_ORIGIN", "http://127.0.0.1:43890")
LOCAL = ORIGIN == "http://127.0.0.1:43890"
site = urlparse(ORIGIN)
if not LOCAL and (
    site.scheme != "https"
    or not site.hostname
    or site.username
    or site.path
    or site.query
    or site.fragment
):
    raise ValueError("PILOT_ORIGIN needs an HTTPS origin without a trailing slash")
DB = Path(
    os.environ.get("PILOT_DB", str(Path.home() / ".mesh-testkreis" / "test.sqlite"))
)
CONTACT = os.getenv("PILOT_CONTACT", "")
if not LOCAL and (not CONTACT or "PILOT_DB" not in os.environ):
    raise ValueError("Set PILOT_DB and PILOT_CONTACT")
COOKIE = "mesh_trial" if LOCAL else "__Host-mesh_trial"
TEAM_COOKIE = "mesh_team" if LOCAL else "__Host-mesh_team"
WEEK = 604800
RETENTION = 30 * 86400
REASONS = [
    "Ich wollte wissen, was aus einer Frage wurde.",
    "Ich habe auf eine Antwort gewartet.",
    "Ich wollte selbst etwas fragen.",
    "Jemand hat mich erinnert.",
    "Ich war einfach neugierig.",
    "Etwas anderes.",
]
app = Flask(__name__, static_folder=None)
app.config.update(MAX_CONTENT_LENGTH=8192, TRUSTED_HOSTS=[site.hostname])
os.umask(0o077)


def digest(s):
    return hashlib.sha256(s.encode()).hexdigest()


def now():
    return int(time.time())


def day(ts):
    return datetime.fromtimestamp(ts, ZoneInfo("Europe/Berlin")).date().toordinal()


def require(ok, msg="Das ist hier nicht möglich.", code=400):
    if not ok:
        abort(code, description=msg)


@contextlib.contextmanager
def connection():
    DB.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    with contextlib.closing(sqlite3.connect(DB, timeout=5)) as db:
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA foreign_keys=ON")
        with db:
            yield db


def init():
    with connection() as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS pilot_end(
          singleton INTEGER PRIMARY KEY CHECK(singleton=1),finished INTEGER NOT NULL,
          due INTEGER NOT NULL CHECK(due>finished),purged INTEGER);
        CREATE TABLE IF NOT EXISTS member(
         id INTEGER PRIMARY KEY CHECK(id BETWEEN 1 AND 50),wave TEXT,invited INTEGER,
         token TEXT UNIQUE,session TEXT UNIQUE,until INTEGER,alias TEXT COLLATE NOCASE UNIQUE,
         joined INTEGER,disabled INTEGER DEFAULT 0);
        CREATE TABLE IF NOT EXISTS pulse(person INTEGER PRIMARY KEY REFERENCES member ON DELETE CASCADE,reason TEXT);
        CREATE TABLE IF NOT EXISTS visit(person INTEGER REFERENCES member ON DELETE CASCADE,
         d INTEGER,PRIMARY KEY(person,d));
        CREATE TABLE IF NOT EXISTS post(id INTEGER PRIMARY KEY AUTOINCREMENT,person INTEGER REFERENCES member ON DELETE CASCADE,
         body TEXT,topic TEXT,ts INTEGER,result TEXT DEFAULT '',updated INTEGER DEFAULT 0);
        CREATE TABLE IF NOT EXISTS reply(id INTEGER PRIMARY KEY AUTOINCREMENT,post INTEGER REFERENCES post ON DELETE CASCADE,
         person INTEGER REFERENCES member ON DELETE CASCADE,body TEXT,ts INTEGER,helpful INTEGER DEFAULT 0);
        CREATE TABLE IF NOT EXISTS follow(post INTEGER REFERENCES post ON DELETE CASCADE,
         person INTEGER REFERENCES member ON DELETE CASCADE,ts INTEGER,seen INTEGER DEFAULT 0,PRIMARY KEY(post,person));
        CREATE TABLE IF NOT EXISTS intro(id INTEGER PRIMARY KEY AUTOINCREMENT,post INTEGER REFERENCES post ON DELETE CASCADE,
         via INTEGER REFERENCES member ON DELETE CASCADE,candidate INTEGER REFERENCES member ON DELETE CASCADE,
         a TEXT,b TEXT,stopped INTEGER DEFAULT 0,ts INTEGER,UNIQUE(post,candidate));
        CREATE TABLE IF NOT EXISTS flag(post INTEGER REFERENCES post ON DELETE CASCADE,person INTEGER REFERENCES member ON DELETE CASCADE,
         ts INTEGER,PRIMARY KEY(post,person));
        """)
        circle.schema(db)
        teamwork.schema(db)
        conversation.schema(db)


def lifecycle(db):
    return db.execute(
        "SELECT finished,due,purged FROM pilot_end WHERE singleton=1"
    ).fetchone()


def finish(db):
    db.execute("BEGIN IMMEDIATE")
    t = now()
    db.execute(
        "INSERT OR IGNORE INTO pilot_end(singleton,finished,due) VALUES(1,?,?)",
        (t, t + RETENTION),
    )
    return dict(lifecycle(db))


def purge_due(db):
    # No writes while the trial is open. Recheck under the write lock at expiry.
    state = lifecycle(db)
    if not state or state["purged"] is not None or now() < state["due"]:
        return False
    db.execute("PRAGMA secure_delete=ON")
    db.execute("BEGIN IMMEDIATE")
    state = lifecycle(db)
    if not state or state["purged"] is not None or now() < state["due"]:
        return False
    # Foreign keys cascade to all participant-related rows.
    db.execute("DELETE FROM work_team")
    db.execute("DELETE FROM member")
    db.execute("UPDATE pilot_end SET purged=? WHERE singleton=1", (now(),))
    return True


def run_retention():
    while True:
        with connection() as db:
            teamwork.expire(db, now())
            db.commit()
            if purge_due(db):
                print("Pilotdaten nach Ablauf der Frist gelöscht.", flush=True)
        time.sleep(30)


def issue(db, n, wave):
    db.execute("BEGIN IMMEDIATE")
    if lifecycle(db):
        raise ValueError("Der Pilot ist beendet.")
    count = db.execute("SELECT COALESCE(MAX(id),0) FROM member").fetchone()[0]
    if n < 1 or count + n > 50:
        raise ValueError("Maximal 50 Plätze einschließlich aller Wellen.")
    links = []
    for i in range(count + 1, count + n + 1):
        token = secrets.token_urlsafe(32)
        db.execute(
            "INSERT INTO member(id,wave,invited,token) VALUES(?,?,?,?)",
            (i, wave, now(), digest(token)),
        )
        links.append((i, ORIGIN + "/#beitritt/" + token))
    return links


@app.after_request
def headers(res):
    res.headers.update(
        {
            "Cache-Control": "no-store",
            "Referrer-Policy": "no-referrer",
            "X-Content-Type-Options": "nosniff",
            "Content-Security-Policy": "default-src 'self'; img-src 'self' blob: data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'none'",
            "Cross-Origin-Resource-Policy": "same-origin",
            "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
        }
    )
    return res


@app.errorhandler(400)
@app.errorhandler(401)
@app.errorhandler(403)
@app.errorhandler(404)
@app.errorhandler(409)
@app.errorhandler(413)
@app.errorhandler(503)
@app.errorhandler(429)
def error(e):
    return jsonify(error=e.description), e.code


@app.get("/team")
@app.get("/")
def index():
    return send_from_directory(HERE, "index.html")


@app.get("/impressum")
@app.get("/datenschutz")
def legal():
    name = "impressum.html" if request.path == "/impressum" else "datenschutz.html"
    return send_from_directory(HERE, name)


@app.get("/kreis/<name>")
def bundle(name):
    if name not in {
        "mesh.js",
        "mesh.css",
        "coast.webp",
        "days.webp",
        "serif.woff2",
        "archivo-latin-standard-normal.woff2",
        "licenses.txt",
        "mark.svg",
    }:
        abort(404)
    return send_from_directory(HERE / "dist", name)


@app.get("/bild/<int:pid>/<key>")
def photo(pid, key):
    with connection() as db:
        db.execute("BEGIN")
        if lifecycle(db):
            abort(404)
        pic = db.execute(
            """SELECT p.portrait FROM circle_person p JOIN member m ON p.person=m.id
            WHERE p.person=? AND p.image_key=? AND m.disabled=0 AND p.portrait IS NOT NULL AND
            EXISTS(SELECT 1 FROM member WHERE session=? AND until>? AND disabled=0)""",
            (pid, key, digest(request.cookies.get(COOKIE, "")), now()),
        ).fetchone()
        if not pic:
            abort(404)
        return Response(pic["portrait"], mimetype="image/png")


@app.get("/<name>")
def asset(name):
    if name in {"pilot.js", "pilot.css", "themes.js"}:
        return send_from_directory(HERE, name)
    if name in {
        "icons.js",
        "common.js",
        "style.css",
        "language.js",
        "mark.svg",
        "faden.webp",
        "klein.webp",
        "stream.css",
    }:
        return send_from_directory(HERE.parent / "static", name)
    abort(404)


def response(db, uid):
    def rows(sql, *args):
        return [dict(r) for r in db.execute(sql, args)]

    members = rows(
        "SELECT id,alias FROM member WHERE joined IS NOT NULL AND disabled=0 ORDER BY alias"
    )
    posts = rows(
        """SELECT p.*, f.person IS NOT NULL watching,coalesce(f.seen,0) seen
    FROM post p JOIN member m ON m.id=p.person LEFT JOIN follow f ON p.id=f.post AND f.person=?
    WHERE m.disabled=0 AND NOT EXISTS(SELECT 1 FROM flag WHERE post=p.id AND person=?)
    ORDER BY p.ts DESC,p.id DESC""",
        uid,
        uid,
    )
    replies = rows(
        """SELECT r.* FROM reply r JOIN post p ON p.id=r.post JOIN member m ON m.id=r.person
    JOIN member owner ON owner.id=p.person
    WHERE (p.person=? OR r.person=?) AND m.disabled=0 AND owner.disabled=0
    AND NOT EXISTS(SELECT 1 FROM flag WHERE person=? AND post=p.id)
    ORDER BY r.id DESC""",
        uid,
        uid,
        uid,
    )
    pairs = []
    for r in db.execute(
        """SELECT i.*,p.topic,p.person,cc.ts AS met FROM intro i JOIN post p ON p.id=i.post
        LEFT JOIN circle_consent cc ON cc.pair=i.id
        JOIN member ma ON ma.id=p.person JOIN member mb ON mb.id=i.candidate JOIN member mv ON mv.id=i.via
        WHERE ma.disabled=0 AND mb.disabled=0 AND mv.disabled=0 AND ? IN (i.candidate,p.person,i.via)""",
        (uid,),
    ):
        middle = r["via"] == uid
        side = "a" if uid == r["person"] else "b"
        both = r["a"] and r["b"] and not r["stopped"]
        status = (
            "closed"
            if r["stopped"]
            else "open" if both else "waiting" if middle or r[side] else "ask"
        )
        item = dict(
            id=r["id"],
            topic=r["topic"],
            status=status,
            via=r["via"],
            middle=middle,
            ts=r["ts"],
            met=r["met"] if both else None,
        )
        if middle or side == "a":
            item["post"] = r["post"]
        if middle or both:
            item.update(author=r["person"], candidate=r["candidate"])
        if both and not middle:
            item["peer"] = r["candidate"] if side == "a" else r["person"]
            contact = r["b" if side == "a" else "a"]
            if contact != circle.IN_APP:
                item["contact"] = contact
        pairs.append(item)
    extra = circle.state(db, uid, members, posts, pairs)
    t = now()
    meta = db.execute(
        """SELECT joined,until,(SELECT max(d) FROM visit WHERE person=member.id AND d<?) AS previous
                       FROM member WHERE id=?""",
        (day(t), uid),
    ).fetchone()
    return dict(
        **extra,
        work=teamwork.member_view(db, uid, t),
        qwen=bool(conversation.SOCKET),
        server=t,
        today=day(t),
        joined=meta["joined"],
        sessionUntil=meta["until"],
        previous=meta["previous"],
        pulse=(
            REASONS
            if db.execute(
                "SELECT 1 FROM visit WHERE person=? AND d<? AND NOT EXISTS(SELECT 1 FROM pulse WHERE person=?)",
                (uid, day(now()), uid),
            ).fetchone()
            else []
        ),
        uid=uid,
        members=members,
        posts=posts,
        replies=replies,
        pairs=pairs,
        local=LOCAL,
        contact=CONTACT,
    )


@app.post("/api")
def api():
    require(
        request.headers.get("Origin") == ORIGIN
        and request.host == site.netloc
        and request.is_json,
        "Bitte öffne Mesh direkt.",
        403,
    )
    d = request.get_json(silent=True)
    require(isinstance(d, dict))

    def field(name, size):
        s = d.get(name)
        require(
            isinstance(s, str)
            and 0 < len(s.strip()) <= size
            and not any(0xD800 <= ord(c) <= 0xDFFF for c in s),
            "Bitte prüfe deine Eingabe.",
        )
        require(
            "\x00" not in s and not any(ord(c) < 32 and c not in "\r\n\t" for c in s),
            "Bitte prüfe deine Eingabe.",
        )
        return s.strip()

    def number(key):
        v = d.get(key)
        require(type(v) == int and 0 < v < 2**62)
        return v

    act = field("action", 30)
    t = now()
    with connection() as db:
        db.execute("BEGIN IMMEDIATE" if act not in ("view", "teamView") else "BEGIN")

        if lifecycle(db) and act not in ("leave", "teamLeave"):
            if act == "teamView":
                return jsonify(team=None, closed=True)
            if act == "view":
                return jsonify(uid=None, closed=True, local=LOCAL, contact=CONTACT)
            abort(403, description="Der Pilot ist beendet.")

        if act in teamwork.TEAM:
            return teamwork.manage(db, act, d, t, TEAM_COOKIE, LOCAL)

        def one(sql, *args):
            return db.execute(sql, args).fetchone()

        me = one(
            "SELECT * FROM member WHERE session=? AND until>? AND disabled=0",
            digest(request.cookies.get(COOKIE, "")),
            t,
        )
        if act == "join":
            require(
                not me,
                "Du bist schon angemeldet. Nutze für einen zweiten Platz ein anderes Browserprofil.",
                409,
            )
            require(
                d.get("accepted") is True, "Bitte lies zuerst den Hinweis zum Test."
            )
            token = digest(field("token", 100))
            slot = one(
                "SELECT * FROM member WHERE token=? AND invited>? AND disabled=0",
                token,
                t - WEEK,
            )
            require(
                slot,
                "Dieser Zugang ist abgelaufen oder wurde schon verwendet. Bitte frag nach einem neuen Link.",
                403,
            )
            alias = slot["alias"] or field("alias", 30)
            require(
                not one(
                    "SELECT 1 FROM member WHERE alias=? AND id!=?", alias, slot["id"]
                ),
                "Dieser Name ist schon vergeben. Ergänze ein Kürzel.",
                409,
            )
            session = secrets.token_urlsafe(32)
            db.execute(
                "UPDATE member SET token=NULL,session=?,until=?,alias=?,joined=coalesce(joined,?) WHERE id=?",
                (digest(session), t + 4 * WEEK, alias, t, slot["id"]),
            )
            if d.get("circle") is True:
                circle.enable(db, slot["id"], t)
            res = jsonify(ok=True)
            res.set_cookie(
                COOKIE,
                session,
                max_age=4 * WEEK,
                secure=not LOCAL,
                httponly=True,
                samesite="Lax",
                path="/",
            )
            return res
        if not me:
            require(act == "view", "Bitte öffne deinen persönlichen Zugang.", 401)
            return jsonify(uid=None, local=LOCAL, contact=CONTACT)
        u = me["id"]
        if "actor" in d:
            require(
                type(d["actor"]) is int and d["actor"] == u,
                "Die Anmeldung hat sich geändert. Lade die Seite bitte neu.",
                409,
            )
        if act == "view":
            return jsonify(response(db, u))
        if act == "meshAI":
            return conversation.respond(db, me, t, d)
        if act in teamwork.MEMBER:
            return teamwork.member_act(db, u, t, act, d)
        if act in circle.ACTIONS:
            circle.act(db, u, t, act, d, one, number, field)
        elif act == "visit":
            db.execute("INSERT OR IGNORE INTO visit VALUES(?,?)", (u, day(t)))
        elif act == "pulse":
            reason = field("reason", 90)
            require(
                reason in REASONS
                and one("SELECT 1 FROM visit WHERE person=? AND d<?", u, day(t))
            )
            db.execute("INSERT OR IGNORE INTO pulse VALUES(?,?)", (u, reason))
        elif act == "leave":
            circle.clear(db, u)
            teamwork.leave(db, u)
            db.execute("DELETE FROM work_model_use WHERE person=?", (u,))
            db.execute("DELETE FROM post WHERE person=?", (u,))
            for table, column in [
                ("reply", "person"),
                ("follow", "person"),
                ("visit", "person"),
                ("pulse", "person"),
                ("flag", "person"),
                ("intro", "candidate"),
                ("intro", "via"),
            ]:
                db.execute("DELETE FROM " + table + " WHERE " + column + "=?", (u,))
            db.execute(
                "UPDATE member SET session=NULL,token=NULL,alias=NULL,disabled=1,joined=NULL WHERE id=?",
                (u,),
            )
            res = jsonify(ok=True)
            res.delete_cookie(
                COOKIE, path="/", secure=not LOCAL, httponly=True, samesite="Lax"
            )
            return res
        elif act == "ask":
            require(
                one("SELECT count(*) FROM post WHERE person=? AND ts>?", u, t - 86400)[
                    0
                ]
                < 5,
                "Für heute sind fünf Fragen genug.",
                429,
            )
            topic = field("topic", 22)
            require(
                topic
                in {
                    "bauen",
                    "daten",
                    "menschen",
                    "wege",
                    "handwerk",
                    "kultur",
                    "sprache",
                    "alltag",
                    "offen",
                }
            )
            pid = db.execute(
                "INSERT INTO post(person,body,topic,ts) VALUES(?,?,?,?)",
                (u, field("body", 700), topic, t),
            ).lastrowid
            circle.post_meta(db, pid, d, field, u)
            return jsonify(ok=True, id=pid)
        elif act in {"yes", "no"}:
            pair = circle.trio(db, number("id"))
            require(
                pair
                and not pair["stopped"]
                and u in (pair["person"], pair["candidate"]),
                code=403,
            )
            require(
                not (pair["a"] and pair["b"]),
                "Diese Vorstellung ist bereits abgeschlossen.",
                409,
            )
            if act == "no":
                db.execute(
                    "UPDATE intro SET stopped=1,a=NULL,b=NULL WHERE id=?", (pair["id"],)
                )
            else:
                col = "a" if u == pair["person"] else "b"
                require(not pair[col], "Du hast bereits zugesagt.", 409)
                require(
                    all(
                        circle.can_reach(db, u, v)
                        for v in (pair["person"], pair["candidate"], pair["via"])
                        if v != u
                    ),
                    "Die Vorstellung ist nicht mehr verfügbar.",
                    403,
                )
                contact = (
                    circle.IN_APP if d.get("inApp") is True else field("contact", 160)
                )
                db.execute(
                    "UPDATE intro SET " + col + "=? WHERE id=?",
                    (contact, pair["id"]),
                )
                circle.intro_opened(db, pair["id"], t)
        else:
            pid = number("id")
            p = one(
                "SELECT p.* FROM post p JOIN member m ON p.person=m.id WHERE p.id=? AND m.disabled=0",
                pid,
            )
            require(p, "Diese Frage ist nicht mehr verfügbar.", 404)
            mine = p["person"] == u

            def follow():
                db.execute(
                    "INSERT OR IGNORE INTO follow(post,person,ts) VALUES(?,?,?)",
                    (pid, u, t),
                )

            if act in ("result", "remove", "helpful"):
                require(mine, code=403)
                if act == "remove":
                    db.execute("DELETE FROM post WHERE id=?", (pid,))
                elif act == "result":
                    db.execute(
                        "UPDATE post SET result=?,updated=? WHERE id=?",
                        (field("body", 700), t, pid),
                    )
                else:
                    require(
                        db.execute(
                            "UPDATE reply SET helpful=1 WHERE post=? AND id=?",
                            (pid, number("reply")),
                        ).rowcount
                    )
            elif act == "flag":
                db.execute("INSERT OR IGNORE INTO flag VALUES(?,?,?)", (pid, u, t))
            else:
                require(not mine, code=403)
                if act == "reply":
                    require(
                        circle.can_reach(db, u, p["person"]),
                        "Hier ist keine Antwort möglich.",
                        403,
                    )
                    require(
                        not one(
                            "SELECT 1 FROM circle_meta WHERE post=? AND done=1", pid
                        ),
                        "Diese Frage ist schon abgeschlossen.",
                        409,
                    )
                    require(
                        one(
                            "SELECT count(*) FROM reply WHERE person=? AND post=? AND ts>?",
                            u,
                            pid,
                            t - 86400,
                        )[0]
                        < 10,
                        "Heute sind bereits zehn Antworten hier eingegangen.",
                        429,
                    )
                    db.execute(
                        "INSERT INTO reply(post,person,body,ts) VALUES(?,?,?,?)",
                        (pid, u, field("body", 800), t),
                    )
                    follow()
                elif act == "follow":
                    follow()
                elif act == "unfollow":
                    db.execute("DELETE FROM follow WHERE post=? AND person=?", (pid, u))
                elif act == "seen":
                    db.execute(
                        "UPDATE follow SET seen=? WHERE person=? AND post=?",
                        (p["updated"], u, pid),
                    )
                elif act == "introduce":
                    other = number("other")
                    require(
                        not one(
                            "SELECT 1 FROM circle_meta WHERE post=? AND done=1", pid
                        ),
                        "Diese Frage ist schon abgeschlossen.",
                        409,
                    )
                    require(
                        circle.can_reach(db, u, p["person"])
                        and circle.can_reach(db, u, other)
                        and circle.can_reach(db, p["person"], other),
                        "Diese Vorstellung ist gerade nicht möglich.",
                        403,
                    )
                    require(
                        not one(
                            "SELECT 1 FROM circle_person WHERE person IN (?,?) AND available='quiet'",
                            other,
                            p["person"],
                        ),
                        "Eine der Personen möchte gerade keine Vorstellungen.",
                        409,
                    )
                    require(
                        other not in (u, p["person"])
                        and one(
                            "SELECT id FROM member WHERE id=? AND disabled=0 AND joined IS NOT NULL",
                            other,
                        )
                    )
                    require(
                        one(
                            "SELECT count(*) FROM intro WHERE via=? AND ts>?",
                            u,
                            t - 86400,
                        )[0]
                        < 5,
                        "Heute sind bereits fünf Vorstellungen angestoßen.",
                        429,
                    )
                    require(
                        not one(
                            "SELECT 1 FROM intro WHERE post=? AND candidate=?",
                            pid,
                            other,
                        ),
                        "Hier gibt es schon einen Vorschlag für diese Person.",
                        409,
                    )
                    iid = db.execute(
                        "INSERT INTO intro(post,via,candidate,ts) VALUES(?,?,?,?)",
                        (pid, u, other, t),
                    ).lastrowid
                    follow()
                    return jsonify(ok=True, id=iid)
                else:
                    abort(400)
        return jsonify(ok=True)


def report(db):
    t = now()

    def count(sql, *args):
        return db.execute(sql, args).fetchone()[0]

    def ratio(a, b):
        return {"Anzahl": a, "Basis": b}

    members = db.execute(
        "SELECT id,joined FROM member WHERE joined IS NOT NULL AND disabled=0"
    ).fetchall()
    result = {
        "Plätze je Welle": [
            dict(r)
            for r in db.execute(
                "SELECT wave AS Welle,count(*) AS angelegt,count(joined) AS beigetreten FROM member GROUP BY wave"
            )
        ],
        "Mitglieder": len(members),
        "Fragende": count("SELECT count(distinct person) FROM post"),
        "Antwortende": count("SELECT count(distinct person) FROM reply"),
    }
    result["Stream am Beitrittstag geöffnet"] = sum(
        count(
            "SELECT count(*) FROM visit WHERE person=? AND d=?",
            m["id"],
            day(m["joined"]),
        )
        for m in members
    )
    for d in (1, 7):
        eligible = [m for m in members if day(t) > day(m["joined"]) + d]
        result[f"Stream am Tag {d} wieder geöffnet"] = ratio(
            sum(
                count(
                    "SELECT count(*) FROM visit v WHERE person=? AND d=? AND EXISTS (SELECT 1 FROM visit v0 WHERE v0.person=v.person AND v0.d=?)",
                    m["id"],
                    day(m["joined"]) + d,
                    day(m["joined"]),
                )
                for m in eligible
            ),
            len(eligible),
        )
    mature = count("SELECT count(*) FROM post WHERE ts<=?", t - 86400)
    result["Fragen mit Antwort in 24 h"] = ratio(
        count(
            "SELECT count(*) FROM post p WHERE p.ts<=? AND EXISTS(SELECT 1 FROM reply r WHERE r.post=p.id AND r.ts<=p.ts+86400)",
            t - 86400,
        ),
        mature,
    )
    result["Fragen mit als hilfreich markierter Antwort"] = ratio(
        count("SELECT count(distinct post) FROM reply WHERE helpful=1"),
        count("SELECT count(*) FROM post"),
    )
    result["Beantwortete Fragen mit späterem Rückblick"] = ratio(
        count(
            "SELECT count(*) FROM post p WHERE EXISTS(SELECT 1 FROM reply r WHERE r.post=p.id AND r.ts<p.updated)"
        ),
        count("SELECT count(distinct post) FROM reply"),
    )
    result["Antwortende mit bestätigtem Rückblick"] = count(
        "SELECT count(distinct r.person) FROM reply r JOIN follow f ON r.person=f.person AND r.post=f.post WHERE f.seen>r.ts"
    )
    result["Vorstellungen mit zwei Zusagen"] = ratio(
        count(
            "SELECT count(*) FROM intro WHERE a IS NOT NULL AND b IS NOT NULL AND stopped=0"
        ),
        count("SELECT count(*) FROM intro"),
    )
    result["Fremdbilder mit Antwort"] = ratio(
        count("SELECT count(*) FROM circle_mirror WHERE answer!=''"),
        count("SELECT count(*) FROM circle_mirror"),
    )
    result["Vorstellungen mit Nachricht zu dritt"] = count(
        "SELECT count(distinct room) FROM circle_message WHERE room IS NOT NULL"
    )
    result["Profile mit freigegebenem Satz"] = count(
        "SELECT count(*) FROM circle_person WHERE bio!=''"
    )
    result["Bezahlte Projekte"] = count(
        "SELECT count(*) FROM circle_meta WHERE kind='project'"
    )
    # Keep the original all-post counts above for comparison. For a small wave,
    # questions written while alone get a second clock that starts once another
    # participant could actually read them. No names or message text in reports.
    second = db.execute(
        "SELECT joined FROM member WHERE joined IS NOT NULL AND disabled=0 ORDER BY joined,id LIMIT 1 OFFSET 1"
    ).fetchone()
    stats = db.execute(
        """
        WITH questions AS (
          SELECT p.id, max(p.ts,?) AS available, p.updated
          FROM post p JOIN member owner ON owner.id=p.person
          LEFT JOIN circle_meta detail ON detail.post=p.id
          WHERE owner.disabled=0 AND coalesce(detail.kind,'question')='question'
        ), visible AS (
          SELECT q.*,min(r.ts) AS first_reply,max(r.helpful) AS helped
          FROM questions q LEFT JOIN reply r ON r.post=q.id
           AND EXISTS(SELECT 1 FROM member m WHERE m.id=r.person AND m.disabled=0)
          GROUP BY q.id
        )
        SELECT count(*) AS total,
            count(first_reply) AS answered,
            count(*) FILTER(WHERE available<=?) AS mature,
            count(*) FILTER(WHERE available<=? AND first_reply<=available+86400) AS timely,
            count(*) FILTER(WHERE helped=1) AS helpful,
            count(*) FILTER(WHERE first_reply<updated) AS followups
        FROM visible
    """,
        (second[0] if second else None, t - 86400, t - 86400),
    ).fetchone()
    result["Erster Kreis"] = {
        "Noch gültige Einladungen": (
            count(
                "SELECT count(*) FROM member WHERE joined IS NULL AND token IS NOT NULL AND invited>? AND disabled=0",
                t - WEEK,
            )
            if not lifecycle(db)
            else 0
        ),
        "Fragen mit Antwort": ratio(stats["answered"], stats["total"]),
        "Antwort in 24 h ab frühester Gelegenheit zu zweit": ratio(
            stats["timely"], stats["mature"]
        ),
        "Fragen mit hilfreicher Antwort": ratio(stats["helpful"], stats["total"]),
        "Beantwortete Fragen mit späterem Rückblick": ratio(
            stats["followups"], stats["answered"]
        ),
        "Beiträge am langen Tisch": count(
            "SELECT count(*) FROM circle_meta WHERE kind='table'"
        ),
        "Gemeinsame Vorhaben": count(
            "SELECT count(*) FROM circle_meta WHERE kind='opportunity'"
        ),
    }
    result["Teams"] = {
        "Zugänge aktiv": count(
            "SELECT count(*) FROM work_team WHERE joined IS NOT NULL"
        ),
        "Offene Aufgaben": count("SELECT count(*) FROM work_task"),
        "Freigaben aktiv": count("SELECT count(*) FROM work_grant WHERE until>?", t),
        "Beidseitige Gespräche": count(
            "SELECT count(*) FROM work_grant WHERE until>? AND alias IS NOT NULL", t
        ),
    }
    state = lifecycle(db)
    result["Pilotende"] = dict(state) if state else None
    result["Rückkehrgrund (freiwillig)"] = {
        r["reason"]: r["n"]
        for r in db.execute("SELECT reason,count(*) AS n FROM pulse GROUP BY reason")
    }
    return result


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument(
        "command",
        choices=[
            "finish",
            "retention",
            "serve",
            "invite",
            "team-invite",
            "team-replace",
            "report",
            "replace",
            "block",
            "flags",
            "remove",
            "init",
        ],
    )
    cli.add_argument("number", type=int, nargs="?")
    cli.add_argument("--wave", choices=["A", "B", "C", "Test"], default="A")
    cli.add_argument("--confirm-end", action="store_true")
    args = cli.parse_args()
    init()
    if args.command == "retention":
        run_retention()
    with connection() as db:
        if args.command == "finish":
            if not args.confirm_end:
                cli.error("Zum tatsächlichen Abschluss --confirm-end angeben.")
            print(json.dumps(finish(db)))
        elif args.command == "serve":
            if not LOCAL:
                cli.error("Nur lokaler Test. Für HTTPS den WSGI-Server verwenden.")
            app.run(host="127.0.0.1", port=43890, debug=False)
        elif args.command == "report":
            print(json.dumps(report(db), ensure_ascii=False, indent=2))
        elif args.command in ("team-invite", "team-replace"):
            if args.command == "team-replace" and not args.number:
                cli.error("Teamnummer fehlt.")
            if args.command == "team-invite" and args.number is not None:
                cli.error("Ein Teamzugang pro Aufruf.")
            key, url = teamwork.invite(db, ORIGIN, now(), args.number)
            print(key, url)
        elif args.command == "invite":
            for place, url in issue(db, args.number or 0, args.wave):
                print(place, url)
        elif args.command == "replace":
            db.execute("BEGIN IMMEDIATE")
            if lifecycle(db):
                cli.error("Der Pilot ist beendet.")
            token = secrets.token_urlsafe(32)
            if not db.execute(
                "UPDATE member SET token=?,invited=?,session=NULL WHERE id=? AND disabled=0",
                (digest(token), now(), args.number),
            ).rowcount:
                cli.error("Unbekannter Platz")
            print(args.number, ORIGIN + "/#beitritt/" + token)
        elif args.command == "block":
            teamwork.leave(db, args.number)
            db.execute(
                "UPDATE member SET disabled=1,token=NULL,session=NULL WHERE id=?",
                (args.number,),
            )
        elif args.command == "flags":
            for r in db.execute(
                "SELECT post,post.person, count(*) FROM flag JOIN post ON post.id=flag.post GROUP BY post"
            ):
                print("Frage, Platz, Meldungen", tuple(r))
        elif args.command == "remove":
            db.execute(
                "DELETE FROM post WHERE id=? AND id IN(SELECT post FROM flag)",
                (args.number,),
            )
