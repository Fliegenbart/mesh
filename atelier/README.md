# Mesh · Heute

**Auf dem Mac „Mesh starten.command“ doppelklicken.** Die Datei startet Python 3 und öffnet die App im Standardbrowser. Das Terminal offen lassen. Zum Beenden im Terminal Ctrl+C drücken. Falls macOS das Öffnen einer kopierten Datei blockiert, im Ordner atelier mit `python3 server.py --open` starten. Ohne laufenden Dienst funktionieren die HTML-Dateien in static nicht eigenständig. Keine Node-Installation für die App nötig.

Für eine frische Vorführung [die lokale Startseite](http://127.0.0.1:43870/) in einem neuen privaten Browserfenster öffnen. Für dauerhafte Einträge immer dasselbe normale Browserprofil verwenden. Der Browser hält den persönlichen Zugang. Bei gelöschten Browserdaten oder geschlossener privater Sitzung ist dieser weg. Den Mac nur an Vertraute weiterreichen. Andere Tabs und die Rückkehr zur Eigentümeransicht werden nicht gesperrt.

## Vom ersten Gedanken zum nächsten Morgen

1. Auf [Neue Frage](http://127.0.0.1:43870/#fragen) „Beispiel einsetzen“, „Frage formen“ und „Meinen Stream ansehen“ wählen. „Heute“ ist beim nächsten Start im selben Browser die Startseite. Für einen anderen Start mit einer eigenen Frage zu einer Prognose, einem Raum oder Musik ausprobieren.
2. Unter „Mitdenken“ einen Gedanken aufschreiben oder „Ich kenne jemanden“ und Mira wählen. „Morgen erleben“ zeigt, was daraus werden könnte. Zurück zu heute lässt den Kalender und die echten Freigaben unverändert. Auch ohne Vorschau erscheinen Fortsetzungen ab dem nächsten lokalen Kalendertag.
3. „Verbindungen“ sammelt die eigenen Fragen und Geschichten. „Möglichkeiten“ zeigt passende Beispielprojekte. Unter „Ich“ eine Situation prüfen und selbst formulieren, was in den privaten Profilentwurf soll.

Die acht Geschichten, Menschen, Fortsetzungen und Projekte im Beispielkreis sind erfunden. Es wird niemand kontaktiert. Lokale Regeln nutzen Themen und Beteiligung zur Auswahl. Beiträge im Beispielkreis, auch in der Vorschau, bleiben im Browser gespeichert. Unter „So entsteht dein Stream“ lässt sich der Beispielkreis zurücksetzen. Bereits selbst ins Profil übernommene Texte bleiben erhalten.

### Einen echten Beitrag ausprobieren

Im Entwurf „Einladung erstellen“ und anschließend „Im Kreis teilen“ wählen. In einem zweiten Browserprofil auf demselben Mac „Heute“ öffnen. Erst nach Freigabe sehen andere lokale Nutzer die Frage mit dem gewählten Namen und einem Gastlink. Antworten kommen über die Gastansicht zurück. Im ersten Browser die Startseite neu öffnen oder „Neuigkeiten laden“ wählen. „Im Kreis sichtbar“ hebt die Freigabe nach Bestätigung auf. Verteilte Gastlinks bleiben bis zum Schließen oder Ablauf der Einladung nutzbar.

## Fremdbild in einer Minute

1. „Wie siehst du mich?“ wählen und „Gerät weitergeben“ drücken. Die sichtbare Frage kann vorher geändert werden.
2. Eine andere Person beschreibt eine Situation. Sie prüft ihre Antwort, gibt sie frei und reicht das Gerät zurück. „Zurück zur eigenen Frage“ zeigt das Ergebnis.
3. Eine Aussage unter „Für mein Profil prüfen“ in eigene Worte übersetzen. Profil speichern oder als Karte bzw. Text mitnehmen. Wer eine zweite Person fragen möchte, öffnet die bestehende Gastansicht in einem neuen Tab. Bei gemeinsamen Wörtern lassen sich beide Stellen nebeneinander lesen.

Alternativ einen Gedanken im Hauptfeld beginnen. Kein Satz aus der privaten Notiz gelangt automatisch in den Gasttext. Eine eigene Frage lässt sich bewusst übernehmen. „Einladung erstellen“ öffnet die eigene Ansicht mit einem Gastlink. Ein Gast kann über „Ich kenne jemanden“ eine zweite Einladung mit einem vorgegebenen Anlass erzeugen. Das Gegenüber sollte sie in einem eigenen Browser öffnen. Erst beide Zusagen geben Kontaktdaten frei. Die fragende Person kann unter „Was daraus wurde“ einen Rückblick hinterlassen. Gäste bewahren dafür die Seite nach dem Antworten als Lesezeichen auf.

## Technik

- Python 3.9 oder neuer mit SQLite, Testsystem macOS. Lokale Datenbank unter `~/Library/Application Support/Mesh Atelier/mesh.sqlite`. Kein Serverbetrieb im Internet. Mit `--db PFAD` eine separate Testdatenbank wählen.
- Der Eigentümerdienst bindet ausschließlich an 127.0.0.1. Port 43870 für die eigene Ansicht, 43871 für Gäste. Beide stammen aus demselben Prozess mit strikt unterschiedenen Aktionen. Schlüssel im URL-Fragment, keine externen Ressourcen, keine HTTP-Zugriffsprotokolle. Lokale JSON-Anfragen prüfen Host und Origin. Token sind Zugangsdaten. Keine Links, Datenbanken oder Browserzustände einchecken.
- Nur wer den alternativen Starter „Mesh im WLAN.command“ selbst öffnet, bietet Gästen auf der privaten Netzadresse Port 43881 an. Eigentümeransicht im separaten Browserursprung auf 43880. Nur vertrauenswürdiges Netz und Testdaten verwenden, da HTTP unverschlüsselt ist. Nicht öffentlich weiterleiten. Optional erzeugt ein lokal vorhandenes Python-Paket qrcode mit Pillow einen QR-Code. Ein kopierbarer Link genügt. Die Netzadresse kann sich ändern. Die getrennten Portpaare haben getrennte Browserzugänge. Für ein bestimmtes Interface manuell `python3 server.py --port 43880 --lan PRIVATE_IPV4 --open`.
- SQLite-Transaktionen, wiederverwendbare Anfrageschlüssel für Frage und Antwort, getrennte Belege und Referenzen. Versionsabgleich bei Profil und veränderlichen Fragen. Maximal 100 Rückmeldungen je Frage, sieben Tage für neue Antworten. „Ablage“ stoppt den Link. Wiederherstellen behält ihn geschlossen. Dauerhaftes Löschen ist erst aus der Ablage möglich. Gasttexte sind keine öffentliche Arbeitsprobe.
- static/common.js kümmert sich um Bedienung und Datenaustausch, app.js um die eigene Ansicht, guest.js um Gäste, language.js um Formulierungshilfen und Wortvergleich, card.js um den lokalen Bildexport. Keine KI-Aufrufe und kein Trainingsdatensatz. Die frühere ChatGPT-App und die vier bisherigen Prototypen bleiben in getrennten Verzeichnissen erhalten. Die statischen Ressourcen werden beim Dienststart eingelesen. Nach Änderungen neu starten.

## Reproduktion

Die Tests immer mit einer eigenen Datenbank ausführen. Die direkten Python-Tests starten selbst einen Server auf 43930/43931. Für den Vergleich zusätzlich aus dem Verzeichnis atelier in einem zweiten Terminal `python3 -m http.server 43719 --bind 127.0.0.1 --directory ../prototypes` starten. Das App-Testsystem in einem dritten Terminal mit `python3 server.py --port 43850 --db /tmp/mesh-isolated-test.sqlite` starten.

```sh
python3 qa/integration.py
npm install --prefix qa --no-save --package-lock=false playwright axe-core
./qa/node_modules/.bin/playwright install chromium webkit
export MESH_URL=http://127.0.0.1:43850/
node qa/journey.cjs chromium:320 chromium:360 chromium:390 chromium:820 chromium:1366 webkit:390 webkit:1280
AXE=1 node qa/journey.cjs chromium:390
node qa/stream.cjs chromium:320 chromium:390 chromium:1366 webkit:390
node qa/resilience.cjs
node qa/edges.cjs
node qa/repeat.cjs
node qa/bench.cjs http://127.0.0.1:43719/Mesh-Anfang.html "$MESH_URL"
node qa/film.cjs
```

Alternativ MESH_CHROMIUM und MESH_WEBKIT auf vorhandene Browser setzen. Im Test wurde die lokal verfügbare Playwright-Installation mit expliziten Browserpfaden genutzt. Protokolle und Screenshots nach evidence/ oder MESH_EVIDENCE schreiben. Generierte Gastlinks aus neuen Tests nicht verteilen.

## Weiterarbeiten

[Recherche und Geschäftsmodell](docs/RESEARCH.md) · [Experimente](docs/EXPERIMENTS.md) · [Gestaltung](docs/DESIGN_SYSTEM.md) · [Produktrat](docs/QUALITY_SCORECARD.md) · [Messungen und Grenzen](docs/TEST_RESULTS.md) · [Rohwerte](docs/Lauf.txt)

Die nächste Produktfrage ist, ob ein Gast nach einer echten Hilfe später aus eigenem Antrieb zum Rückblick zurückkehrt. Dafür braucht es einen Versuch mit Menschen und geschütztem Mehrgerätebetrieb. Eine lokale Vorführung kann diese Frage nicht beantworten.

[Geschlossener Pilot mit echten Teilnehmenden](pilot/README.md) · [Versuchsplan und Einladung](pilot/PILOT.md)
