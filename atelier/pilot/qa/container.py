"""Run via docker exec -i TEST_CONTAINER python - < qa/container.py only."""

import http.client
import json
import os
import pathlib
import time
import base64

# Only disposable, private tmpfs. Never mount or touch the persistent pilot.
assert os.environ["PILOT_DB"] == "/tmp/mesh-probe-test.sqlite"
assert os.environ["PILOT_CONTACT"] == "isolierte-probe"
assert not pathlib.Path("/data/pilot.sqlite").exists()
assert {p.name for p in pathlib.Path("/sys/class/net").iterdir()} == {"lo"}
import pilot

assert not pilot.LOCAL
headers = {
    "Host": pilot.site.netloc,
    "Origin": pilot.ORIGIN,
    "Content-Type": "application/json",
}
sessions = {}


def fetch(n, url, body=None, expect=200):
    send = headers.copy()
    if n in sessions:
        send["Cookie"] = sessions[n]
    c = http.client.HTTPConnection("127.0.0.1", 8000, timeout=10)
    c.request("GET" if body is None else "POST", url, body, headers=send)
    res = c.getresponse()
    content = res.read()
    assert res.status == expect, (n, res.status, expect, url.split("/")[1])
    assert res.getheader("Cache-Control") == "no-store"
    if res.getheader("Set-Cookie"):
        cookie = res.getheader("Set-Cookie")
        assert cookie.startswith("__Host-mesh_trial=") and all(
            t in cookie for t in ["HttpOnly", "Secure", "Path=/", "SameSite=Lax"]
        )
        sessions[n] = cookie.split(";")[0]
    c.close()
    return content


def action(n, verb="view", expect=200, **body):
    return json.loads(
        fetch(
            n,
            "/api",
            json.dumps(dict(action=verb, **body), separators=(",", ":")),
            expect,
        )
    )


def private(word, viewers):
    for n in range(1, 9):
        assert (word in json.dumps(action(n))) == (n in viewers), (word, n)


for i in range(15):
    try:
        index = fetch(0, "/")
        break
    except ConnectionRefusedError:
        time.sleep(1)
assert b"/kreis/mesh.js" in index and b"/kreis/mesh.css" in index
for asset in pathlib.Path("dist").iterdir():
    assert fetch(0, "/kreis/" + asset.name) == asset.read_bytes()
for endpoint in ("/impressum", "/datenschutz"):
    assert b"mail@davidwegener.de" in fetch(0, endpoint)
assert action(0)["uid"] is None
action(0, "ask", 401, body="gesperrt", topic="kultur")
with pilot.connection() as db:
    assert db.execute("SELECT COUNT(*) FROM member").fetchone()[0] == 0
    links = pilot.issue(db, 8, "Test")
for n, url in links:
    action(
        n,
        "join",
        token=url.split("/")[-1],
        alias=f"Probe {n}",
        accepted=True,
        circle=n != 1,
    )
    assert action(n)["uid"] == n
action(0, "join", 403, token=links[1][1].split("/")[-1], alias="Probe", accepted=True)
assert len(set(sessions.values())) == 8
for i in range(3):
    action(1, "ask", topic="daten", body="Testfrage " + str(i))
action(1, "enable", accepted=True)
assert len(action(8)["posts"]) == 3
action(2, "reply", id=2, body="antwort-12")
private("antwort-12", {1, 2})
action(1, "helpful", id=2, reply=1)
action(2, "introduce", id=2, other=3)
action(3, "yes", id=1, inApp=True)
assert "peer" not in action(1)["pairs"][0]
assert action(2)["pairs"][0]["status"] == "waiting"
action(1, "yes", id=1, inApp=True)
assert action(3)["pairs"][0]["peer"] == 1
action(1, "message", other=3, body="direkt-13")
action(3, "message", room=1, body="raum-123")
private("direkt-13", {1, 3})
private("raum-123", {1, 2, 3})
action(4, "message", 403, room=1, body="falsch")
action(2, "mirror", other=3, question=2)
action(3, "reflect", id=1, body="blick-23")
private("blick-23", {2, 3})
action(2, "profile", confirm=True, bio="Profiltext", available="paid")
action(2, "photo", confirm=True, image=base64.b64encode(bytes(5952)).decode())
key = next(m["image"] for m in action(3)["members"] if m["id"] == 2)
assert fetch(1, "/bild/2/" + key).startswith(b"\x89PNG")
fetch(0, "/bild/2/" + key, expect=404)
action(1, "result", id=2, body="Ergebnis")
assert action(2)["posts"][1]["result"] == "Ergebnis"
action(2, "seen", id=2)
action(8, "ask", kind="project", topic="handwerk", budget="500 Euro", body="Projekt")
action(7, "leave")
assert len(action(6)["members"]) == 7
with pilot.connection() as db:
    assert not list(db.execute("PRAGMA foreign_key_check"))
    assert pilot.report(db)["Mitglieder"] == 7
    end = pilot.finish(db)
    assert end["due"] - end["finished"] == 30 * 86400
assert action(3)["closed"]
with pilot.connection() as db:
    pilot.now = lambda: end["due"]
    assert pilot.purge_due(db)
    assert db.execute("SELECT count(*) FROM member").fetchone()[0] == 0
print(
    "OK · ephemeral gunicorn, assets, 8 cookies, consent, inbox, trio, mirror, photo, project, follow-up, leave, purge"
)
