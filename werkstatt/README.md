# Mesh · Das letzte Brot und der letzte Bus

Ein lokaler Prototyp zum Ausprobieren. Ein kurzes Gespräch, eine Frage von einem Team und ein Fremdbild, das auch dann etwas wert ist, wenn es mit der Stelle nicht klappt.

**Nur erfundene Texte verwenden.** Die Werkstatt läuft getrennt vom Achterkreis. Du spielst beide Seiten im selben Fenster. Es gibt keine getrennten Konten, keine Verbindung zu Einladungen und keinen echten Versand. Beim Neuladen beginnt die Probe von vorn.

[Produktgedanke](PRODUKT.md) · [Eine halbe Stunde mit einer Teamleitung](TEAM.md) · [Versuche und Grenzen](PRUEFUNG.md)

## Drei Einstiege

Im entpackten Mac-Paket reicht ein Doppelklick auf **Mesh-Werkstatt.html**. Die Schrift, die Bilder und vier aufgezeichnete Modellgespräche sind eingebettet. Du kannst beide Seiten spielen und eine eigene fiktive Stelle formulieren. Ohne lokalen Server gibt es keine Live-KI.

Für eigene Texte mit KI öffne **Mesh Werkstatt starten.command**. Der Start benötigt Python 3.9 oder neuer. Er nutzt das bereits installierte Modell `qwen3-vl:2b-instruct` über Ollama auf diesem Mac. Wenn es fehlt, kannst du ohne KI schreiben oder eine Aufzeichnung durchspielen. Es gibt keinen Wechsel zu einem fremden Anbieter. Zum Beenden im Terminal Ctrl+C drücken.

Die folgenden Direktlinks funktionieren bei laufendem Mac-Server. Dieselben Szenen sind in der HTML-Datei über „Beispiel starten“ und „Direkt zur Unternehmensseite“ erreichbar.

* [Das Gespräch aus der Backstube](http://127.0.0.1:43894/#beispiel) startet mit einer Aufzeichnung von Qwen3.5-9B. Wähle zweimal „So antworten“, dann „Meinen Satz ansehen“ und „Festhalten und zum Stream“. Wähle „Mitdenken“ und schau nach, was das Team getan hat.
* [Die Sicht der Teamleitung](http://127.0.0.1:43894/#stadtlinie) beginnt mit einer ausdrücklich freigegebenen Beispielantwort. Wähle „Meine Entscheidung“, ein Kriterium und „Beispiel für eine Rückfrage“. Wechsle nach der Einladung zur anderen Seite. Erst ihr Ja samt Pseudonym öffnet das Gespräch.
* [Eine neue Information](http://127.0.0.1:43894/#spielplan) bringt beide Seiten ins Grübeln. Wähle „Eine mögliche Antwort einsetzen“ und „Antwort teilen und vergleichen“. Danach kannst du als Team eine Rückmeldung geben und sie als Mitglied privat behalten. Oder du liest nur die Antwort des Teams.

Für eine eigene Geschichte öffne den [leeren Einstieg](http://127.0.0.1:43894/). Für eine eigene Aufgabe gehe zu [Als Unternehmen](http://127.0.0.1:43894/#firma) und „Aufgabe bearbeiten“. Das erzeugt nur einen lokalen Beispielbeitrag. Das Mitglied kann zwischen „Eine Erfahrung“ und „Ein Gedanke“ wählen. Vor jeder Freigabe steht eine Vorschau. Die Frage unter „Ich kenne jemanden“ lässt sich als Text kopieren. Es wird niemand angeschrieben.

## Eigene Hetzner-Probe

Nur für die Person, die den vorhandenen Host administriert. Ein Doppelklick auf **Qwen auf Hetzner testen.command** startet bewusst einen GPU-Test. Aus dem Terminal geht es mit `python3 -B hetzner.py --start --open`. Das ist der einzige Starter mit SSH. Der optionale Test liest zwei Werte aus der lokalen Umgebung. `MESH_TEST_SSH_ALIAS` ist der eingerichtete SSH-Alias eines eigenen Testhosts. `MESH_TEST_MODEL_CONTAINER` ist der Name des gestoppten Quellcontainers mit dem geprüften Abbild und Modellcache. Ohne diese Angaben baut das Skript keine Verbindung auf. Der Hostschlüssel muss bereits bekannt sein. Zur Entwicklung der App brauchst du den Test nicht. Der laufende Pilot hat seinen eigenen Modelldienst. Das Paket enthält weder Schlüssel noch Modellgewichte.

Der Starter prüft das vorhandene Abbild, die Modellrevision und die Auslastung. Er verwendet ein eigenes temporäres vLLM mit Qwen3.5-9B und schaltet den früheren Modellbetrieb nicht um. Der Browser öffnet sich erst nach dem Aufwärmen auf 127.0.0.1 am Port 43895. Plane bis zu drei Minuten Startzeit ein. Das gesamte Zeitfenster beträgt rund 15 Minuten einschließlich Start. Ctrl+C beendet es vorzeitig. Ein Timer im Container begrenzt die Laufzeit auch bei einer Verbindungsunterbrechung.

Bei einer KI-Aktion gehen nur die für das Gespräch nötigen Texte über SSH. Das Modell wählt eine von 27 vorbereiteten Fragen, kann eine Stelle im Wortlaut markieren und auf ausdrücklichen Wunsch einen Satz für die private Notiz vorschlagen. Bei „Hier nachfragen“ wird nur der ausgewählte Satz erneut gesendet. Ein neues „KI fragen“ bezieht wieder den laufenden Dialog ein. Die KI sieht keine anderen Beiträge, Unternehmensauswahl oder Bewerbungsdaten aus der Werkstatt. Der lokale Testserver schreibt keine Dialogdateien. Ein Betriebssystem, ein Browser oder ein anderer Modellprozess kann eigene Daten verarbeiten. Bitte bleib bei erfundenen Testdaten.

## Aus dem Quellcode bauen

Die eigenständige Werkstatt liegt unter `werkstatt/` im Zweig `codex/mesh-prototypen`. Sie nutzt die bereits vorhandenen React-Bausteine, Icons und Schriften. Der alte Pilot und die Beispielwoche bleiben getrennt. Für einen Build im vollständigen Repository mit aktuellem Node.js, npm und Python 3.9 oder neuer im Stammverzeichnis beginnen.

```sh
cd atelier/pilot
npm ci --ignore-scripts
cd ../../werkstatt
node build.mjs
python3 -B -m unittest -q qa.test_dialog
node --test qa/exchange.test.mjs
python3 -B start.py --open
```

Der Browserlauf benötigt zusätzlich einen von Playwright unterstützten Browser. Die Standardprüfung öffnet die lokal erzeugte HTML-Datei. Der Zusatz `local` nutzt ausschließlich das lokale Modell auf dem Mac über die laufende Werkstatt. Die Browserprüfungen starten keinen Hetzner-Dienst. Weitere Varianten stehen im [Prüfprotokoll](PRUEFUNG.md).

```sh
MESH_CHROME=chrome WIDTH=390 node qa/browser.cjs axe
MESH_CHROME=chrome node qa/browser.cjs more axe
MESH_CHROME=chrome node qa/browser.cjs scenes
MESH_CHROME=chrome node qa/browser.cjs read
```

## Übergabe

Für einen neuen Rechner siehe [Projektübergabe](../WEITERBAUEN.md). Der echte Kreis mit individuellen Zugängen befindet sich unter [atelier/pilot](../atelier/pilot/TEAMS.md).
