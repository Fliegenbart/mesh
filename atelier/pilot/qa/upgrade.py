"""Exercise an old release and the new UI API on the same fabricated database."""

import importlib.util
import os
import pathlib
import subprocess
import sys
import tempfile

base = pathlib.Path(__file__).resolve().parents[1]
os.chdir(base)
sys.path.insert(0, str(base))
if os.getenv("PILOT_ORIGIN") or os.getenv("PILOT_DB"):
    raise SystemExit("Local test only.")
import pilot


def api(client, action="view", **data):
    res = client.post(
        "/api",
        base_url=pilot.ORIGIN,
        headers={"Origin": pilot.ORIGIN},
        json={"action": action, **data},
    )
    assert res.status_code == 200, (action, res.status_code)
    return res.get_json()


def rows(db):
    return {
        table: list(map(tuple, db.execute(f'SELECT * FROM "{table}" ORDER BY rowid')))
        for table in (
            "member",
            "post",
            "reply",
            "intro",
            "flag",
            "visit",
            "follow",
            "pulse",
            "pilot_end",
        )
    }


with tempfile.TemporaryDirectory(prefix="mesh-release-") as root:
    path = pathlib.Path(root)
    prior = path / "prior_release.py"
    # Cover both generations, including the deployed circle with an active session.
    version = "d28a70ada616" if "--circle" in sys.argv else "96cd13b"
    prior.write_bytes(
        subprocess.check_output(["git", "show", version + ":atelier/pilot/pilot.py"])
    )
    spec = importlib.util.spec_from_file_location("prior_release", prior)
    old = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = old
    spec.loader.exec_module(old)
    assert old.LOCAL and old.COOKIE == pilot.COOKIE and old.ORIGIN == pilot.ORIGIN
    old.DB = pilot.DB = path / "upgrade-test.sqlite"
    old.init()
    with old.connection() as conn:
        links = [u.split("/")[-1] for _, u in old.issue(conn, 8, "A")]
    first = old.app.test_client()
    api(first, "join", token=links[0], alias="Erste Person", accepted=True)
    api(first, "visit")
    for topic in ["daten", "kultur", "handwerk"]:
        api(first, "ask", body="Nur ein Test " + topic, topic=topic)
    secret = first.get_cookie(old.COOKIE, domain="127.0.0.1").value
    before = api(first)
    with old.connection() as conn:
        original = rows(conn)
    pilot.init()
    pilot.init()
    with pilot.connection() as conn:
        assert original == rows(conn)
        assert not list(conn.execute("PRAGMA foreign_key_check"))
    current = pilot.app.test_client()
    current.set_cookie(pilot.COOKIE, secret, domain="127.0.0.1")
    assert before["posts"] == api(current)["posts"] and api(current)["uid"] == 1
    assert not api(current)["ready"]
    api(current, "enable", accepted=True)
    for i, link in enumerate(links[1:], start=2):
        test = pilot.app.test_client()
        api(test, "join", accepted=True, circle=True, alias=f"Test {i}", token=link)
        assert api(test)["uid"] == i
        denied = pilot.app.test_client().post(
            "/api",
            base_url=pilot.ORIGIN,
            headers={"Origin": pilot.ORIGIN},
            json={
                "action": "join",
                "accepted": True,
                "alias": "Zweites Mal",
                "token": link,
            },
        )
        assert denied.status_code == 403
    api(test, "reply", id=2, body="Antwort im Test")
    api(test, "message", other=1, body="Privat")
    assert api(first)["replies"] == api(current)["replies"]
    assert len(api(first)["members"]) == 8
    assert len(api(current)["messages"]) == 1
    if version == "96cd13b":
        assert "messages" not in api(first)
    else:
        assert len(api(first)["messages"]) == 1
    old.init()
    api(first, "ask", topic="offen", body="Rückwechsel")
    assert len(api(current)["posts"]) == 4
    print(
        "OK · altes Schema, dreifacher Bestand, bestehende Sitzung, sieben Links, erneuter Start und Rückwechsel mit Testdaten"
    )
