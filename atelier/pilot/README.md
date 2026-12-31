# Mesh · Geschlossener Pilot

[KI-Gespräch und Teamzugänge](TEAMS.md) · [Erster Kreis und Umstellung](ERSTER-KREIS.md) · [Einladung, Versuchsplan und Auswertung](PILOT.md)

Der Pilot ist ein separater Laufmodus mit denselben Gestaltungsbausteinen und Formulierungshilfen wie die lokale App. Er benutzt eine eigene Datenbank. Die Demo auf Port 43870 kann weiterlaufen. Die Unterordner pilot und static müssen nebeneinander liegen. Die bisherige App, Demoerzählungen, Kontakte und Profile werden nicht importiert.

## Generalprobe am Mac

Am einfachsten über [Mesh lokal starten.command](Mesh%20lokal%20starten.command) oder nach der [Anleitung für einen neuen Mac](../../WEITERBAUEN.md). Für den manuellen Start im Verzeichnis `atelier/pilot` Python ab 3.9, Flask 3.1 und Node.js ab 20 verwenden. Für den Build werden auch der Ordner `erlebnis` und die Datei `werkstatt/dialog.py` aus dem Repository benötigt.

```sh
npm ci --ignore-scripts
npm run build
python3 -m venv .venv
.venv/bin/python -m pip install 'Flask==3.1.3'
.venv/bin/python local_trial.py --open
```

Der lokale Dienst bindet nur an 127.0.0.1 auf Port 43890. Jeder Start erstellt drei persönliche Einmalzugänge und einen getrennten Teamzugang in einer lokalen HTML-Datei. Eine Person und ein Team können denselben Browser verwenden. Für die weiteren Personen sind getrennte Browserprofile erforderlich. Nur erfundene Daten verwenden und alle Links lokal behalten. Das Terminal zeigt den Pfad zur Datei. Ctrl+C beendet die Probe und entfernt das temporäre Verzeichnis mit Testdaten und Links.

## Aktueller Pilot auf mesh.labpulse.de

Für [Mesh](https://mesh.labpulse.de/) gelten die [Betriebshinweise zum gemeinsamen Host](SHARED-HOST.md). Der Testkreis läuft hinter dem vorhandenen Webserver. Die App verwendet compose.shared.yaml. Das getrennte lokale Modell hat ein eigenes Compose-Projekt in compose.qwen.yaml. Die spätere Anleitung für einen eigenen, bislang unbelegten Server ist eine Alternative.

[Impressum](https://mesh.labpulse.de/impressum) und [Datenschutz](https://mesh.labpulse.de/datenschutz) sind vor und nach dem Beitritt erreichbar. Die veröffentlichten Angaben stehen in impressum.html und datenschutz.html. Die Kontaktangaben im neuen Einstieg, in den Einstellungen und auf den beiden HTML-Seiten sind auf den Betreiber dieses Kreises abgestimmt. PILOT_CONTACT bleibt für den Dienst erforderlich. Änderungen an der Konfiguration aktualisieren die Texte nicht automatisch.

## Checkliste vor der ersten echten Einladung

1. Einen freigegebenen Server mit persistentem Speicher, eigener Subdomain, DNS und freien Ports 80 und 443 bereitstellen. Die beigelegte Compose-Datei nimmt einen eigenen Host an. Auf einem Server mit vorhandenem Proxy zuerst dessen Routing prüfen. Keine bestehende Website überschreiben.
2. Verantwortung, Kontakt für Moderation und Löschung, Testanfang und spätesten Löschtermin einschließlich Backups festlegen. Vor dem Start Datenschutzhinweise, Einwilligung, Datenstandort, Zugriff auf Server und Sicherungen prüfen. Kontakt, Frist und Oberfläche einschließlich PILOT_CONTACT abgleichen. Die Anzeige ist auch vor Anmeldung sichtbar. Eine rechtliche Prüfung steht aus.
3. Das System mit einer separaten Testinstanz und zwei fremden Geräten über Mobilfunk prüfen. Einladung nur einmal einlösbar, privater Beitrag in drittem Zugang unsichtbar, zwei Zusagen, Rückblick, Melden, Sperren und Löschen ausprobieren. Leere Datenbank für den Feldversuch nutzen. Zugangskontrolle, Anfragelimits vor der App, Wartung und Wiederherstellung vor dem externen Start testen. Das Paket ist keine Freigabe für öffentlichen Dauerbetrieb.

## Alternative auf einem eigenen Testserver

Das vorbereitete Laufzeitpaket einschließlich pilot/dist und static entpacken. Aus einer Arbeitskopie zuvor in atelier/pilot den Web-Build erstellen. Im Ordner atelier/pilot eine private .env mit zwei Zeilen anlegen. Die Beispielwerte vollständig ersetzen.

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

**Für den bestehenden Kreis keine neuen Links erzeugen.** Nur auf einer frischen Instanz nach Freigabe jede Welle separat erzeugen. Das Beispiel speichert nur die erste Welle in einer zugriffsbeschränkten Datei außerhalb des Projekts. Jede Zeile enthält eine Platznummer und genau einen persönlichen Link. Nummer und Empfänger außerhalb von Mesh getrennt dokumentieren. Keine Linkliste versenden, hochladen oder in ein Repository legen.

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

Die vollständige Anleitung steht in [Erster Kreis](ERSTER-KREIS.md). Für Browsertests keine PILOT-Umgebungsvariablen setzen. Der Test legt selbst eine isolierte Datenbank an, startet einen lokalen Server und prüft acht synthetische Plätze in getrennten Browserprofilen.

Technische Referenzen sind die [Flask-Hinweise zum Betrieb mit Gunicorn](https://flask.palletsprojects.com/en/stable/deploying/gunicorn/), die [Flask-Sicherheitshinweise](https://flask.palletsprojects.com/en/stable/web-security/) und die [Caddy-Dokumentation zu HTTPS](https://caddyserver.com/docs/automatic-https).
