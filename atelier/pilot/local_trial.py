"""Offer three members and one independent team on loopback, with disposable data."""

import logging
import os
from pathlib import Path
from string import Template
import sys
import tempfile
import webbrowser

from werkzeug.serving import make_server

if any(os.getenv(k) for k in ("PILOT_ORIGIN", "PILOT_DB", "PILOT_QWEN_SOCKET")):
    raise SystemExit("Nur ohne externe Konfiguration starten.")

import pilot
import teamwork


def prepare(directory):
    pilot.DB = directory / "probe.sqlite"
    pilot.init()
    with pilot.connection() as db:
        links = pilot.issue(db, 3, "Test")
    with pilot.connection() as db:
        _, team = teamwork.invite(db, pilot.ORIGIN, pilot.now())
    # All four URLs are generated here from the fixed loopback origin and URL-safe tokens.
    layout = Path(__file__).with_name("local_trial.html").read_text(encoding="utf-8")
    page = directory / "Mesh-Probe.html"
    page.write_text(
        Template(layout).substitute(
            team=team, origin=pilot.ORIGIN, **{f"member{n}": link for n, link in links}
        ),
        encoding="utf-8",
    )
    return page


if __name__ == "__main__":
    if not pilot.LOCAL or pilot.conversation.SOCKET:
        raise SystemExit("Die Probe ist nur lokal und ohne KI-Verbindung möglich.")
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    with make_server("127.0.0.1", 43890, pilot.app, threaded=True) as server:
        with tempfile.TemporaryDirectory(prefix="Mesh-Probe-") as folder:
            page = prepare(Path(folder))
            print("Probe beenden und Testdaten löschen mit Ctrl+C.", flush=True)
            print(page, flush=True)
            if "--open" in sys.argv:
                webbrowser.open(page.as_uri())
            server.serve_forever()
