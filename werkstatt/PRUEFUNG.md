# Was ausprobiert wurde

**Stand 31. Dezember 2026.** Lokaler Prototyp mit erfundenen Testeingaben. Die Beobachtungen zeigen technische Machbarkeit und einige Fehlermuster. Wie Menschen das Gespräch erleben, wie gut sich Eignung einschätzen lässt und ob ein Team dafür zahlt, wurde noch nicht mit realen Beteiligten untersucht.

## Gespräch auf dem eigenen Server

Die Gewichte von Qwen3.5-9B und das vLLM-Abbild waren auf dem Hetzner-Host vorhanden. Der frühere Dienst war seit dem 13. Dezember gestoppt. Er wurde nicht reaktiviert. Für die Versuche lief das Modell befristet in einem getrennten Container mit begrenztem GPU-Speicher, schreibgeschütztem Modellverzeichnis, ohne externes Containernetz und ohne veröffentlichten Port. Die Kommunikation erfolgte per SSH aus der lokalen Werkstatt. Die Starterdatei ist ein Werkzeug für den Betreiber. Sie gehört nicht auf den Webserver oder in die Hände der Teilnehmer.

Im letzten Browsertest fragte eine erfundene Person, wie gut ihre Prognose zur Kinoauslastung ist. Auf „Was wäre ein einfacher Vergleich, der dir beim Einschätzen helfen würde?“ schlug sie den Durchschnitt der letzten vier Donnerstage vor. Mesh hakte nach. „Woran würdest du merken, dass du dich geirrt hast?“ Die beiden Durchläufe vom Ausfüllen bis zur sichtbaren Rückfrage dauerten bei warmem Modell rund **1,84 und 1,32 Sekunden**. Das sind zwei Einzelbeobachtungen inklusive Browser und SSH. Aufwärmzeit, Lastspitzen und Verfügbarkeit im Dauerbetrieb sind damit nicht gemessen.

Der Test mit dem persönlichen Starter umfasste außerdem die Neuausrichtung auf einen ausgewählten Satz und die Auswahl eines Originalsatzes für die Notiz. Die Statusabfrage und alle vier Anfragen des Browsers waren erfolgreich. In der Rolle des Teams waren die Texte nicht sichtbar. Danach lief kein Testcontainer mehr. Mesh und die beiden mitbenutzenden OCR-Dienste meldeten sich gesund. Die vorherige Modellinstanz blieb gestoppt.

## Warum das Gespräch geführt ist

| Versuch mit erfundenen Aussagen | Beobachtung | Folgerung |
| --- | --- | --- |
| Zehn kurze Verläufe auf Qwen3.5-9B | 15 Rückfragen aus dem Vorrat und zehn Satzvorschläge, alle innerhalb der zulässigen Auswahl | Kurzes Interview technisch machbar. Eine zulässige Antwort kann unpassend sein. |
| Zehn zusätzliche Aussagen bei bis zu zwei parallelen Anfragen | Zehn gültige Rückfragen, darunter eine zum künftigen Wert einer Übersetzung | Kleine Parallelprobe. Keine Lastzusage für acht Personen. |
| Freies Umformulieren mit Plausibilitätsprüfung | Bei 26 Eingaben blieben nur drei freie Varianten. Eine schrieb dem Erzähler die Entscheidung der Jugendlichen zu, die das Ende ihres Stücks selbst geändert hatten. | Diese Variante ist verworfen. |
| Hervorheben im Wortlaut | Bei drei von 26 Aussagen wurde die Markierung übersprungen. In den übrigen 23 Fällen erfüllten 23 Rohantworten des größeren Modells und 15 des Mac-Modells die formalen Kriterien. | Nur eindeutige wörtliche Ausschnitte zulassen. Bei Zweifel fällt die Markierung weg. |
| Ältere ChatGPT-App | Zustimmung und Verneinung derselben Tätigkeit ergaben beide die Signale systems_thinking und ai_workflow_design. Das deutsche Gegenstück ergab keine. | Belege und Rückfragen übernehmen. Keinen automatischen Eignungswert aus diesem Verfahren ableiten. |

Die Testsätze wurden für die Entwicklung ausgewählt. Die zugehörigen Fragen konnten sich je nach Modell unterscheiden. Die Markierungsprüfung vergleicht Wortlaut, Eindeutigkeit, Wortgrenzen und Länge. Selbst ein korrektes Zitat kann eine wichtige Verneinung aus seinem Kontext lösen. Die vollständige Aussage bleibt sichtbar. Ein gutes Gespräch oder eine allgemeine Überlegenheit des Modells folgt aus den Zahlen nicht.

Die reine Auswahl einer der 27 Fragen dauerte bei warmem Modell auf dem Server für die ersten 15 Anfragen im Median 0,273 Sekunden. Die zehn Notizvorschläge lagen bei 0,158 bis 0,172 Sekunden. Diese Teilmessungen enthalten weder die Hervorhebung noch die Laufzeit im Browser. Die auswertbaren Beispiele liegen im Quellstand unter `qa/synthetic.json` und `recording.json`. Die Rohtexte sind vollständig erfunden.

## Was die Werkstatt wirklich macht

* Der Browser sendet im Gespräch nur nach einer KI-Aktion eine Anfrage. Die vier Aufzeichnungen und die Arbeitgeberseite kommen ohne Modellanfragen aus. Bei fehlendem Modell kann der Mensch selbst weiterschreiben. Die Eingabe bleibt bei einem Modellfehler stehen.
* Die Themenwahl im Stream ist ausdrücklich und die beiden Fallverbindungen sind redaktionell angelegt. Es gibt keine Hintergrundsuche im Chat und kein Ranking von Personen.
* Vorschaudaten, unveröffentlichte Entwürfe und die freigegebene Fassung sind getrennt. Nur eine Freigabe gleichzeitig, nur für eine Stelle, für höchstens sieben Tage und in der Werkstatt höchstens bis zum Neuladen. Gelesene Texte können außerhalb der Anwendung kopiert werden.
* Die zweite Runde setzt zwei Zusagen voraus. Der Teamvorschlag steht vor der Antwort fest. Wer nur liest, sendet auch keine Lesebestätigung. Nur ein ausdrücklich übernommenes Fremdbild bleibt nach Rücknahme als private Kopie im Fenster und kann dort entfernt werden.
* Die Rollen teilen sich einen Browser. Die Darstellung demonstriert gewünschte Sichtbarkeit. Sie beweist keine Zugriffskontrolle zwischen echten Konten.

## Reproduzierbare Tests

Die [Startanleitung](README.md) beschreibt den Build. Acht Python-Tests prüfen unter anderem Modellantworten, Zustimmung, Begrenzungen, Herkunft der Anfragen, Ausfälle, Aufzeichnungen und den SSH-Transport mit Testdoppel. Sechs Node-Tests prüfen unter anderem die Freigabe, den Ablauf, zwei Zusagen, die zweite Runde und die ausschließlich fiktiven Direkteinstiege. Die 14 bestehenden lokalen Tests des Piloten liefen ebenfalls erfolgreich.

Die Browserprüfung spielte den Hauptweg mit 21 Zuständen über den lokalen Mac-Server und mit 20 Zuständen als eigenständige HTML-Datei durch. Sie prüfte außerdem die kreative Aufgabe, eigene Fälle, Rücknahme, Ablehnung, den Weg ohne KI, die freiwillige Lesevariante, die private Übernahme und das Löschen des Fremdbilds. Kenntexte dienten dazu, private Entwürfe in der Unternehmensansicht aufzuspüren.

Chrome wurde bei 320, 390, 768, 1024 und 1440 Pixeln Breite geprüft, WebKit bei 390 Pixeln. Das sind Browserfenster, kein Test auf einem echten iPhone. Die geprüften Wege zeigten keine Konsolenfehler und keinen horizontalen Überlauf. Die ergänzenden automatisierten axe-Prüfungen auf den ausgewählten Ansichten bei 390 und 1440 Pixeln meldeten keine Regelverstöße. Eine manuelle Prüfung mit Hilfstechnologien steht aus.

```sh
# Im Ordner werkstatt nach dem Build, mit installiertem Browser
MESH_CHROME=chrome WIDTH=1440 node qa/browser.cjs axe
MESH_CHROME=chrome WIDTH=390 node qa/browser.cjs more axe
MESH_CHROME=chrome WIDTH=390 node qa/browser.cjs read axe
MESH_CHROME=chrome WIDTH=390 node qa/browser.cjs scenes axe
WIDTH=390 node qa/browser.cjs webkit

# Nur mit gestarteter Mac-Werkstatt und vorhandenem lokalem Ollama
MESH_CHROME=chrome WIDTH=390 node qa/browser.cjs local axe
PYTHONPATH=. python3 -B qa/samples.py ollama
PYTHONPATH=. python3 -B qa/transfer.py ollama
```

## Was vor einem echten Einsatz fehlt

1. Einen internen Modellzugang mit eigener, eng begrenzter Dienstidentität, geklärter GPU-Zuteilung, Warteschlange und Ausfallweg einrichten. Die administrative SSH-Probe dafür nicht verwenden. Gleichzeitige Nutzung mit anderen Diensten unter realistischen Bedingungen messen.
2. Vor dem ersten extern verarbeiteten Text die Verarbeitungsweise verständlich erklären und die Wahl einholen. Die Alternative ohne KI erhalten. Datenflüsse, Protokolle, Löschung und die Hinweise im echten Kreis vorher überprüfen. Der bisherige lokale Einstieg auf der Pilotseite ist unverändert.
3. Eigene Teamkonten und den Zugriff auf genau eine bestätigte Freigabe serverseitig umsetzen. Ablauf, Widerruf, Kopien, Exporte, Sichtbarkeit nach einer Sperre und den Umgang mit eigenständig übernommenem Feedback mit unabhängigen Sitzungen prüfen.
4. Eine freiwillige Gesprächsprobe mit acht Personen und einem echten Team durchführen. Den möglichen Einsatz in der Personalauswahl vorab gesondert bewerten. Der [Produktentwurf](PRODUKT.md) beschreibt die Grenzen.
