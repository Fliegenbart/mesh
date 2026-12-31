"""Isolated API tests. Never use a configured pilot or a real inference service."""

import json, os, sqlite3, unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

assert not os.getenv("PILOT_ORIGIN") and not os.getenv("PILOT_DB")
import pilot, teamwork, conversation

JOB = dict(
    title="Den letzten Bus verschieben?",
    scene="Um 22:04 sind zwei Menschen da.",
    decision="Wir testen eine spätere Fahrt.",
    follow="Wie sichern wir den Anschluss?",
    role="Planung",
    scope="job",
    lens="missing",
    topic="alltag",
    place="Bonn",
    salary="60.000 EUR pro Jahr",
    goal="Einen Probefahrplan festlegen.",
    criteria=["Ungezählte Fahrgäste", "Versuche", "Betrieb"],
)
CARD = dict(
    kind="experience",
    fields=dict(
        experience="Freitags war das Brot aus.",
        choice="Ich messe, wer noch Brot sucht.",
        ai="Nur die Kasse gezählt.",
        question="Wer darf das stoppen?",
    ),
)


class Work(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.t = 1798704000
        for target, key, value in [
            (pilot, "DB", Path(tmp.name) / "test.sqlite"),
            (pilot, "now", lambda: self.t),
            (conversation, "SOCKET", "/nonexistent/mesh-unit.sock"),
        ]:
            p = patch.object(target, key, value)
            p.start()
            self.addCleanup(p.stop)
        pilot.init()
        self.clients = {
            k: pilot.app.test_client() for k in ("guest", "member", "other", "a", "b")
        }
        with pilot.connection() as db:
            self.members = [url.split("/")[-1] for _, url in pilot.issue(db, 8, "A")]
        self.teams = []
        for k in ("a", "b"):
            with pilot.connection() as db:
                i, url = teamwork.invite(db, pilot.ORIGIN, self.t)
            self.teams.append(url.split("/")[-1])
            self.call(
                k,
                "teamJoin",
                accepted=True,
                token=self.teams[-1],
                org="Testteam " + k,
                contact="Testleitung",
            )
        self.call(
            "member",
            "join",
            accepted=True,
            token=self.members[0],
            alias="PRIVATER-NAME",
            circle=True,
        )
        self.call(
            "other",
            "join",
            accepted=True,
            token=self.members[1],
            alias="FREMD",
            circle=True,
        )
        self.call("member", "ask", body="KREISINHALT", topic="kultur")
        self.task = self.call("a", "teamPublish", task=JOB, confirmed=True)["id"]

    def call(self, who, act, status=200, **body):
        by = dict(member=1, other=2, a=1, b=2)
        if act not in ("join", "teamJoin", "view", "teamView") and who in by:
            body.setdefault("actor", by[who])
        q = self.clients[who].post(
            "/api",
            base_url=pilot.ORIGIN,
            headers={"Origin": pilot.ORIGIN},
            json={"action": act, **body},
        )
        self.assertEqual(
            q.status_code,
            status,
            (act, status, q.status_code, q.get_json().get("error")),
        )
        self.assertEqual(q.headers["Cache-Control"], "no-store")
        return q.get_json()

    def get(self, who):
        if who in ("a", "b"):
            return self.call(who, "teamView")
        return self.call(who, "view")["work"]

    def grant(self, who="member"):
        return self.get(who)["grants"][0]

    def share(self):
        return self.call("member", "workShare", task=self.task, confirmed=True, **CARD)[
            "id"
        ]

    def invite(self, g):
        self.call(
            "a",
            "teamInvite",
            id=g,
            criterion=JOB["criteria"][0],
            basis="choice",
            text="Was würdest du anders machen?",
        )

    def pair(self):
        g = self.share()
        self.invite(g)
        self.call(
            "member",
            "workAccept",
            id=g,
            alias="Lo",
            revision=self.grant()["revision"],
            confirmed=True,
        )
        return g

    def offer(self):
        g = self.pair()
        self.call(
            "a",
            "teamOffer",
            id=g,
            change="Der letzte Anschluss fällt weg.",
            team="Verborgener Entscheid",
        )
        return g

    def feedback(self):
        g = self.offer()
        self.call(
            "member",
            "workRespond",
            id=g,
            confirmed=True,
            answer="Den Spielplan ändern?",
        )
        self.call(
            "a",
            "teamMirror",
            id=g,
            confirmed=True,
            seen="Teamspiegel",
            open="Wer fehlt dann?",
        )
        return g

    def test_two_accounts_cannot_cross_the_boundary(self):
        self.assertIsNone(self.call("member", "teamView")["team"])
        self.assertIsNone(self.call("a", "view")["uid"])
        self.call("a", "workShare", 401, task=self.task, confirmed=True, **CARD)
        self.call("member", "teamPublish", 401, confirmed=True, task=JOB)
        self.call("a", "meshAI", 401)
        self.call(
            "guest",
            "teamJoin",
            403,
            token=self.teams[0],
            accepted=True,
            contact="A",
            org="B",
        )
        self.call(
            "guest",
            "teamJoin",
            403,
            token=self.members[2],
            accepted=True,
            contact="A",
            org="B",
        )
        self.call("guest", "join", 403, token=self.teams[1], accepted=True, alias="C")
        with pilot.connection() as db:
            self.assertEqual(
                db.execute(
                    "SELECT COUNT(*) FROM member WHERE token IS NOT NULL"
                ).fetchone()[0],
                6,
            )
        self.assertEqual(self.get("b")["tasks"], [])
        self.assertEqual(len(self.get("other")["tasks"]), 1)
        self.call("b", "teamWithdraw", 403, id=self.task, confirmed=True)
        self.call("a", "teamPublish", 409, actor=2, confirmed=True, task=JOB)

    def test_team_replacement_does_not_change_member_session_or_invites(self):
        before = self.call("member", "view")
        with pilot.connection() as db:
            i, url = teamwork.invite(db, pilot.ORIGIN, self.t, 1)
        self.assertIsNone(self.get("a")["team"])
        self.assertEqual(self.get("member")["tasks"], [])
        self.call(
            "guest",
            "teamJoin",
            accepted=True,
            token=url.split("/")[-1],
            org="Gebundener Name",
            contact="Ersetzt?",
        )
        self.assertEqual(self.call("guest", "teamView")["org"], "Testteam a")
        self.assertEqual(before, self.call("member", "view"))
        self.call(
            "guest",
            "join",
            token=self.members[2],
            alias="Drittes Mitglied",
            accepted=True,
        )
        self.assertEqual(self.call("guest", "view")["uid"], 3)
        self.assertEqual(self.call("guest", "teamView")["team"], 1)
        self.call("guest", "teamLeave", actor=1, confirmed=True)
        self.assertEqual(self.call("guest", "view")["uid"], 3)

    def test_task_requires_criteria_decision_and_salary(self):
        for changes in (
            dict(salary=""),
            dict(goal=" "),
            dict(unknown="member search"),
            dict(decision=""),
            dict(criteria=["a", "A", "b"]),
            dict(criteria=["a", "b"]),
            dict(lens=[]),
            dict(scope="exchange"),
            dict(title="!" * 113),
        ):
            self.call("a", "teamPublish", 400, confirmed=True, task=JOB | changes)
        self.call("a", "teamPublish", 400, task=JOB)
        self.call("a", "teamPublish", 409, confirmed=True, task=JOB)
        data = {
            k: v for k, v in JOB.items() if k not in ("role", "salary", "place")
        } | {"scope": "exchange"}
        self.call("b", "teamPublish", confirmed=True, task=data)
        item = self.get("member")["tasks"][0]
        self.assertEqual(item["role"], "Offener Austausch")
        self.assertEqual(item["salary"], "")
        self.assertEqual(len(self.get("a")["tasks"]), 1)

    def test_only_a_deliberate_release_of_whitelisted_fields(self):
        self.call("member", "workShare", 400, task=self.task, **CARD)
        self.call(
            "member",
            "workShare",
            400,
            task=self.task,
            confirmed=True,
            kind="idea",
            fields={"idea": "Hallo", "name": "PRIVATER-NAME"},
        )
        self.call(
            "member",
            "workShare",
            400,
            task=self.task,
            confirmed=True,
            kind="experience",
            fields={"experience": "Hallo"},
        )
        self.call(
            "member", "workShare", 409, actor=2, task=self.task, confirmed=True, **CARD
        )
        g = self.share()
        self.call("member", "workShare", 409, task=self.task, confirmed=True, **CARD)
        self.assertEqual(self.get("b")["grants"], [])
        self.assertEqual(self.get("other")["grants"], [])
        self.assertEqual(self.grant("a")["card"], CARD)
        self.assertIsNone(self.grant("a")["alias"])
        for secret in (
            "KREISINHALT",
            "PRIVATER-NAME",
            "FREMD",
            "members",
            "posts",
            "profile",
            "uid",
            "personId",
            "session",
        ):
            self.assertNotIn(secret, json.dumps(self.get("a")))
        for who, action in (
            ("other", "workWithdraw"),
            ("b", "teamClose"),
            ("b", "teamInvite"),
            ("other", "workAccept"),
        ):
            self.call(who, action, 403, id=g, confirmed=True)
        self.call("a", "teamSay", 403, id=g, body="spam")
        self.call("member", "workSay", 403, id=g, body="zu früh")

    def test_stale_offer_rejected_and_separate_alias(self):
        g = self.share()
        self.call(
            "member", "workAccept", 409, id=g, confirmed=True, alias="X", revision=1
        )
        for basis, criterion in (
            ("question", JOB["criteria"][0]),
            ("other", JOB["criteria"][0]),
            ("choice", "nicht vereinbart"),
        ):
            self.call(
                "a",
                "teamInvite",
                400,
                id=g,
                basis=basis,
                criterion=criterion,
                text="Test",
            )
        self.invite(g)
        old = self.grant()["revision"]
        self.call("a", "teamSay", 403, id=g, body="noch zu früh")
        self.call("a", "teamCancel", id=g)
        self.assertEqual(self.grant()["updated"], 0)
        self.invite(g)
        self.call(
            "member", "workAccept", 409, id=g, alias="Lo", confirmed=True, revision=old
        )
        self.call(
            "member",
            "workAccept",
            400,
            id=g,
            alias="Lo",
            revision=self.grant()["revision"],
        )
        self.call(
            "member",
            "workAccept",
            id=g,
            alias="Lo",
            confirmed=True,
            revision=self.grant()["revision"],
        )
        self.assertEqual(self.grant("a")["alias"], "Lo")
        self.call("a", "teamCancel", 409, id=g)
        self.call("member", "workSay", id=g, body="Hallo!")
        self.call("a", "teamSay", id=g, body="Was denkst du?")
        self.assertEqual(self.grant("a")["messages"], self.grant()["messages"])
        self.assertEqual([x["team"] for x in self.grant()["messages"]], [False, True])
        self.assertNotIn("PRIVATER-NAME", json.dumps(self.get("a")))

    def test_read_only_second_round_never_reports_a_read(self):
        g = self.offer()
        self.assertNotIn("Verborgener", json.dumps(self.get("member")))
        self.call("a", "teamOffer", 409, id=g, team="nachträglich", change="anders")
        self.call("a", "teamMirror", 409, id=g, confirmed=True, seen="X", open="Y")
        before = self.get("a")
        self.call("member", "workPeek", id=g)
        self.assertEqual(before, self.get("a"))
        self.assertIn("Verborgener", self.grant()["round"]["team"])
        self.call("member", "workRespond", 409, id=g, confirmed=True, answer="zu spät")
        self.call("a", "teamMirror", 409, id=g, confirmed=True, seen="X", open="Y")

    def test_private_note_survives_revocation_only_by_request(self):
        g = self.feedback()
        self.assertEqual(self.get("member")["notes"], [])
        before = self.get("a")
        for _ in range(2):
            self.call("member", "workKeep", id=g)
        self.assertEqual(before, self.get("a"))
        self.assertEqual(self.get("other")["notes"], [])
        self.call("member", "workWithdraw", id=g, confirmed=True)
        self.assertEqual(self.get("a")["grants"], [])
        self.call("a", "teamSay", 403, id=g, body="zu spät")
        notes = self.get("member")["notes"]
        self.assertEqual(len(notes), 1)
        self.assertEqual(notes[0]["seen"], "Teamspiegel")
        self.call("other", "workForget", 403, id=notes[0]["id"])
        self.call("member", "workForget", id=notes[0]["id"])
        self.assertNotIn("Teamspiegel", json.dumps(self.get("member")))

    def test_expiry_erases_the_exchange_and_does_not_extend_on_activity(self):
        g = self.feedback()
        self.t += teamwork.WEEK - 1
        self.call("a", "teamSay", id=g, body="letzter Satz")
        self.t += 1
        for who in ("a", "member"):
            self.assertEqual(self.get(who)["grants"], [])
        self.call("member", "workKeep", 403, id=g)
        self.call("a", "teamSay", 403, id=g, body="zu spät")
        with pilot.connection() as db:
            teamwork.expire(db, self.t)
            for table in ("work_grant", "work_chat", "work_memory"):
                self.assertEqual(
                    db.execute("SELECT COUNT(*) FROM " + table).fetchone()[0], 0
                )
        self.assertNotEqual(self.share(), g)

    def test_removal_of_team_or_member(self):
        g = self.feedback()
        self.call("member", "workKeep", id=g)
        self.call("a", "teamWithdraw", id=self.task, confirmed=True)
        self.assertEqual(self.get("member")["grants"], [])
        self.call("a", "teamLeave", confirmed=True)
        self.assertEqual(len(self.get("member")["notes"]), 1)
        self.call("member", "leave")
        with pilot.connection() as db:
            self.assertEqual(
                db.execute("SELECT COUNT(*) FROM work_memory").fetchone()[0], 0
            )
            self.assertFalse(list(db.execute("PRAGMA foreign_key_check")))

    def test_pilot_end_and_purge(self):
        g = self.feedback()
        self.call("member", "workKeep", id=g)
        with pilot.connection() as db:
            end = pilot.finish(db)
        self.assertTrue(self.call("a", "teamView")["closed"])
        self.call("a", "teamSay", 403, id=g, body="zu spät")
        self.call("member", "meshAI", 403)
        self.t = end["due"]
        with pilot.connection() as db:
            self.assertTrue(pilot.purge_due(db))
            for table in (
                "work_team",
                "work_chat",
                "work_memory",
                "work_grant",
                "work_task",
                "work_model_use",
            ):
                self.assertEqual(
                    db.execute("SELECT count(*) FROM " + table).fetchone()[0], 0
                )
            self.assertFalse(list(db.execute("PRAGMA foreign_key_check")))

    def payload(self):
        return dict(
            consent=conversation.CONSENT,
            kind="ask",
            turns=[
                {
                    "question": conversation.core.WELCOME,
                    "answer": "Mein NURMODELL Satz über einen Bus.",
                }
            ],
        )

    def test_ai_no_context_upload_no_transcript_and_no_lock(self):
        sent = []

        def fixture(raw, deadline):
            obj = json.loads(raw)
            self.assertEqual(obj["model"], "mesh-qwen")
            sent.append(raw.decode("utf8"))
            with pilot.connection() as conn:
                conn.execute("PRAGMA busy_timeout=1")
                conn.execute("BEGIN IMMEDIATE")
                conn.execute("ROLLBACK")
            # An unrelated read is still possible while waiting.
            self.assertEqual(self.call("other", "view")["uid"], 2)
            self.call("member", "meshAI", 429, **self.payload())
            return {
                "choices": [
                    {
                        "finish_reason": "stop",
                        "message": {
                            "content": (
                                "1" if obj["max_tokens"] < 20 else "Erfundene Stelle"
                            )
                        },
                    }
                ]
            }

        with patch.object(conversation, "transport", fixture):
            got = self.call("member", "meshAI", **self.payload())
            self.assertEqual(got["focus"], "")
            self.assertIn(got["text"], conversation.core.QUESTIONS.values())
            got = self.call("member", "meshAI", **(self.payload() | {"kind": "note"}))
            self.assertEqual(got["text"], self.payload()["turns"][0]["answer"])
        self.assertIn("NURMODELL", "".join(sent))
        for word in (
            "KREISINHALT",
            "PRIVATER-NAME",
            "Testteam",
            "FREMD",
            "token" + self.members[0],
            self.members[1],
            "session=",
        ):
            self.assertNotIn(word, "".join(sent))
        for who in ("a", "b", "member", "other"):
            self.assertNotIn("NURMODELL", json.dumps(self.get(who)))
        with pilot.connection() as db:
            self.assertEqual(
                db.execute("SELECT COUNT(*) FROM work_model_use").fetchone()[0], 1
            )
            self.assertEqual(
                db.execute("SELECT lease FROM work_model_use").fetchone()[0], 0
            )
            self.assertNotIn("NURMODELL", "".join(db.iterdump()))
        self.assertNotIn(b"NURMODELL", pilot.DB.read_bytes())
        self.call("member", "leave")
        with pilot.connection() as db:
            self.assertEqual(
                db.execute("SELECT COUNT(*) FROM work_model_use").fetchone()[0], 0
            )

    def test_ai_requires_deliberate_action_and_current_session(self):
        payload = self.payload()
        with patch.object(conversation, "transport") as send:
            self.call("guest", "meshAI", 401, **payload)
            self.call("a", "meshAI", 401, **payload)
            self.call("member", "meshAI", 409, actor=2, **payload)
            for updates in (
                dict(consent=True),
                dict(consent="old"),
                dict(profile="import"),
                dict(messages=[]),
            ):
                self.call("member", "meshAI", 403, **(payload | updates))
            for updates in (
                dict(turns=[]),
                dict(turns=payload["turns"] * 7),
                dict(kind="tools"),
                dict(turns=[{"role": "system"}]),
                dict(turns=[{"question": "wrong", "answer": "a"}]),
                dict(
                    turns=[{"question": conversation.core.WELCOME, "answer": "a" * 501}]
                ),
            ):
                self.call("member", "meshAI", 400, **(payload | updates))
            with patch.object(conversation, "SOCKET", ""):
                self.assertFalse(self.call("member", "view")["qwen"])
                self.call("member", "meshAI", 503, **payload)
            send.assert_not_called()

    def test_ai_refuses_unavailable_or_unexpected_output_and_releases_leases(self):
        for value in ("<script>alert(1)</script>", "0", "999", "", None):
            with patch.object(
                conversation,
                "transport",
                return_value={
                    "choices": [
                        {"finish_reason": "stop", "message": {"content": value}}
                    ]
                },
            ):
                res = self.call("member", "meshAI", 503, **self.payload())
                self.assertEqual(res["error"], conversation.UNAVAILABLE)
        self.call("member", "meshAI", 503, **self.payload())
        with pilot.connection() as db:
            self.assertEqual(
                db.execute("SELECT lease FROM work_model_use").fetchone()[0], 0
            )
        self.call("member", "ask", body="Weiter gehts", topic="offen")

    def test_ai_does_not_return_after_account_is_closed(self):
        def stop(*args):
            with pilot.connection() as db:
                db.execute("UPDATE member SET session=NULL WHERE id=1")
            return {"choices": [{"finish_reason": "stop", "message": {"content": "1"}}]}

        with patch.object(conversation, "transport", stop):
            self.call("member", "meshAI", 403, **self.payload())

    def test_ai_limit_and_reset(self):
        with patch.object(
            conversation,
            "transport",
            return_value={
                "choices": [{"finish_reason": "stop", "message": {"content": "1"}}]
            },
        ):
            for _ in range(18):
                self.call("member", "meshAI", **self.payload())
            self.call("member", "meshAI", 429, **self.payload())
            self.call("other", "meshAI", **self.payload())
            self.t += 60
            self.call("member", "meshAI", **self.payload())
