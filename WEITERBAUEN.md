# Auf dem nächsten Mac weiterbauen

**Arbeitsstand vom 31. Dezember 2026** · Branch `codex/mesh-prototypen` · [Aktuelle App](atelier/pilot) · [Geschlossener Pilot](https://mesh.labpulse.de/)

Das soziale Netzwerk liegt in `atelier/pilot`. Auf `main` lebt das ursprüngliche ChatGPT-Projekt. Wer am Stream, dem KI-Gespräch oder der Unternehmensseite arbeiten möchte, öffnet den ganzen Ordner des hier beschriebenen Branches in Codex. Der Build braucht auch Dateien aus `erlebnis`, `werkstatt` und `atelier/static`.

## Erster Start

Git, Node.js ab 20 inklusive npm und Python ab 3.9 werden benötigt. Der erste Start kann Pakete aus den öffentlichen npm- und Python-Verzeichnissen laden. Im Terminal an dem Ort ausführen, an dem das neue Projekt liegen soll.

```sh
git clone --branch codex/mesh-prototypen https://github.com/Fliegenbart/mesh.git mesh-weiter
cd mesh-weiter
"./atelier/pilot/Mesh lokal starten.command"
```

**Projekt schon geklont?** Im vorhandenen Projekt zuerst `git status -sb` prüfen. Bei eigenen ungesicherten Änderungen kannst du die neue Kopie oben in einem anderen Ordner anlegen. Für einen sauberen Arbeitsstand mit dem bisherigen Branch genügen diese Befehle.

```sh
git fetch origin
git switch codex/mesh-prototypen
git pull --ff-only
"./atelier/pilot/Mesh lokal starten.command"
```

Für spätere Starts reicht ein Doppelklick auf **Mesh lokal starten.command** in `atelier/pilot`. Der Starter verwendet das vorhandene Flask 3.1 oder richtet es im Projekt unter `.venv` ein. Er baut die App und öffnet eine lokale Startseite. Falls der Browser geschlossen bleibt, öffne die im Terminal angezeigte Datei `Mesh-Probe.html`. Port 43890 muss frei sein. Verwende ein Terminal ohne `PILOT_DB`, `PILOT_ORIGIN` und `PILOT_QWEN_SOCKET`.

## In fünf Minuten beide Seiten erleben

1. **Als Mitglied starten.** Wähle einen erfundenen Namen. Beginne mit einer Frage, die du dich auf einer öffentlichen Bühne kaum zu stellen traust. Die lokale Probe verwendet den Weg ohne KI. Prüfe, was privat bleibt und was im Kreis landet.
2. **Als Team starten.** Öffne den zweiten Zugang aus der Startseite im selben Browser. Erzähle von einer konkreten Entscheidung. Ein Kino hat die letzte Vorstellung vorverlegt. Mehr Menschen kommen, aber die Spätschicht schafft es jetzt gar nicht mehr. Was würdest du als Nächstes ausprobieren? Sag, worauf du bei einer Antwort achtest, und veröffentliche die Frage.
3. **Zurück zum Mitglied.** Öffne [Fragen von Teams](http://127.0.0.1:43890/#teams) unter „Möglichkeiten“. Überlege erst privat. Gib nur die Antwort frei, die das Team tatsächlich lesen soll. Markiere als Team einen Satz, ordne ihn einem Kriterium zu und frage nach. Prüfe, wann ein persönliches Gespräch entsteht und welche Rückmeldung das Mitglied behalten kann.
4. **„Ich kenne jemanden“.** Für die beiden zusätzlichen Personen jeweils ein eigenes Browserprofil verwenden. Die zweite Person kann zur Frage der ersten die dritte vorstellen. Erst nach den beiden Zusagen entsteht die Verbindung.

Mit **Ctrl+C** im Terminal endet die Probe. Die temporäre Datenbank und die lokale Linkdatei werden entfernt. Jeder Start erzeugt neue Testzugänge. Verwende ausschließlich erfundene Inhalte. Die Probe löst keine produktive Einladung ein.

## Was beim Weiterbauen zählt

Mesh soll mehr Gelegenheiten für eine hilfreiche Begegnung schaffen. Eine unfertige Frage ist ein guter Einstieg. Der Grund für die Rückkehr ist, was andere daraus gemacht haben. Ein Hinweis, eine Vorstellung oder eine Rückmeldung kann beruflichen Wert entwickeln, ohne dass jemand sich öffentlich vermarkten muss.

- **Kreis und Stream.** Bestehende Sitzungen und Einladungen erhalten. Rückblicke und echte Antworten tragen den nächsten Besuch. Keine erfundenen Aktivitäten im Pilot.
- **Gespräch.** Im Live-Pilot läuft Qwen3.5-9B auf Hetzner. Die Person entscheidet bei jeder KI-Aktion, welche Übermittlung sie auslöst. Für das Teilen gibt es einen getrennten Entwurf. Die lokale Probe hat keinen Zugang zum Modell.
- **Unternehmen.** Eine echte Entscheidung und nachvollziehbare Kriterien eröffnen den Austausch. Das Team erhält nur die freigegebene Antwort. Die Person entscheidet erneut über das Gespräch und über jede Übernahme in ihr Profil. Mesh vergibt keine Eignungsnote.

| Wo weiterarbeiten | Einstieg |
| --- | --- |
| App, Stream und Profil | [Navigation](atelier/pilot/live/main.jsx), [Stream](atelier/pilot/live/stream.jsx), [Profil](atelier/pilot/live/profile.jsx) |
| Gespräch und Fragen | [Oberfläche](atelier/pilot/live/ai.jsx), [Modellzugriff](atelier/pilot/conversation.py), [Frageauswahl](werkstatt/dialog.py) |
| Unternehmen und Mitglieder | [Teamansicht](atelier/pilot/live/team.jsx), [Mitgliedsansicht](atelier/pilot/live/work.jsx), [Fall](atelier/pilot/live/case.jsx), [Freigaben](atelier/pilot/teamwork.py) |
| Daten und Sitzungen | [Pilot](atelier/pilot/pilot.py), [Kreis](atelier/pilot/circle.py) |
| Betrieb und Datenschutz | [Einladungen](atelier/pilot/ERSTER-KREIS.md), [Teams und Qwen](atelier/pilot/TEAMS.md), [Server](atelier/pilot/SHARED-HOST.md), [Hinweise](atelier/pilot/datenschutz.html) |
| Frühere Experimente | [Beispielwoche](erlebnis/README.md), [Team-Werkstatt](werkstatt/README.md), [lokale Gastantworten](atelier/README.md), [erste Demos](prototypes/UEBERGABE.md) |

## Nach einer Änderung prüfen

Nach dem ersten Start die Probe beenden. Im Projektordner ausführen. Für die beiden Tests zur Umstellung wird der vollständige Git-Verlauf gebraucht.

```sh
cd atelier/pilot
if [ -x .venv/bin/python ]; then source .venv/bin/activate; fi
npm run build
npm test
python3 -B qa/upgrade.py
python3 -B qa/upgrade.py --circle
```

Für die Browserprüfungen im gleichen Verzeichnis bei Bedarf einmalig die beiden lokalen Browser installieren.

```sh
npx playwright install chromium webkit
python3 -B qa/run.py axe
python3 -B qa/run.py work fixture axe
python3 -B qa/run.py webkit
python3 -B qa/run.py work fixture webkit
```

`fixture` simuliert Modellantworten. Die Tests prüfen den Ablauf mit synthetischen Konten, einschließlich vorhandener Sitzungen und sieben übriger Testlinks. Für den echten Modellbetrieb siehe [Teams und Qwen](atelier/pilot/TEAMS.md).

## Was auf dem Server bleibt

Das Repository ist öffentlich. Einladungslinks, Teamzugänge, Sitzungen, Nutzerdaten, interne SSH-Konfiguration, Schlüssel und Modellgewichte bleiben getrennt. Git überträgt keinen privaten Chatverlauf. Ein lokaler Start oder ein Push auf diesen Branch ändert den laufenden Pilot nicht. Für die Entwicklung wird kein Serverzugang benötigt.

## Erster Auftrag für Codex

> Lies WEITERBAUEN.md und atelier/pilot/TEAMS.md. Arbeite in atelier/pilot auf dem Branch codex/mesh-prototypen. Starte die lokale Probe mit erfundenen Daten. Verfolge eine Frage vom ersten privaten Gedanken bis zur Rückmeldung eines Teams und dem nächsten Besuch. Bewahre dabei die getrennten Freigaben. Verwende keine echten Einladungen und ändere den Server nur auf ausdrücklichen Auftrag.
