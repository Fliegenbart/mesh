# Mesh im ersten Kreis mit KI und Teams

## So erlebt ihr beide Seiten

Mitglieder öffnen nach der Anmeldung [Mit Mesh sprechen](https://mesh.labpulse.de/#reden). Der Klick auf „Einwilligen und KI fragen“ übermittelt den bisherigen Text für genau diese Aktion. „Ohne KI“ wählt Fragen auf dem eigenen Gerät. Das Gespräch verschwindet beim Neuladen. Für eine Veröffentlichung öffnet Mesh einen eigenen Entwurf mit einer allgemeinen Frage. Eine Vorschau geht dem Teilen voraus.

Unter [Möglichkeiten](https://mesh.labpulse.de/#chancen) sind [Fragen von Teams](https://mesh.labpulse.de/#teams) für Mitglieder zugänglich. Ein gewähltes Thema bringt eine passende Frage in den Stream, sobald ein Team eine solche Frage veröffentlicht. Die Wahl bleibt im Browser. Sie wird nie als Eignung oder Interesse an ein Unternehmen gemeldet. Antworten und Einladungen tauchen unter „Gespräche“ auf.

Einladungen für [Unternehmen](https://mesh.labpulse.de/team) sind eigene Einmalzugänge für einzelne Ansprechpersonen. Sie belegen keinen Platz im Kreis. Die Anmeldungen im Kreis und im Team haben getrennte Cookies und können nebeneinander bestehen. Wer beide Rollen im selben Browser aktiviert, kann beide öffnen. Verwende deshalb einen eigenen Browser auf einem persönlichen Gerät. Öffne niemals den Einmallink einer anderen Person zur Probe.

1. Das Team beschreibt eine erlebte Situation, seine Entscheidung, die heute noch offene Frage und drei Kriterien. Es kann einen Austausch ohne Stellenangebot wählen. Für eine Stelle werden Rolle, Ort und Umfang, Gehalt und Entscheidungsraum in den ersten 90 Tagen benötigt. Die veröffentlichte Frage lässt sich nur zurückziehen, nicht im Nachhinein umschreiben.
2. Jemand kann zuerst privat überlegen. Erst nach Vorschau und Freigabe sieht das Team eine Antwort ohne den Kontonamen. Ein Text kann Details enthalten, die eine Person dennoch erkennen lassen.
3. Das Team markiert eine Passage, ordnet sie einem der drei Punkte zu und stellt eine Rückfrage. Das Mitglied kann ablehnen oder nach Prüfung dieser konkreten Einladung ein eigenes Kürzel für das Gespräch wählen. Im Kreis sind diese Nachrichten unsichtbar.
4. Eine zweite Runde verändert eine Bedingung. Das Team legt seine Antwort zuerst fest. Die Person kann die Antwort nur lesen oder ihren eigenen Vorschlag teilen und dann vergleichen. Beim bloßen Lesen gibt es keine Benachrichtigung.
5. Als Gegenleistung kann das Team eine Beobachtung und eine offene Frage zurückgeben. Die Person kann beide ausdrücklich ins private Profil übernehmen und die Kopie dort jederzeit löschen. Der Austausch verschwindet automatisch sieben Tage nach der Freigabe oder bei früherem Rückzug. Die gespeicherte Kopie ist unabhängig davon.

Niemand im Pilot bekommt eine KI-Eignungsnote. Die Texte sind Selbstauskünfte. Das Team prüft im Gespräch offene Punkte, lädt keine Kandidatendaten herunter und verlangt keine unbezahlte Probearbeit. Bei einer echten Personalauswahl sind Zweck, Umgang mit Bewerberdaten, gleiche Chancen und die Pflichten des jeweiligen Unternehmens gesondert zu prüfen. Für den Pilot sind die [Datenschutzhinweise](datenschutz.html) maßgeblich. Als Hintergrund dienen die [DSGVO, insbesondere Art. 5 bis 7, 13 und 25](https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX%3A32016R0679) und [Anhang III Nr. 4 der KI-Verordnung](https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-3).

## Betrieb

Die bisherige Datenbank und der persönliche Cookie-Name bleiben erhalten. Die Initialisierung ergänzt sechs Tabellen mit dem Präfix `work_`. Vorhandene Mitgliedslinks laufen ab Ausgabe genau sieben Tage. Eine Anmeldung läuft bis zu 28 Tage. Die Kommandos für Teams ändern keine Mitglieder. Beim Verlassen des Kreises werden auch eigene Freigaben, KI-Zeitstempel und private Kopien gelöscht. Die Löschroutine prüft die Siebentagesfrist spätestens im nächsten regulären Lauf alle 30 Sekunden. Nach dem Pilotende sind die Zugänge gesperrt. Die Gesamtlöschung bleibt bei 30 Tagen nach dem explizit gesetzten Abschluss.

Für einen **neuen, ausdrücklich freigegebenen Teamzugang** kann der Betreiber per SSH die Standardausgabe direkt in eine zugriffsbeschränkte Datei außerhalb des Repositorys schreiben. Niemals einen Link ins Terminalprotokoll, ein Ticket oder eine öffentliche Datei kopieren. Für den aktuellen Kreis sind keine weiteren Mitgliederlinks erforderlich.

```sh
umask 077
set -C
ssh -T "${MESH_ADMIN_SSH_ALIAS:?Eigenen SSH-Alias für den Pilotserver setzen}" 'docker exec mesh-pilot-app-1 python pilot.py team-invite' > "$HOME/mesh-team-persoenlich.txt"
```

Der Befehl erzeugt je Aufruf ein weiteres Team. Für eine bestehende Teamnummer erzeugt `team-replace NUMMER` einen Ersatzlink und beendet die bisherige Sitzung sofort. Die vorhandenen Teamangaben bleiben erhalten. Nur die vorgesehene Person erhält den Ersatz. Ein Team schließt seinen Zugang selbst über „Teamzugang verwalten“. Bei Bedarf können Betreiber die Anzahl der aktiven Teams, Aufgaben und Gespräche mit `python pilot.py report` einsehen. Die Auswertung zeigt aktive Zustände. Abgelaufene oder gelöschte Freigaben werden nicht weitergezählt.

## Qwen auf demselben Host

Das Modell hat ein eigenes Compose-Projekt, einen schreibgeschützten Modellordner und das gemeinsame Volume `mesh-qwen-socket`. Es veröffentlicht keinen Port und besitzt kein Netzwerk. Das Projekt verwendet ein schon lokal vorliegendes vLLM-Abbild mit CUDA und den vorhandenen Modellstand von Qwen3.5-9B. Modellversion, Speichergrenze und Startparameter stehen in [compose.qwen.yaml](compose.qwen.yaml). Das Projekt zieht keine Abbilder und lädt keine Gewichte herunter. Vor einem Start die verfügbare GPU-Kapazität und konkurrierende Dienste prüfen. Der Server verwendet dafür eine geschützte Datei `/srv/mesh-pilot/qwen/model.env` mit `MESH_QWEN_RUNTIME` als lokalem Image-Tag und `MESH_QWEN_DIR` als absolutem Pfad des einzelnen Modellordners. Das externe Socket-Volume wird einmalig vor beiden Projekten angelegt.

```sh
cd /srv/mesh-pilot
docker compose --env-file qwen/model.env -f qwen/compose.qwen.yaml config -q
docker compose --env-file qwen/model.env -f qwen/compose.qwen.yaml ps
docker compose --env-file pilot.env -f current/pilot/compose.shared.yaml ps
```

Nur die Web-App erhält das Volume lesend und die Variable `PILOT_QWEN_SOCKET=/run/mesh/qwen.sock`. Der Löschdienst erhält keinen Zugriff. Fehlt die Variable im lokalen Entwicklungsbetrieb, verwendet die App den Browsermodus. Bei Ausfall des konfigurierten Dienstes bleibt ein nicht beantworteter Entwurf im Browser und die Person kann ohne KI fortfahren. Es gibt keine automatische Weiterleitung. Der Adapter nutzt ausschließlich den Unix-Socket, die geprüfte Fragenauswahl und wörtliche Textstellen. Das Modell hat keinen Datenbankzugang. Keine Prompts oder Antworten loggen.

## Prüfung und Auslieferung

In `atelier/pilot` mit Node, den Paketabhängigkeiten und Python mit Flask. Alle Tests laufen mit temporären Datenbanken und synthetischen Konten. Der Browserlauf verwendet Port 43890. Den Befehl mit `fixture` nur ohne konfigurierte KI-Verbindung ausführen. Für einen echten Modelltest `fixture` weglassen und `PILOT_QWEN_SOCKET` auf einen privaten Testsockel setzen.

```sh
npm ci --ignore-scripts
npm run build
npm test
python3 -B qa/upgrade.py
python3 -B qa/upgrade.py --circle
python3 -B qa/run.py axe
python3 -B qa/run.py work fixture axe
python3 -B qa/run.py work fixture webkit
```

Der Build erzeugt `dist` mit statischen Dateien sowie `build/dialog_core.py` aus der gemeinsamen Dialoglogik. Nur die statischen Dateien sind öffentlich erreichbar. Der Release-Befehl in [ERSTER-KREIS.md](ERSTER-KREIS.md) packt die Laufzeitdateien samt Dialoglogik. Bei unveränderten, zuvor geprüften Abhängigkeiten kann offline mit dem bisherigen lokalen Image als `BASE` und `PREINSTALLED=1` gebaut werden. Vor der Umschaltung das fertige Abbild mit `qa/container.py` in einem isolierten Container mit eigener temporärer Datenbank prüfen. Die Live-Probe `node qa/public.cjs` beschränkt sich auf öffentliche Seiten und lesende anonyme Ansichten. Sie löst keine Einladung ein.

Ein Rückwechsel setzt nur das Image und den Release-Link auf den geprüften Vorgänger und startet App und Löschdienst ohne Build. Dabei bleiben aktueller Datenstand und alle Einladungen erhalten. Kein Zurückspielen einer veralteten Datenbank. Nach Aktivierung von echten Teams bei längerem Rückwechsel die Siebentageslöschung im Blick behalten, da der ältere Löschdienst die Zusatztabellen noch nicht kennt.
