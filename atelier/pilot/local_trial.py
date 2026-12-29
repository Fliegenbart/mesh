"""Start a separate, local three-person rehearsal. The links never leave this Mac."""

from pathlib import Path
import tempfile, os, sys, webbrowser
import pilot

if not pilot.LOCAL or os.getenv("PILOT_DB"):
    raise SystemExit("Nur ohne externe Konfiguration starten.")
directory = Path(tempfile.mkdtemp(prefix="Mesh-Probe-"))
pilot.DB = directory / "probe.sqlite"
pilot.init()
with pilot.connection() as db:
    links = pilot.issue(db, 3, "Test")
local_page = directory / "Mesh-Probe.html"
cards = "".join(
    '<a href="'
    + link
    + '" rel="noreferrer">Platz '
    + str(n)
    + " · "
    + ["Frage stellen", "Mitdenken", "Vorgestellt werden"][n - 1]
    + " →</a>"
    for n, link in links
)
local_page.write_text(
    """<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mesh · Generalprobe</title>
<style>body{background:#fff9ef;color:#103b2a;font:17px/1.53 -apple-system,sans-serif;margin:8vh auto;padding:0 6vw;max-width:620px}h1,b{font:bold 2.8rem/1.06 Georgia;letter-spacing:-.04em}b{font-size:2rem}a{display:block;color:#fff;text-decoration:none;background:#0f5237;padding:.9em 1.3em;border-radius:32px;margin:.7em 0}a:hover{background:#103b2a}small{color:#4d6257}hr{border:0;border-top:1px solid #bdc6b8;margin:24px 0}</style>
<b>mesh</b><hr><small>Lokale Generalprobe · Drei Einmalzugänge</small><h1>Eine Frage. Drei Menschen.</h1>
<p>Öffne Platz 1 hier. Kopiere den zweiten Link in einen anderen Browser und den dritten in ein privates Fenster. Drei normale Tabs teilen denselben Zugang.</p>"""
    + cards
    + """
<p>Teile eine echte Frage mit Platz 1. Antworte mit Platz 2 und schlage Platz 3 vor. Öffne bei 1 und 3 jeweils „Verbindungen“ und entscheide getrennt. Schreibe mit Platz 1 einen Rückblick. Bei Platz 2 erscheint er nach „Neu laden“ unter „Heute“.</p>
<hr><small>Nur auf diesem Mac. Bitte keine sensiblen Daten eingeben. Die Links laufen nach sieben Tagen ab und lassen sich je einmal einlösen. Für weitere Besuche im selben Browser <a href="http://127.0.0.1:43890/">Kreis wieder öffnen</a>Diese Links eignen sich nicht für den Versand.</small></html>""",
    encoding="utf-8",
)
print(local_page, flush=True)
if "--open" in sys.argv:
    webbrowser.open(local_page.as_uri())
pilot.app.run(host="127.0.0.1", port=43890, debug=False)
