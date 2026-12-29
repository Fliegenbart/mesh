# Mesh · Geschlossener Pilot

[Einladung, Versuchsplan und Auswertung](PILOT.md)

Der Pilot ist ein separater Laufmodus mit denselben Gestaltungsbausteinen und Formulierungshilfen wie die lokale App. Er benutzt eine eigene Datenbank. Die Demo auf Port 43870 kann weiterlaufen. Die Unterordner pilot und static müssen nebeneinander liegen. Die bisherige App, Demoerzählungen, Kontakte und Profile werden nicht importiert.

## Generalprobe am Mac

Im Verzeichnis atelier/pilot mit Python 3.9 oder neuer und Flask 3.1 ausführen. In einer frischen Umgebung zuerst eine virtuelle Umgebung einrichten und Flask installieren.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install 'Flask>=3.1,<4'
.venv/bin/python local_trial.py --open
```

Der lokale Dienst bindet nur an 127.0.0.1 auf Port 43890. Je Start gibt es drei persönliche Einmalzugänge in einer lokalen HTML-Datei. Öffne sie in drei getrennten Browserprofilen. Normale Tabs teilen die Anmeldung. Nur erfundene Testdaten verwenden. Das Terminal zeigt den Pfad zur Datei. Nach dem Beenden bleiben Testdaten und die Datei im temporären Ordner, bis sie entfernt werden. Diese Probelinks gehören nicht in die externe Einladung.

## Aktueller Pilot auf mesh.labpulse.de

Für [Mesh](https://mesh.labpulse.de/) gelten die [Betriebshinweise zum gemeinsamen Host](SHARED-HOST.md). Der Testkreis läuft hinter dem vorhandenen Webserver. Für diesen Host ausschließlich compose.shared.yaml verwenden. Die spätere Anleitung für einen eigenen, bislang unbelegten Server ist eine Alternative.

[Impressum](https://mesh.labpulse.de/impressum) und [Datenschutz](https://mesh.labpulse.de/datenschutz) sind vor und nach dem Beitritt erreichbar. Die veröffentlichten Angaben stehen in impressum.html und datenschutz.html. Der kurze Kontakttext der Oberfläche kommt aus PILOT_CONTACT. Eine Änderung der Umgebungsvariable allein aktualisiert die beiden HTML-Seiten nicht.

## Checkliste vor der ersten echten Einladung

1. Einen freigegebenen Server mit persistentem Speicher, eigener Subdomain, DNS und freien Ports 80 und 443 bereitstellen. Die beigelegte Compose-Datei nimmt einen eigenen Host an. Auf einem Server mit vorhandenem Proxy zuerst dessen Routing prüfen. Keine bestehende Website überschreiben.
2. Verantwortung, Kontakt für Moderation und Löschung, Testanfang und spätesten Löschtermin einschließlich Backups festlegen. Vor dem Start Datenschutzhinweise, Einwilligung, Datenstandort, Zugriff auf Server und Sicherungen prüfen. Den Kontakt und die Frist direkt in PILOT_CONTACT hinterlegen. Die Anzeige ist auch vor Anmeldung sichtbar. Eine rechtliche Prüfung steht aus.
3. Das System mit einer separaten Testinstanz und zwei fremden Geräten über Mobilfunk prüfen. Einladung nur einmal einlösbar, privater Beitrag in drittem Zugang unsichtbar, zwei Zusagen, Rückblick, Melden, Sperren und Löschen ausprobieren. Leere Datenbank für den Feldversuch nutzen. Zugangskontrolle, Anfragelimits vor der App, Wartung und Wiederherstellung vor dem externen Start testen. Das Paket ist keine Freigabe für öffentlichen Dauerbetrieb.

## Alternative auf einem eigenen Testserver

Das Paket mit atelier/pilot und atelier/static entpacken. Im Ordner atelier/pilot eine private .env mit zwei Zeilen anlegen. Die Beispielwerte vollständig ersetzen.

```text
PILOT_DOMAIN=kreis.example.invalid
PILOT_CONTACT="Verantwortlich · Kontaktadresse · Testzeitraum · Löschdatum · Datenschutzhinweise"
```

```sh
docker compose config --quiet
docker compose up -d --build
docker compose ps
docker compose exec -T app python pilot.py report
```

Caddy leitet HTTPS an die intern laufende App. Nur der Proxy hat Host-Ports. Nach dem Deployment das Zertifikat und den Zugriff von einem anderen Gerät prüfen. Kein Versanddienst. Keine externen Analysewerkzeuge.

Nach der Freigabe jede Welle separat erzeugen. Das Beispiel speichert nur die erste Welle in einer zugriffsbeschränkten Datei außerhalb des Projekts. Jede Zeile enthält eine Platznummer und genau einen persönlichen Link. Nummer und Empfänger außerhalb von Mesh getrennt dokumentieren. Keine Linkliste versenden, hochladen oder in ein Repository legen.

```sh
umask 077
docker compose exec -T app python pilot.py invite 8 --wave A > "$HOME/mesh-welle-a.txt"
```

Für die zweite Welle 12 und B, für die dritte 30 und C mit jeweils eigenem Dateinamen verwenden. Ein erneuter Aufruf legt neue Plätze an. Ein Link läuft nach sieben Tagen ab und wird erst beim bewussten Beitritt verbraucht. Wer ihn zuerst einlöst, erhält den Platz. Eine Identitätsprüfung per E-Mail gibt es nicht. Der Zugang hängt 28 Tage am Browser. Die Startseite als Lesezeichen speichern. Verlorene Zugänge nur nach persönlicher Prüfung mit replace neu vergeben. Die Nummer ist die Platznummer aus der ursprünglichen Liste. Das beendet sofort den bisherigen Zugang. Ein Ersatzlink übernimmt auch die bisherigen privaten Beiträge dieses Platzes. Nie für eine andere Person wiederverwenden.

## Betrieb und Auswertung

|Befehl nach docker compose exec -T app python pilot.py|Wirkung|
|---|---|
|report|Aggregierte Zähler mit Beobachtungsbasis abrufen. Keine Texte, Kontakte oder Namen. Die Anzahl erzeugter Plätze ist nicht die Zahl versendeter Einladungen.|
|flags|Nummern gemeldeter Fragen, Platznummer des Autors und Anzahl der Meldungen anzeigen. Mehrmals täglich kontrollieren.|
|block 7|Beispiel für die Sperre von Platz 7. Beiträge verschwinden aus dem Kreis. Daten bleiben auf dem Server.|
|remove 12|Beispiel für das endgültige Löschen der gemeldeten Frage 12 mit Antworten und Vorstellungen. Vorher mit der meldenden Person klären.|
|replace 7|Einmaligen Ersatzlink ausschließlich für den verifizierten bisherigen Nutzer von Platz 7 erzeugen.|

Das SQLite-Volume app_data enthält Texte und Kontaktwege im Klartext. Es ist nur für die Betreiber vorgesehen. Keine Datenbank an Auswertungsdienste übertragen. Gelöschte Inhalte können in Sicherungen fortbestehen. Nach dem Test den vereinbarten Löschprozess für Datenbank, Sicherungen und Einladungslisten dokumentieren und ausführen. Ein Stoppen der Container löscht keine Volumes. Die automatische Löschfrist für die aktive Datenbank beträgt 30 Tage ab ausdrücklichem Pilotabschluss. Siehe SHARED-HOST.md. Keine Push-Nachrichten und kein Mehrgeräte-Login. Eine ausgeblendete Meldung verschwindet nur aus der Ansicht der meldenden Person. Bei akuten Fällen die betroffene Person schützen und unmittelbar moderieren.

## Reproduzieren

```sh
python3 test_pilot.py
```

Verwendet temporäre Datenbanken mit 50 Testzugängen und simulierter Zeit. Für den Browsertest eine separate Datenbank mit Dateiname pilot-test.sqlite angeben. Server und Test in verschiedenen Terminals mit demselben absoluten PILOT_DB ausführen. Der Test braucht Playwright mit Chromium und WebKit, verbraucht pro Lauf drei Testplätze und schreibt Testbilder nach PILOT_OUT oder /tmp. Vorher die Generalprobe auf Port 43890 beenden.

```sh
export PILOT_DB=/tmp/mesh-pilot-test.sqlite
python3 pilot.py serve
# Im zweiten Terminal
export PILOT_DB=/tmp/mesh-pilot-test.sqlite
node check.cjs chromium
node check.cjs webkit
```

Lokal geprüft wurden die API mit simulierten Beitritten, drei getrennte Browserkontexte je Browser-Engine, der Bau und Start des Gunicorn-Containers ohne veröffentlichte Ports und die Caddy-Konfigurationsprüfung. Die separate Bereitstellung unter mesh.labpulse.de wurde extern mit Chromium und WebKit über HTTPS geprüft. Ein Feldversuch mit echten Teilnehmenden steht aus.

Technische Referenzen sind die [Flask-Hinweise zum Betrieb mit Gunicorn](https://flask.palletsprojects.com/en/stable/deploying/gunicorn/), die [Flask-Sicherheitshinweise](https://flask.palletsprojects.com/en/stable/web-security/) und die [Caddy-Dokumentation zu HTTPS](https://caddyserver.com/docs/automatic-https).
