"""Only fresh temporary SQLite files and simulated participants."""

from tempfile import TemporaryDirectory
import unittest, os, json
from pathlib import Path

assert not os.getenv("PILOT_ORIGIN")
import pilot
from unittest.mock import patch


class Trial(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        pilot.DB = Path(temp.name) / "trial.sqlite"
        pilot.init()
        self.clock = 1743116400
        mocked = patch.object(pilot, "now", side_effect=lambda: self.clock)
        mocked.start()
        self.addCleanup(mocked.stop)
        self.links = []
        for n, wave in [(8, "A"), (12, "B"), (30, "C")]:
            with pilot.connection() as db:
                self.links.extend(
                    [s.split("/")[-1] for _, s in pilot.issue(db, n, wave)]
                )
        self.people = [pilot.app.test_client() for _ in range(50)]

    def call(self, i, action, code=200, **fields):
        res = self.people[i].post(
            "/api",
            base_url=pilot.ORIGIN,
            headers={"Origin": pilot.ORIGIN},
            json=dict(action=action, **fields),
        )
        self.assertEqual(res.status_code, code, res.get_json())
        return res.get_json()

    def join(self, i):
        return self.call(
            i, "join", token=self.links[i], alias="Person" + str(i), accepted=True
        )

    def test_retention(self):
        for i in range(3):
            self.join(i)
        self.call(0, "ask", body="Frage", topic="offen")
        self.call(1, "reply", id=1, body="Meine Antwort")
        self.call(1, "visit")
        self.call(1, "introduce", id=1, other=3)
        self.call(2, "flag", id=1)
        self.clock += 86400
        self.call(1, "pulse", reason=pilot.REASONS[0])
        self.clock += 40 * 86400
        with pilot.connection() as db:
            self.assertFalse(pilot.purge_due(db))
            state = pilot.finish(db)
            self.assertEqual(state["due"], self.clock + 30 * 86400)
        self.assertTrue(self.call(0, "view")["closed"])
        self.call(3, "join", 403, alias="zu spät", token=self.links[3], accepted=True)
        self.clock += 30 * 86400 - 1
        with pilot.connection() as db:
            self.assertEqual(state, pilot.finish(db))
            self.assertFalse(pilot.purge_due(db))
            self.assertEqual(
                50, db.execute("SELECT COUNT(*) FROM member").fetchone()[0]
            )
        self.clock += 1
        with pilot.connection() as db:
            self.assertTrue(pilot.purge_due(db))
        with pilot.connection() as db:
            self.assertFalse(pilot.purge_due(db))
            self.assertEqual(pilot.lifecycle(db)["purged"], self.clock)
            for table in [
                "member",
                "pulse",
                "post",
                "reply",
                "visit",
                "flag",
                "intro",
                "follow",
            ]:
                self.assertEqual(
                    0, db.execute("SELECT count(*) FROM " + table).fetchone()[0]
                )
            self.assertRaises(ValueError, pilot.issue, db, 1, "A")

    def test_trial(self):
        with pilot.connection() as db:
            with self.assertRaises(ValueError):
                pilot.issue(db, 1, "D")
        self.assertEqual(self.call(0, "view")["uid"], None)
        self.call(0, "ask", 401, topic="offen", body="private")
        self.call(0, "join", 400, token=self.links[0], alias="a", accepted=False)
        self.join(0)
        self.call(1, "join", 403, token=self.links[0], alias="b", accepted=True)
        for i in range(1, 50):
            self.join(i)
        self.assertEqual(len(self.call(0, "view")["members"]), 50)
        self.call(0, "ask", topic="offen", body="Erste Frage")
        self.call(1, "reply", id=1, body="Meine Antwort")
        self.call(1, "introduce", id=1, other=4)
        self.call(2, "yes", 403, id=1, contact="falsch")
        self.call(1, "result", 403, id=1, body="falsch")
        self.call(0, "yes", id=1, contact="Kontakt A")
        for i in range(50):
            self.call(i, "visit")
            r = self.call(i, "view")
            self.assertNotIn("Kontakt A", json.dumps(r))
            if i >= 2:
                self.assertEqual(r["replies"], [])
        self.call(2, "remove", 403, id=1)
        self.call(2, "helpful", 403, id=1, reply=1)
        self.call(0, "helpful", id=1, reply=1)
        self.call(3, "yes", id=1, contact="Kontakt B")
        self.assertEqual(self.call(0, "view")["pairs"][0]["contact"], "Kontakt B")
        self.assertEqual(self.call(3, "view")["pairs"][0]["contact"], "Kontakt A")
        self.assertNotIn("Kontakt", json.dumps(self.call(1, "view")))
        self.clock += 86400
        self.call(0, "result", id=1, body="Geschafft")
        self.call(1, "seen", id=1)
        for i in range(17):
            self.call(i, "visit")
            self.call(i, "visit")
        with pilot.connection() as db:
            self.assertEqual(
                pilot.report(db)["Stream am Tag 1 wieder geöffnet"]["Basis"], 0
            )
        reasons = self.call(1, "view")["pulse"]
        self.call(1, "pulse", reason=reasons[0])
        self.assertEqual(self.call(1, "view")["pulse"], [])
        self.clock += 6 * 86400
        for i in range(9):
            self.call(i, "visit")
        self.clock += 86400
        with pilot.connection() as db:
            result = pilot.report(db)
            self.assertEqual(
                result["Stream am Tag 1 wieder geöffnet"], {"Anzahl": 17, "Basis": 50}
            )
            self.assertEqual(
                result["Stream am Tag 7 wieder geöffnet"], {"Anzahl": 9, "Basis": 50}
            )
            self.assertEqual(
                result["Fragen mit Antwort in 24 h"], {"Anzahl": 1, "Basis": 1}
            )
            self.assertEqual(result["Antwortende mit bestätigtem Rückblick"], 1)
            self.assertNotIn("Kontakt A", json.dumps(result))
        self.call(0, "leave")
        self.assertEqual(self.call(1, "view")["posts"], [])
        self.assertEqual(self.call(3, "view")["pairs"], [])

    def test_decline_expiry(self):
        for i in range(3):
            self.join(i)
        self.call(0, "ask", body="Frage", topic="bauen")
        self.call(1, "introduce", id=1, other=3)
        self.call(0, "yes", id=1, contact="X")
        self.call(2, "no", id=1)
        self.call(2, "yes", 403, id=1, contact="Y")
        self.assertEqual(self.call(0, "view")["pairs"][0]["status"], "closed")
        self.clock += 8 * 86400
        self.call(3, "join", 403, alias="zu spät", token=self.links[3], accepted=True)
        self.clock += 21 * 86400
        self.assertIsNone(self.call(0, "view")["uid"])

    def test_public_operator_information(self):
        for path, phrase in [
            ("/", 'href="/datenschutz"'),
            ("/impressum", "HRB 191989"),
            ("/datenschutz", "Kalendertage"),
        ]:
            with self.people[0].get(path, base_url=pilot.ORIGIN) as response:
                self.assertEqual(response.status_code, 200)
                page = response.get_data(as_text=True)
                self.assertIn(phrase, page)
                self.assertIn("mail@davidwegener.de", page)
                self.assertNotIn("Steuernummer", page)
                self.assertNotIn("Set-Cookie", response.headers)

    def test_origin(self):
        self.assertEqual(
            self.people[0]
            .post(
                "/api",
                base_url=pilot.ORIGIN,
                headers={"Origin": "https://wrong.invalid"},
                json={"action": "view"},
            )
            .status_code,
            403,
        )
        self.assertEqual(
            self.people[0].get("/pilot.py", base_url=pilot.ORIGIN).status_code, 404
        )


if __name__ == "__main__":
    unittest.main()
