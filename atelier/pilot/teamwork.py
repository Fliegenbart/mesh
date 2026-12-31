"""One-way task publication and two-sided consent. No joins to the circle's social graph."""

import hashlib
import json
import secrets
from flask import abort, request, jsonify

WEEK = 7 * 86400
TOPICS = {
    "offen",
    "bauen",
    "daten",
    "menschen",
    "wege",
    "handwerk",
    "kultur",
    "sprache",
    "alltag",
}
TASK = {
    "title": 112,
    "scene": 420,
    "decision": 420,
    "follow": 320,
    "role": 86,
    "place": 120,
    "salary": 110,
    "goal": 360,
}
CARDS = {
    "experience": ("experience", "choice", "ai", "question"),
    "idea": ("idea", "question"),
}
TEAM = {
    "teamView",
    "teamJoin",
    "teamPublish",
    "teamWithdraw",
    "teamClose",
    "teamInvite",
    "teamCancel",
    "teamSay",
    "teamOffer",
    "teamMirror",
    "teamLeave",
}
MEMBER = {
    "workShare",
    "workWithdraw",
    "workAccept",
    "workSay",
    "workRespond",
    "workPeek",
    "workKeep",
    "workForget",
}


def schema(db):
    db.executescript("""
    CREATE TABLE IF NOT EXISTS work_team(
      id INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT UNIQUE, invited INTEGER NOT NULL,
      session TEXT UNIQUE, until INTEGER, joined INTEGER, org TEXT, contact TEXT);
    CREATE TABLE IF NOT EXISTS work_task(
      id INTEGER PRIMARY KEY AUTOINCREMENT, team INTEGER NOT NULL REFERENCES work_team ON DELETE CASCADE,
      info TEXT NOT NULL, ts INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS work_grant(
      id INTEGER PRIMARY KEY, task INTEGER NOT NULL REFERENCES work_task ON DELETE CASCADE,
      person INTEGER NOT NULL REFERENCES member ON DELETE CASCADE, ts INTEGER NOT NULL,
      until INTEGER NOT NULL, card TEXT NOT NULL, reply TEXT, alias TEXT, offered TEXT,
      peeked INTEGER DEFAULT 0, answer TEXT, feedback TEXT, team_ts INTEGER DEFAULT 0,
      team_rev INTEGER DEFAULT 0, member_ts INTEGER, member_rev INTEGER DEFAULT 1,
      UNIQUE(task,person));
    CREATE TABLE IF NOT EXISTS work_chat(
      id INTEGER PRIMARY KEY AUTOINCREMENT, grant_id INTEGER NOT NULL REFERENCES work_grant ON DELETE CASCADE,
      team INTEGER NOT NULL CHECK(team IN(0,1)), body TEXT NOT NULL, ts INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS work_chat_grant ON work_chat(grant_id);
    CREATE INDEX IF NOT EXISTS work_grant_until ON work_grant(until);
    CREATE TABLE IF NOT EXISTS work_memory(
      id INTEGER PRIMARY KEY AUTOINCREMENT, person INTEGER NOT NULL REFERENCES member ON DELETE CASCADE,
      source INTEGER UNIQUE, org TEXT NOT NULL, role TEXT NOT NULL, seen TEXT NOT NULL,
      question TEXT NOT NULL, ts INTEGER NOT NULL);
    """)


def check(ok, msg="Bitte prüfe deine Eingabe.", status=400):
    if not ok:
        abort(status, description=msg)


def allowed(ok):
    check(ok, "Das ist mit diesem Zugang nicht möglich.", 403)


def current(ok):
    check(ok, "Das hat sich inzwischen geändert. Bitte aktualisiere die Ansicht.", 409)


def text(v, limit=500):
    check(
        isinstance(v, str)
        and 0 < len(v.strip()) <= limit
        and all(
            not (ord(c) < 32 and c not in "\r\n\t" or 0xD800 <= ord(c) <= 0xDFFF)
            for c in v
        )
    )
    return v.strip()


def ident(d, k="id"):
    n = d.get(k)
    check(type(n) is int and 0 < n < 2**53)
    return n


def keep_only(value, size, optional=()):
    check(isinstance(value, dict) and set(value) <= set(size))
    return {
        k: text(value.get(k), cap)
        for k, cap in size.items()
        if k not in optional or value.get(k) not in ("", None)
    }


def dump(x):
    return json.dumps(x, ensure_ascii=False, separators=(",", ":"))


def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()


def one(db, sql, *params):
    return db.execute(sql, params).fetchone()


def invite(db, origin, t, renew=None):
    db.execute("BEGIN IMMEDIATE")
    if one(db, "SELECT 1 FROM pilot_end"):
        raise ValueError("Der Pilot ist beendet.")
    token = secrets.token_urlsafe(32)
    if renew is not None:
        if not db.execute(
            "UPDATE work_team SET token=?, invited=?, session=NULL, until=NULL WHERE id=?",
            (digest(token), t, renew),
        ).rowcount:
            raise ValueError("Unbekannter Teamzugang")
        key = renew
    else:
        key = db.execute(
            "INSERT INTO work_team(token,invited) VALUES (?,?)", (digest(token), t)
        ).lastrowid
    return key, origin + "/team#zugang/" + token


def expire(db, t):
    # Views independently enforce the deadline even if the sweeper is delayed.
    if one(db, "SELECT 1 FROM work_grant WHERE until<=? LIMIT 1", t):
        db.execute("PRAGMA secure_delete=ON")
        db.execute("DELETE FROM work_grant WHERE until<=?", (t,))


def leave(db, uid):
    db.execute("DELETE FROM work_grant WHERE person=?", (uid,))
    db.execute("DELETE FROM work_memory WHERE person=?", (uid,))


def details(d):
    info = d.get("task")
    check(isinstance(info, dict) and info.get("scope") in ("job", "exchange"))
    scope = info["scope"]
    limits = {
        k: v
        for k, v in TASK.items()
        if scope == "job" or k not in ("role", "place", "salary")
    }
    check(set(info) == set(limits) | {"lens", "scope", "topic", "criteria"})
    values = {k: text(info[k], limit) for k, limit in limits.items()}
    if scope == "exchange":
        values.update(role="Offener Austausch", place="", salary="")
    check(info["lens"] in ("missing", "quality", "choice", "first", "people"))
    values.update(scope=scope, lens=info["lens"])
    check(isinstance(info["topic"], str) and info["topic"] in TOPICS)
    c = info["criteria"]
    check(isinstance(c, list) and len(c) == 3)
    criteria = [text(x, 110) for x in c]
    check(
        len(set(x.casefold() for x in criteria)) == 3,
        "Wähle drei unterschiedliche Kriterien.",
    )
    return dict(**values, criteria=criteria, topic=info["topic"])


def card(d):
    kind = d.get("kind")
    check(isinstance(kind, str) and kind in CARDS)
    fields = keep_only(
        d.get("fields"), {k: 500 for k in CARDS[kind]}, ("ai", "question")
    )
    return dict(kind=kind, fields=fields)


def grants(db, uid, t, team=False):
    # Never select member id, account alias, profile or responses to other tasks.
    selector = "q.team=?" if team else "g.person=?"
    data = []
    for g in db.execute(
        """SELECT g.id,g.task,g.until,g.card,g.reply,g.alias,g.offered,
        g.peeked,g.answer,g.feedback,g.team_ts,g.team_rev,g.member_ts,g.member_rev
        FROM work_grant g JOIN work_task q ON q.id=g.task JOIN member m ON m.id=g.person
        WHERE g.until>? AND m.disabled=0 AND m.joined IS NOT NULL AND """
        + selector
        + " ORDER BY g.ts DESC,g.id",
        (t, uid),
    ):
        item = dict(
            id=g["id"],
            task=g["task"],
            until=g["until"],
            card=json.loads(g["card"]),
            reply=json.loads(g["reply"]) if g["reply"] else None,
            alias=None,
            round=None,
            messages=[],
            updated=g["member_ts" if team else "team_ts"],
            revision=g["member_rev" if team else "team_rev"],
        )
        if g["alias"] and g["reply"]:
            item["alias"] = g["alias"]
            item["messages"] = [
                dict(team=bool(r[0]), body=r[1], ts=r[2])
                for r in db.execute(
                    "SELECT team,body,ts FROM work_chat WHERE grant_id=? ORDER BY id",
                    (g["id"],),
                )
            ]
            if g["offered"]:
                r = json.loads(g["offered"])
                item["round"] = {"change": r["change"]}
                if team or g["answer"] or g["peeked"]:
                    item["round"]["team"] = r["team"]
                if g["answer"]:
                    item["round"]["answer"] = g["answer"]
                    if g["feedback"]:
                        item["round"]["feedback"] = json.loads(g["feedback"])
        data.append(item)
    return data


def tasks(db, t, team_id=None, *, person=None):
    sql = """SELECT q.id,q.info,q.ts,t.org,t.contact,t.until FROM work_task q
           JOIN work_team t ON q.team=t.id WHERE t.joined IS NOT NULL AND (t.until>? OR EXISTS(
             SELECT 1 FROM work_grant g WHERE g.person=? AND g.task=q.id AND g.until>?))"""
    args = (t, person, t)
    if team_id is not None:
        sql += " AND q.team=?"
        args = (*args, team_id)
    return [
        dict(
            **json.loads(row[1]),
            id=row[0],
            ts=row[2],
            org=row[3],
            person=row[4],
            inactive=not row[5] or row[5] <= t,
        )
        for row in db.execute(sql + " ORDER BY q.id DESC", args)
    ]


def member_view(db, u, t):
    notes = [
        dict(r)
        for r in db.execute(
            """SELECT id,source,org,role,seen,question,ts FROM work_memory
              WHERE person=? ORDER BY id DESC""",
            (u,),
        )
    ]
    return dict(tasks=tasks(db, t, person=u), grants=grants(db, u, t), notes=notes)


def manage(db, act, d, t, cookie, local):
    row = one(
        db,
        "SELECT * FROM work_team WHERE session=? AND until>? AND joined IS NOT NULL",
        digest(request.cookies.get(cookie, "")),
        t,
    )
    if act == "teamJoin":
        current(not row)
        check(
            d.get("accepted") is True,
            "Bitte bestätige zuerst die Teilnahmebedingungen für Teams.",
        )
        account = one(
            db,
            "SELECT id,org,contact FROM work_team WHERE token=? AND invited>?",
            digest(text(d.get("token"), 100)),
            t - WEEK,
        )
        check(
            account,
            "Dieser Teamzugang wurde bereits verwendet oder ist abgelaufen.",
            403,
        )
        org = account["org"] or text(d.get("org"), 78)
        contact = account["contact"] or text(d.get("contact"), 45)
        sid = secrets.token_urlsafe(32)
        db.execute(
            """UPDATE work_team SET token=NULL,session=?,until=?,joined=coalesce(joined,?),org=?,contact=? WHERE id=?""",
            (digest(sid), t + 4 * WEEK, t, org, contact, account["id"]),
        )
        response = jsonify(ok=True)
        response.set_cookie(
            cookie,
            sid,
            max_age=4 * WEEK,
            secure=not local,
            httponly=True,
            samesite="Lax",
            path="/",
        )
        return response
    if not row:
        check(act == "teamView", "Öffne bitte deinen persönlichen Teamzugang.", 401)
        return jsonify(team=None)
    team = row["id"]
    if act == "teamView":
        return jsonify(
            team=team,
            org=row["org"],
            contact=row["contact"],
            server=t,
            until=row["until"],
            tasks=tasks(db, t, team),
            grants=grants(db, team, t, True),
        )
    current(ident(d, "actor") == team)
    if act == "teamLeave":
        check(d.get("confirmed") is True)
        db.execute("DELETE FROM work_team WHERE id=?", (team,))
        response = jsonify(ok=True)
        response.delete_cookie(
            cookie, secure=not local, httponly=True, samesite="Lax", path="/"
        )
        return response
    if act == "teamPublish":
        check(d.get("confirmed") is True)
        info = details(d)
        check(
            one(db, "SELECT count(*) FROM work_task WHERE team=?", team)[0] < 5,
            "Schließe zuerst eine deiner fünf offenen Aufgaben.",
            429,
        )
        current(
            not one(
                db, "SELECT 1 FROM work_task WHERE team=? AND info=?", team, dump(info)
            )
        )
        key = db.execute(
            "INSERT INTO work_task(team,ts,info) VALUES(?,?,?)", (team, t, dump(info))
        ).lastrowid
        return jsonify(ok=True, id=key)
    if act == "teamWithdraw":
        check(d.get("confirmed") is True)
        allowed(
            db.execute(
                "DELETE FROM work_task WHERE team=? AND id=?", (team, ident(d))
            ).rowcount
        )
        return jsonify(ok=True)
    return exchange(db, team, t, act, d, team=True)


def member_act(db, u, t, act, d):
    current(ident(d, "actor") == u)
    if act == "workForget":
        allowed(
            db.execute(
                "DELETE FROM work_memory WHERE person=? AND id=?", (u, ident(d))
            ).rowcount
        )
        return jsonify(ok=True)
    if act == "workShare":
        check(d.get("confirmed") is True, "Bitte bestätige genau diese Freigabe.")
        task = ident(d, "task")
        allowed(
            one(
                db,
                "SELECT 1 FROM work_task q JOIN work_team t ON q.team=t.id WHERE q.id=? AND t.until>?",
                task,
                t,
            )
        )
        db.execute("DELETE FROM work_grant WHERE person=? AND until<=?", (u, t))
        current(
            not one(db, "SELECT 1 FROM work_grant WHERE person=? AND task=?", u, task)
        )
        value = card(d)
        # Random, per-task reference. Never expose a stable member identifier to teams.
        key = secrets.randbelow(900_000_000_000_000) + 10_000_000_000_000
        db.execute(
            """INSERT INTO work_grant(id,task,person,ts,until,card,member_ts)
            VALUES(?,?,?,?,?,?,?)""",
            (key, task, u, t, t + WEEK, dump(value), t),
        )
        return jsonify(ok=True, id=key)
    return exchange(db, u, t, act, d, team=False)


def exchange(db, owner, t, act, d, team):
    key = ident(d)
    row = one(
        db,
        """SELECT g.*,q.team,q.info FROM work_grant g JOIN work_task q ON g.task=q.id
           JOIN member m ON m.id=g.person WHERE g.id=? AND g.until>? AND m.disabled=0 AND m.joined IS NOT NULL""",
        key,
        t,
    )
    allowed(row and row["team" if team else "person"] == owner)
    info = json.loads(row["info"])

    def update(sql, *values):
        # Only send an event to the other person after a deliberate action.
        who = "team" if team else "member"
        db.execute(
            "UPDATE work_grant SET "
            + sql
            + ", "
            + who
            + "_ts=?, "
            + who
            + "_rev="
            + who
            + "_rev+1 WHERE id=?",
            (*values, t, key),
        )

    if act in ("workWithdraw", "teamClose"):
        check(d.get("confirmed") is True)
        db.execute("DELETE FROM work_grant WHERE id=?", (key,))
    elif act == "teamInvite":
        current(not row["reply"])
        criterion = text(d.get("criterion"), 110)
        basis = text(d.get("basis"), 14)
        check(
            criterion in info["criteria"]
            and basis != "question"
            and basis in json.loads(row["card"])["fields"]
        )
        update(
            "reply=?",
            dump(dict(criterion=criterion, basis=basis, text=text(d.get("text")))),
        )
    elif act == "teamCancel":
        current(row["reply"] and not row["alias"])
        # A pending invitation has no visible member identifier.
        db.execute(
            "UPDATE work_grant SET reply=NULL,team_ts=0,team_rev=team_rev+1 WHERE id=?",
            (key,),
        )
    elif act == "workAccept":
        current(row["reply"] and not row["alias"])
        check(d.get("confirmed") is True)
        # Do not accept a replacement invitation the person has not seen.
        current(ident(d, "revision") == row["team_rev"])
        update("alias=?", text(d.get("alias"), 30))
    else:
        allowed(row["reply"] and row["alias"])
        if act in ("teamSay", "workSay"):
            check(
                one(
                    db,
                    "SELECT count(*) FROM work_chat WHERE grant_id=? AND team=? AND ts>?",
                    key,
                    int(team),
                    t - 60,
                )[0]
                < 12,
                "Bitte warte einen Augenblick.",
                429,
            )
            db.execute(
                "INSERT INTO work_chat(grant_id,team,body,ts) VALUES(?,?,?,?)",
                (key, int(team), text(d.get("body"), 700), t),
            )
            update("ts=ts")
        elif act == "teamOffer":
            current(not row["offered"])
            update(
                "offered=?",
                dump({"change": text(d.get("change")), "team": text(d.get("team"))}),
            )
        elif act in ("workPeek", "workRespond"):
            current(row["offered"] and not row["answer"] and not row["peeked"])
            if act == "workPeek":
                # This flag belongs to the member. No team event, revision, or read receipt.
                db.execute("UPDATE work_grant SET peeked=1 WHERE id=?", (key,))
            else:
                check(d.get("confirmed") is True)
                update("answer=?", text(d.get("answer")))
        elif act == "teamMirror":
            current(row["answer"] and not row["feedback"])
            check(d.get("confirmed") is True)
            update(
                "feedback=?",
                dump(dict(seen=text(d.get("seen")), open=text(d.get("open")))),
            )
        elif act == "workKeep":
            current(row["feedback"])
            feedback = json.loads(row["feedback"])
            org = one(db, "SELECT org FROM work_team WHERE id=?", row["team"])[0]
            # A deliberately saved personal quote. No transcript, contact details, name
            # or employment recommendation. Does not extend the lifetime of the grant.
            db.execute(
                """INSERT OR IGNORE INTO work_memory(person,source,org,role,seen,question,ts)
                          VALUES(?,?,?,?,?,?,?)""",
                (owner, key, org, info["role"], feedback["seen"], feedback["open"], t),
            )
        else:
            abort(400)
    return jsonify(ok=True)
