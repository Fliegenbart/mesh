# Mesh · Der erste Kreis

Die acht Plätze der ersten Runde schließen den ersten Zugang ein. Es werden keine Rollen simuliert. Der Blick nach vorn entsteht aus den Tätigkeiten der Mitglieder. Die bisherige lokale Beispielwoche bleibt in [erlebnis](../../erlebnis/README.md) erhalten.

## So kommt der Kreis in Gang

1. Im bereits angemeldeten Browser [Mesh öffnen](https://mesh.labpulse.de/). Über „Ansehen“ und „Einwilligen und aktivieren“ die persönlichen Funktionen freischalten. Die bisherigen Fragen bleiben im Kreis. Ohne Zustimmung sind die vorherigen Grundfunktionen weiter verfügbar.
2. Jeden freien Link genau einer Person persönlich geben. Jeder Link gilt sieben Tage ab Erstellung. Ein Klick zeigt nur das Beitrittsformular. Erst die bestätigte Anmeldung verbraucht den Link. Für spätere Besuche dieselbe Website im selben Browser wieder öffnen. Die Sitzung läuft bis zu 28 Tage.
3. Um einen ehrlichen Gedanken zu einer offenen Frage bitten. Antworten und „Kenne ich“ sind jeweils nur für die zwei Beteiligten sichtbar. Wer „Ich kenne jemanden“ wählt, schlägt eine dritte Person vor. Beide werden getrennt über Thema und Vermittlung informiert. Nach zwei Zusagen gibt es ein persönliches Gespräch und ein eigenes Gespräch zu dritt. Diese Gespräche übernehmen keine älteren Nachrichten.
4. Eine hilfreiche Antwort kennzeichnen. Ein paar Tage später unter „Was daraus wurde“ erzählen, was sich durch den Hinweis geändert hat. Keine Namen oder Zitate ohne Zustimmung. Im Stream der Folgenden erscheint die Fortsetzung. Neue Hinweise und Nachrichten aktualisieren sich bei geöffneter Seite. Außerhalb der App wird nichts verschickt.
5. Über „Mein Profil“ ein Fremdbild erbitten. Rückmeldungen, Verbindungen und hilfreiche Antworten sind private Anhaltspunkte. Für den Kreis gibt man seinen eigenen Satz und die Bereitschaft für Anfragen bewusst frei. Eine gezielte Projektanfrage wird erst nach Vorschau als persönliche Nachricht gesendet. Ein Profil kann auch nur aus einem Kürzel bestehen.

## Was lokal bleibt

Im Modus „Ohne KI“ wählt ein Textvergleich im Browser die Fragen aus. Der freiwillige [KI-Modus](TEAMS.md) sendet den Text für eine einzelne Aktion an das eigene Modell auf Hetzner. Das Gespräch und gemerkte Sätze bleiben im Arbeitsspeicher der Seite, bis das Fenster neu geladen wird. Nur ausdrücklich gespeicherte Teamrückmeldungen bleiben im privaten Profil über den Besuch hinaus bestehen. Das Teilen beginnt mit einem getrennten Entwurf. Die Bildauswahl berechnet einen quadratischen 72-Pixel-Ausschnitt im Browser. Erst die bestätigte Farbpalette und Bildpunkte gehen an den Server. Anhänge, Sprachnachrichten und Zeitsprünge der Beispielwoche werden im Pilot nicht simuliert.

## Lokale Prüfung

Aus dem Verzeichnis atelier/pilot. Python 3.9 oder höher mit Flask 3.1 und eine aktuelle Node-Version verwenden. Port 43890 muss frei sein. Keinen produktiven Datenpfad und keine externe Herkunft setzen. Die beiden Versionswechsel lesen die früheren Revisionen `96cd13b` und `d28a70ada616` aus der lokalen Git-Historie.

```sh
npm ci --ignore-scripts
npm run build
npm test
python3 -B qa/upgrade.py
python3 -B qa/upgrade.py --circle
npx playwright install chromium webkit
python3 -B qa/run.py axe
python3 -B qa/run.py webkit
python3 -B qa/run.py work fixture axe
python3 -B qa/run.py work fixture webkit
```

MESH_CHROME kann auf einen installierten Chrome-Kanal und MESH_WEBKIT auf eine lokal vorhandene Playwright-WebKit-Datei verweisen. MESH_EVIDENCE aktiviert optionale Chromium-Bilder der isolierten Probe. WebKit wird ohne Bilder geprüft, da Playwright beim Aufnehmen dort ein Inline-Stylesheet einfügt. Die Sicherheitsrichtlinie bleibt unverändert. Für eine manuelle Probe mit drei Personen und einem eigenständigen Team dient `python3 local_trial.py --open`.

## Auslieferung

Nach einem sauberen Commit erzeugt `python3 -B qa/release.py /absoluter/pfad/zur/ausgabe` ein Laufzeitarchiv mit einer Positivliste von Dateien. Im Archiv liegen weder Daten, Einladungen, Tests noch Konfiguration oder die Beispielwoche. Das Archiv enthält die gebauten Dateien in pilot/dist, die lokale Versionskennung und SHA256SUMS. Das Dockerfile baut aus dem entpackten Verzeichnis. Ein vorhandenes, verifiziertes Pilot-Image mit identischen Python-Abhängigkeiten kann als Laufzeitbasis für einen Offline-Build dienen.

Nur die [Dienste des gemeinsamen Hosts](SHARED-HOST.md) verwenden. Neues Release in einem eigenen Ordner auspacken und Prüfsummen abgleichen. Zuerst eine Probe des Images ohne Netzwerk, Host-Port oder Datenvolume mit beschreibbarem tmpfs unter /tmp ausführen. Der Test `qa/container.py` ist für diese vergängliche Instanz vorgesehen und verweigert den produktiven Datenpfad. `node qa/public.cjs` prüft anschließend ohne Anmeldung beide Browser-Engines über HTTPS. Er versendet ausschließlich anonyme Leseanfragen.

Die Migration legt ergänzende Tabellen an. Das bestehende Mitglied, alle Sessions, Einmalzugänge und Beiträge bleiben unangetastet. Vor der Umschaltung altes Image und Release behalten, eine geschützte kurzzeitige SQLite-Sicherung auf dem Server erstellen und die alten Tabellen auf Gleichheit prüfen. Nur die beiden Mesh-Dienste mit unverändertem Volume und derselben Konfiguration umschalten. Für den Rückweg altes Image und altes Release aktivieren. Neue Daten nie mit einer älteren Kopie überschreiben. Der vorherige Dienst kann die alten Tabellen weiterhin lesen. Während eines Rückwechsels sind die neu hinzugekommenen Funktionen nicht verfügbar.

Der Bericht enthält nur Zähler. Die Datenschutzseite beschreibt die gespeicherten Angaben und den Weg zum Austritt. Für die Löschfrist zählt erst der ausdrückliche Abschluss des Piloten. Weder der Ablauf einer einzelnen Einladung noch Tag 14 beendet ihn automatisch.
