"""Only isolated DBs. Session and consent checks for the live circle."""

import base64, json, sqlite3, os, unittest
from unittest.mock import patch
from tempfile import TemporaryDirectory
from pathlib import Path

assert not os.getenv("PILOT_ORIGIN")
import pilot
import circle


class Circle(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        pilot.DB = Path(tmp.name) / "test.sqlite"
        self.t = 1798704000
        clock = patch.object(pilot, "now", side_effect=lambda: self.t)
        clock.start()
        self.addCleanup(clock.stop)
        pilot.init()
        with pilot.connection() as db:
            self.links = {i: l.split("/")[-1] for i, l in pilot.issue(db, 8, "A")}
        self.clients = {i: pilot.app.test_client() for i in range(10)}
        for i in range(1, 9):
            self.call(
                i,
                "join",
                token=self.links[i],
                accepted=True,
                alias=f"Person {i}",
                circle=i != 8,
            )

    def call(self, n, act, code=200, **body):
        res = self.clients[n].post(
            "/api",
            base_url=pilot.ORIGIN,
            headers={"Origin": pilot.ORIGIN},
            json={"action": act, **body},
        )
        self.assertEqual(res.status_code, code, (n, act, res.get_json()))
        return res.get_json()

    def get(self, n):
        return self.call(n, "view")

    def check_only(self, secret, ids):
        for i in range(1, 9):
            self.assertEqual(
                secret in json.dumps(self.get(i), ensure_ascii=False), i in ids, i
            )

    def test_existing_member_and_invites(self):
        self.call(8, "ask", body="Bleibt bestehen", topic="daten")
        original = self.get(8)
        self.call(8, "profile", 403, confirm=True, available="open", bio="leer")
        self.call(8, "enable", 400)
        pilot.init()
        self.assertEqual(original, self.get(8))
        self.call(8, "enable", accepted=True)
        self.assertTrue(self.get(8)["ready"])
        self.assertEqual(len(self.get(8)["posts"]), 1)
        self.call(9, "join", 403, alias="fremd", accepted=True, token=self.links[8])
        self.assertEqual(self.get(9)["uid"], None)

    def test_pair_and_three_people(self):
        self.call(1, "ask", body="Ich könnte Hilfe gebrauchen", topic="kultur")
        self.call(2, "introduce", id=1, other=3)
        self.call(2, "yes", 403, id=1, inApp=True)
        self.call(1, "yes", id=1, contact="NUR-PRIVAT")
        self.check_only("NUR-PRIVAT", set())
        for i in (1, 3):
            p = self.get(i)["pairs"][0]
            self.assertNotIn("author", p)
            self.assertNotIn("peer", p)
            self.assertNotIn("candidate", p)
        self.assertNotIn("post", self.get(3)["pairs"][0])
        self.assertEqual(self.get(2)["pairs"][0]["status"], "waiting")
        self.assertEqual(self.get(4)["pairs"], [])
        self.call(1, "message", 403, room=1, body="vorher")
        self.call(3, "yes", id=1, inApp=True)
        self.check_only("NUR-PRIVAT", {3})
        self.assertNotIn("contact", self.get(1)["pairs"][0])
        self.assertEqual(self.get(1)["pairs"][0]["peer"], 3)
        self.assertEqual(self.get(3)["pairs"][0]["peer"], 1)
        self.call(4, "message", 403, room=1, body="Fremde")
        self.call(1, "message", 400, room=1, other=3, body="Mehrdeutig")
        self.call(1, "message", other=3, body="UnterVierAugen")
        self.call(3, "message", room=1, body="ZuDritt")
        self.check_only("UnterVierAugen", {1, 3})
        self.check_only("ZuDritt", {1, 2, 3})
        self.call(2, "erase", 404, id=2)
        self.call(2, "closeIntro", 403, id=1)
        self.call(3, "closeIntro", id=1)
        self.call(2, "message", 403, room=1, body="vorbei")
        self.check_only("ZuDritt", set())
        self.check_only("NUR-PRIVAT", set())
        self.check_only("UnterVierAugen", {1, 3})
        self.call(1, "erase", id=1)
        self.check_only("UnterVierAugen", set())

    def test_decline(self):
        self.call(1, "ask", body="Frage", topic="kultur")
        self.call(2, "introduce", id=1, other=3)
        self.call(1, "yes", id=1, inApp=True)
        self.call(1, "no", id=1)
        self.call(3, "yes", 403, id=1, inApp=True)
        for i in (1, 2, 3):
            self.assertEqual(self.get(i)["pairs"][0]["status"], "closed")

    def test_real_mirror_and_visibility(self):
        self.call(1, "mirror", other=2, question=2)
        self.call(3, "reflect", 403, id=1, body="falsch")
        self.call(1, "reflect", 403, id=1, body="falsch")
        self.call(2, "reflect", id=1, body="Ein persönlicher Satz.")
        self.check_only("persönlicher Satz", {1, 2})
        self.call(1, "profile", 400, bio="Profil", available="paid")
        self.call(1, "profile", bio="Freigegeben!", available="paid", confirm=True)
        self.check_only("Freigegeben!", set(range(1, 9)))
        self.assertNotIn("members", self.get(0))
        self.call(1, "clearProfile")
        self.check_only("Freigegeben!", set())
        self.call(3, "withdraw", 403, id=1)
        self.call(2, "withdraw", id=1)
        self.check_only("persönlicher Satz", set())
        self.call(1, "mirror", other=2, question=1)
        self.call(2, "reflect", id=2, skip=True)
        self.assertTrue(self.get(1)["mirrors"][0]["closed"])
        self.call(1, "mirror", 409, other=2, question=3)

    def test_avatar_access(self):
        def read(i, url):
            return self.clients[i].get(url, base_url=pilot.ORIGIN)

        raw = base64.b64encode(bytes(range(256)) * 23 + bytes(64)).decode()
        self.assertEqual(len(raw), 7936)
        self.call(1, "photo", 400, image="junk", confirm=True)
        self.call(1, "photo", 400, image=raw)
        self.call(1, "photo", image=raw, confirm=True)
        id = next(m["image"] for m in self.get(1)["members"] if m["id"] == 1)
        url = "/bild/1/" + id
        self.assertEqual(read(0, url).status_code, 404)
        self.assertEqual(read(2, url).mimetype, "image/png")
        self.assertEqual(read(2, url).headers["Cache-Control"], "no-store")
        self.assertEqual(read(2, "/bild/1/falsch").status_code, 404)
        self.call(1, "forgetPhoto")
        self.assertEqual(read(2, url).status_code, 404)

    def test_scope_and_controls(self):
        self.call(1, "ask", 400, body="Anfrage", kind="project", topic="wege")
        self.assertEqual(self.get(1)["posts"], [])
        self.call(
            1,
            "ask",
            body="Anfrage",
            kind="project",
            topic="wege",
            budget="150 Euro",
            place="Köln",
        )
        self.call(2, "save", id=1, on=True)
        self.call(2, "relate", id=1, on=True)
        self.assertEqual(self.get(2)["posts"][0]["place"], "Köln")
        self.assertTrue(self.get(2)["posts"][0]["saved"])
        self.assertNotIn("saved", self.get(1)["posts"][0])
        self.assertNotIn("support", self.get(3)["posts"][0])
        self.assertEqual(self.get(1)["posts"][0]["support"][0]["person"], 2)
        self.call(2, "reply", id=1, body="Meine diskrete Antwort")
        self.check_only("diskrete Antwort", {1, 2})
        self.call(1, "forgetReply", 404, id=1)
        self.call(2, "forgetReply", id=1)
        self.check_only("diskrete Antwort", set())
        self.call(3, "pause", 403, id=1)
        self.call(1, "pause", id=1)
        self.call(2, "reply", 409, id=1, body="zu spät")
        self.call(1, "reopen", id=1)
        self.call(1, "mute", other=2, on=True)
        self.call(2, "message", 403, other=1, body="gesperrt")
        self.call(2, "reply", 403, id=1, body="gesperrt")
        self.call(2, "introduce", 403, id=1, other=3)
        self.call(2, "mirror", 403, other=1, question=1)
        self.call(1, "mute", other=2, on=False)
        self.call(1, "profile", bio="", available="quiet", confirm=True)
        self.call(2, "message", 409, other=1, body="heute nicht")
        self.call(2, "mirror", 409, other=1, question=1)
        self.call(1, "message", other=2, body="von mir")
        self.call(2, "message", other=1, body="danke")

    def test_stale_tab_and_quiet_introductions(self):
        self.call(1, "ask", 409, body="Falscher Browser", topic="offen", actor=2)
        self.call(1, "leave", 409, actor=True)
        self.call(1, "ask", body="Noch offen", topic="offen", actor=1)
        self.assertEqual(len(self.get(1)["posts"]), 1)
        self.call(1, "profile", available="paid", bio="", confirm=True)
        self.call(2, "message", other=1, body="Vorhaben", proposal="paid")
        self.call(1, "profile", available="think", bio="", confirm=True)
        self.call(2, "message", 409, other=1, body="Zu spät", proposal="paid")
        self.call(1, "profile", available="quiet", bio="", confirm=True)
        self.call(2, "introduce", 409, id=1, other=3)
        self.call(2, "reply", id=1, body="Antwort ist weiterhin möglich")
        self.call(1, "profile", available="together", bio="", confirm=True)
        self.call(3, "profile", available="quiet", bio="", confirm=True)
        self.call(2, "introduce", 409, id=1, other=3)
        self.assertEqual(len(self.get(2)["pairs"]), 0)
        self.assertEqual(self.get(1)["sessionUntil"], self.t + 4 * pilot.WEEK)

    def test_circle_report(self):
        self.call(1, "ask", topic="offen", body="PRIVATE-FRAGE")
        self.call(
            1,
            "ask",
            topic="offen",
            body="Tischantwort",
            kind="table",
            prompt="Einstieg",
        )
        self.call(
            2, "ask", topic="bauen", body="Gesuch", kind="project", budget="150 Euro"
        )
        with pilot.connection() as db:
            db.execute("UPDATE post SET ts=ts-259200 WHERE id=1")
            db.execute("UPDATE member SET joined=joined-259200 WHERE id=1")
            result = pilot.report(db)
            self.assertEqual(result["Erster Kreis"]["Fragen mit Antwort"]["Basis"], 1)
            self.assertEqual(
                result["Erster Kreis"][
                    "Antwort in 24 h ab frühester Gelegenheit zu zweit"
                ]["Basis"],
                0,
            )
        self.call(2, "reply", id=1, body="Meine Antwort")
        self.call(1, "helpful", id=1, reply=1)
        self.t += 86401
        self.call(1, "result", id=1, body="Eine Folge")
        with pilot.connection() as db:
            result = pilot.report(db)
            self.assertEqual(
                result["Erster Kreis"][
                    "Antwort in 24 h ab frühester Gelegenheit zu zweit"
                ],
                {"Anzahl": 1, "Basis": 1},
            )
            self.assertEqual(
                result["Erster Kreis"]["Beantwortete Fragen mit späterem Rückblick"][
                    "Anzahl"
                ],
                1,
            )
            self.assertEqual(result["Erster Kreis"]["Beiträge am langen Tisch"], 1)
            self.assertNotIn("PRIVATE-FRAGE", json.dumps(result))

    def test_leave_and_purge(self):
        for n in (1, 4):
            self.call(
                n, "ask", body=f"Mitmachen {n}", kind="opportunity", topic="bauen"
            )
            pid = 1 if n == 1 else 2
            self.call(n + 1, "save", id=pid, on=True)
            self.call(n + 1, "introduce", id=pid, other=n + 2)
            self.call(n, "yes", id=pid, inApp=True)
            self.call(n + 2, "yes", id=pid, inApp=True)
            self.call(n, "message", room=pid, body=f"Trio {n}")
            self.call(n + 2, "message", other=n, body=f"Privat {n}")
            self.call(n, "mirror", other=n + 2, question=3)
            self.call(n + 2, "reflect", id=pid, body=f"Spiegel {n}")
            self.call(n, "mute", other=7, on=True)
        self.call(1, "leave")
        self.assertEqual(self.get(2)["pairs"], [])
        self.assertEqual(self.get(3)["messages"], [])
        self.assertEqual(self.get(3)["mirrors"], [])
        self.assertEqual(len(self.get(6)["messages"]), 2)
        with pilot.connection() as db:
            summary = json.dumps(pilot.report(db))
            self.assertNotIn("Spiegel 4", summary)
            self.assertNotIn("Trio 4", summary)
            pilot.finish(db)
        self.t += 30 * 86400
        with pilot.connection() as db:
            self.assertTrue(pilot.purge_due(db))
            for row in db.execute(
                "SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'circle_%'"
            ):
                self.assertEqual(
                    db.execute("SELECT count(*) FROM " + row[0]).fetchone()[0],
                    0,
                    row[0],
                )
            self.assertEqual(list(db.execute("PRAGMA foreign_key_check")), [])


if __name__ == "__main__":
    unittest.main()
