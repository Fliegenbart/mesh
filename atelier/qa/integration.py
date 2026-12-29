"""Only serves loopback test ports and isolated data."""

import concurrent.futures, contextlib, json, sys, tempfile, time, urllib.request, urllib.error, subprocess, sqlite3
from pathlib import Path
from secrets import token_hex
from statistics import median

root = Path(__file__).resolve().parents[1]


def token():
    return token_hex(24)


port = 43930
owner = token()


def post(action, guest=False, expected=200, **body):
    url = "http://127.0.0.1:" + str(port + int(guest))
    body["action"] = action
    if not guest:
        body.setdefault("owner", owner)
    req = urllib.request.Request(
        url + "/api",
        data=json.dumps(body).encode(),
        headers={"Origin": url, "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=4) as res:
            assert res.status == expected, (res.status, expected)
            return json.load(res)
    except urllib.error.HTTPError as ex:
        assert ex.code == expected, (action, ex.code, ex.read())
        return {}


def start():
    global p
    p = subprocess.Popen(
        [sys.executable, str(root / "server.py"), "--port", str(port), "--db", str(db)],
        stdout=subprocess.PIPE,
        text=True,
    )
    assert "Mesh" in p.stdout.readline()


def stop():
    p.terminate()
    p.wait(timeout=5)


def test():
    tid = token()
    args = dict(id=tid, question="Was hilft?", kind="help")
    post("create", **args)
    assert post("create", **args)["rev"] == 1
    post("detail", owner=token(), id=tid, expected=404)
    post("list", True, expected=404)
    post("create", id=token(), question=" ", kind="help", expected=400)
    post("create", id=token(), question="L" * 601, kind="intro", expected=400)
    post("reply", True, id=tid, noteId=token(), topic="Private Angaben", expected=400)
    print("OK input, access, duplicate create")
    d = dict(
        id=tid,
        noteId=token(),
        note="Du hast zwei Entwürfe getestet.",
        topic="Fachlich mitdenken",
    )
    with concurrent.futures.ThreadPoolExecutor(5) as pool:
        assert all(
            r["saved"] for r in pool.map(lambda _: post("reply", True, **d), range(15))
        )
    t = post("detail", id=tid)
    assert len(t["notes"]) == 1 and d["noteId"] not in json.dumps(t)
    post("reply", True, expected=409, **dict(d, note="geändert"))
    print("OK 15 parallel replies → one record, mismatch rejected")
    stop()
    start()
    assert post("detail", id=tid) == t
    print("OK restart, independent database read")
    ticket = post("receipt", True, id=tid, noteId=d["noteId"])["ticket"]
    b = dict(ticket=ticket, receiver=token())
    post("join", True, **b)
    post("join", True, ticket=ticket, receiver=token(), expected=410)
    post("decide", True, yes=True, contact="Beta", **b)
    a = dict(id=tid, noteId=t["notes"][0]["id"])
    assert "Beta" not in json.dumps(post("detail", id=tid))
    assert post("decide", yes=True, contact="Alpha", **a)["other"] == "Beta"
    assert post("status", True, **b)["bridge"]["other"] == "Alpha"
    receipt = post("receipt", True, id=tid, noteId=d["noteId"])
    assert not receipt["ticket"] and "Beta" not in json.dumps(receipt)
    post("decide", yes=False, expected=409, **a)
    print("OK two-sided consent, no contact before mutual opt-in; receipt separate")
    d["noteId"] = token()
    post("reply", True, **d)
    ticket = post("receipt", True, id=tid, noteId=d["noteId"])["ticket"]
    b = dict(ticket=ticket, receiver=token())
    post("join", True, **b)
    a["noteId"] = post("detail", id=tid)["notes"][0]["id"]
    post("decide", yes=True, contact="Alpha", **a)
    assert post("decide", True, yes=False, **b)["status"] == "closed"
    assert "Alpha" not in json.dumps(post("status", True, **b))
    post("archive", id=tid, rev=1, expected=409)
    rev = post("detail", id=tid)["rev"]
    post("archive", id=tid, rev=rev)
    post("read", True, id=tid, expected=410)
    post("restore", id=tid, rev=rev + 1)
    post("read", True, id=tid, expected=410)
    post("archive", id=tid, rev=rev + 2)
    post("purge", id=tid, rev=rev + 3)
    post("detail", id=tid, expected=404)
    print("OK decline, conflict, archive, undo without reopening, permanent deletion")
    post("profile", rev=0, bio="A")
    post("profile", rev=0, bio="B", expected=409)
    with contextlib.closing(sqlite3.connect(db)) as c:
        assert c.execute("SELECT count(*) FROM notes").fetchone()[0] == 0
        assert c.execute("SELECT bio FROM profiles").fetchone()[0] == "A"
    times = []
    for i in range(100):
        a = time.perf_counter()
        post("create", id=token(), kind="help", question="Wie weiter? " + str(i))
        times.append(round((time.perf_counter() - a) * 1000, 2))
    assert len(post("list")["threads"]) == 100
    print("100 create HTTP median/p95 ms", median(times), sorted(times)[94])
    tid = token()
    post("create", id=tid, kind="help", question="Wie weiter?")
    with contextlib.closing(sqlite3.connect(db)) as c:
        c.execute("UPDATE threads SET created=0 WHERE id=?", (tid,))
        c.executemany(
            "INSERT INTO threads(id,owner,kind,question,created,updated) VALUES(?,?,?,?,?,?)",
            [(token(), owner, "help", "Längerer Text." * 30, 1, 1) for _ in range(899)],
        )
        c.commit()
    post("read", True, id=tid, expected=410)
    a = time.perf_counter()
    data = post("list")
    assert len(data["threads"]) == 1000
    print(
        "1000 thread list ms", round((time.perf_counter() - a) * 1000, 2), "expiry OK"
    )


with tempfile.TemporaryDirectory() as tmp:
    db = Path(tmp) / "test.sqlite"
    start()
    try:
        test()
    finally:
        stop()
