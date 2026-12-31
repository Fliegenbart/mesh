# Mesh · Was fangen wir miteinander an?

Eine Woche im Leben eines kleinen, erfundenen sozialen Netzwerks. Du spielst David. Am ersten Morgen kennst du schon ein paar Menschen. Sie kennen einige deiner Geschichten. Was als Nächstes passiert, hängt davon ab, wofür du dich entscheidest.

## Sofort ausprobieren

Die Datei **Mesh.html** enthält den ganzen Prototyp einschließlich Bildern, Schriften und Sprachnachricht. Öffne sie mit einem aktuellen Browser. Es gibt keine Anmeldung und keinen externen Versand. Du brauchst keine Einladung.

Auf dem Mac startet **Mesh starten.command** per Doppelklick einen lokalen Server mit Python 3 auf [127.0.0.1:43893](http://127.0.0.1:43893/). Alternativ im entpackten Ordner `python3 start.py --open` ausführen. Ctrl+C im Terminal beendet den Dienst. Wenn die lokale Instanz schon läuft, genügt der Link. Dateien und Server verwenden verschiedene Browserspeicher. Beginne und beende deine Geschichte am besten in derselben Ansicht und im selben Browser.

## Ein Weg durch die ganze Woche

Unter Michaels Beitrag „Ich kenne jemanden“ wählen. Schlage Hanna vor und wechsle für die beiden Antworten die Perspektive. Nimm dir nach den zwei Zusagen einen Moment für den Möglichkeitsraum. Die orange Linie verbindet euch erst, wenn beide Ja gesagt haben.

Wähle „Morgen erleben“ und öffne „Was daraus wurde“. Geh mit den beiden zur Probe in Wien. Drei Menschen aus der letzten Reihe bleiben noch kurz. Such dir eine Frage aus. Mit „Eine Woche später“ liest du die Antwort und erfährst, was die Frage bei Michael ausgelöst hat. Wenn du offen für Aufträge bist, macht er dir ein Angebot.

Unter „Was Michael in dir sieht“ findest du seine private Beobachtung. Formuliere daraus einen eigenen Satz oder lass sie für dich stehen. In der Außenansicht kannst du prüfen, was andere über dich erfahren würden. Über das Uhrsymbol oder das Demomenü kommst du direkt zu deiner Geschichte zurück.

## Drei weitere Wege

1. **Eine heikle Frage** – Wähle im Gespräch den Forecast und dann „Wo ich mich selbst täusche“. Prüfe die Beobachtung. Was würdest du anders formulieren? Unter „Katjas Idee ansehen“ kannst du einer Vorstellung zustimmen oder sie ablehnen. Mit „Morgen erleben“ siehst du die Folge.
2. **Eine Frage ohne Berufsbezug** – Unter „Am langen Tisch“ kannst du ganz für dich antworten oder erst lesen, was andere geschrieben haben. Klick auf eine ihrer Antworten, um privat weiterzureden. Unter „Was daraus wurde“ kannst du außerdem Leas Sprachnachricht aus der Schule hören.
3. **Beruflich sichtbar werden** – Bitte unter „Mein Profil“ jemanden um ein Fremdbild. Prüfe im nächsten Kapitel einen Satz, schreibe ihn um und schau dir an, wie er nach außen wirkt. Die Anfrage aus Hamburg findest du unter „Möglichkeiten“ (mobil „Chancen“). Du kannst mit oder ohne freigegebene Sätze antworten.

Über die Uhr oder „Prototyp“ erreichst du jederzeit die Übersicht. Mobil findest du sie auch unter „Profil“. „Neu beginnen“ löscht den lokalen Demostand. Die Zeitsprünge im Modell führen zu Tag 2 und Tag 8. Am Ende kannst du die Woche Revue passieren lassen oder einen anderen Weg versuchen.

## Was echt ist und was inszeniert wurde

- Die Eingaben, Entscheidungen, Sortierung, Freigaben, Textdatei zum Mitnehmen und der lokale Spielstand funktionieren. Sämtliche Personen, Bilder, Belege, Nachrichten, Empfehlungen, Zeitangaben und Angebote gehören zu einer fiktiven Beispielgeschichte. Leas Sprachnachricht verwendet eine synthetische deutsche Systemstimme. Die Antworten der Personen sind geschrieben. Es wird nichts an sie versendet oder gebucht.
- Der geführte Dialog verknüpft auswählbare und eigene Antworten mit redaktionell entworfenen Szenen. Das optionale freie Gespräch nutzt auf einem entsprechend eingerichteten Mac Ollama mit dem lokalen Modell `qwen3-embedding:0.6b`. Dieses vergleicht eigene Worte mit Beispielsätzen und wählt daraus eine passende Rückfrage. Die Formulierungen sind von Hand geschrieben. Die Zuordnung kann irren. Der Prototyp lädt keine Modelle nach. Die Offline-Datei funktioniert ohne Ollama und ohne die Zusatzfunktion.
- Alles läuft lokal. Der Server liefert die gebündelte Seite und bietet einen eng begrenzten Zugang zum lokalen Modell. Im optionalen KI-Gespräch gehen bis zu neun Chatnachrichten zum lokalen Python-Dienst. Er verwendet für den Bedeutungsvergleich die letzten beiden eigenen Beiträge. Er speichert keine Dialoge auf dem Server. Die Demo speichert ihren Zustand einschließlich Entwürfen im lokalen Browserspeicher. Das ist keine verschlüsselte Ablage. Verwende Testtexte. Im privaten Browsermodus kann der Stand mit dem Fenster verschwinden.
- Alle Rollen spielen sich in einem einzigen Browser ab. Sichtbarkeiten sind simuliert. Die Außenansicht zeigt die freigegebenen Sätze. Eine zurückgezogene Freigabe entfernt diese aus der Ansicht. Ein ausdrücklich mitgesendeter Anhang oder eine heruntergeladene Kopie bleibt als Momentaufnahme erhalten.
- Der echte geschlossene Pilot und seine Einladungen gehören nicht zu diesem Paket. Die Testdaten sagen nichts über die tatsächliche Nutzung oder über Auftragschancen aus.

## Weiterbauen

Der Prototyp ist ein eigenständiges React-Projekt. Die Quelldateien liegen neben dem fertigen Build. Nach einer Änderung im Projektordner mit einer aktuellen Node-Version und npm neu bauen.

```sh
npm install
npm run build
python3 start.py
```

Der Build erzeugt Mesh.html. Für den lokalen Betrieb reicht das fertige Paket. Die Schriften Newsreader und Archivo, die React-Lizenzen und die Lucide-Hinweise liegen bei. Die Bilder wurden für dieses Szenario generiert.

| Datei | Aufgabe |
|---|---|
| app.jsx, shared.jsx | Navigation, lokaler Stand, Zeitsprünge und gemeinsame Bedienelemente |
| talk.jsx, brain.py, start.py | Geführtes Gespräch und optionale lokale KI |
| stream.jsx, days.jsx, data.js | Erzählungen, Beiträge, Antworten und Tischfragen |
| people.jsx, outcomes.jsx, journey.js | Gespräche, Vorstellungen, Verbindungen auf der Karte, Probe und Einladung |
| profile.jsx, mirror.jsx | Fremdbild, Freigabe, Möglichkeitsraum und Anfragen |
| style.css, assets | Gestaltung, Bilder, Schriften, Sprachnachricht |

### Browserprüfungen

Optional `npm install --no-save playwright axe-core` und `npx playwright install chromium webkit` ausführen. Mit laufender lokaler App aus einem separaten, leeren Arbeitsordner `node /Pfad/zum/Projekt/qa/story.cjs` starten. Ebenso funktionieren bridge, rehearsal, deep, extra, typing, views, access und bei lokalem Modell llm. Die Dateien in qa schreiben Screenshots ins aktuelle Arbeitsverzeichnis. MESH_CHROME=chrome wählt die installierte Chrome-Version, MESH_WEBKIT einen passenden WebKit-Startpfad. Die Tests verwenden ausschließlich erfundene Daten in temporären Browserprofilen.
