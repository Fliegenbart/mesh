"""Run the browser checks against an isolated, temporary pilot on loopback only."""

import os, sys, json, pathlib, tempfile, subprocess, threading, logging
from werkzeug.serving import make_server

base = pathlib.Path(__file__).resolve().parents[1]
os.chdir(base)
sys.path.insert(0, str(base))
if os.getenv("PILOT_ORIGIN") or os.getenv("PILOT_DB"):
    raise SystemExit("Never run with a configured pilot.")
with tempfile.TemporaryDirectory(prefix="mesh-local-qa-") as tmp:
    os.environ["PILOT_DB"] = str(pathlib.Path(tmp) / "pilot-test.sqlite")
    import pilot

    assert pilot.LOCAL and pilot.ORIGIN == "http://127.0.0.1:43890"
    pilot.init()
    with pilot.connection() as db:
        links = [link for _, link in pilot.issue(db, 8, "Test")]
    suite = "qa/kreis.cjs"
    if "work" in sys.argv[1:]:
        import teamwork, conversation

        suite = "qa/work.cjs"
        if "fixture" in sys.argv[1:]:
            assert not conversation.SOCKET
            conversation.SOCKET = "fixture"

            def fixture(body, _deadline):
                raw = "1" if json.loads(body)["max_tokens"] < 20 else ""
                return {
                    "choices": [{"finish_reason": "stop", "message": {"content": raw}}]
                }

            conversation.transport = fixture
        assert (
            conversation.SOCKET
        ), "Provide an isolated model socket or select fixture."
        with pilot.connection() as db:
            team = teamwork.invite(db, pilot.ORIGIN, pilot.now())[1]
        links = dict(team=team, member=links[0], other=links[1])
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    srv = make_server("127.0.0.1", 43890, pilot.app, threaded=True)
    thread = threading.Thread(target=srv.serve_forever, daemon=True)
    thread.start()
    try:
        job = subprocess.run(
            ["node", suite, *sys.argv[1:]], input=json.dumps(links), text=True
        )
    finally:
        srv.shutdown()
        thread.join()
        srv.server_close()
    sys.exit(job.returncode)
