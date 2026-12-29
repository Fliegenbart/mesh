# Mesh auf einem neuen Rechner

In diesem Branch liegen zwei Entwicklungsstränge. Die bestehende ChatGPT-App in `apps/` und `packages/` modelliert berufliche Fähigkeiten und bewertet vorgegebene Aufgaben. Die vier Produktprototypen in diesem Ordner zeigen das soziale Netzwerk. Sie lassen sich unabhängig voneinander ausprobieren. Es gibt noch keine Verbindung zum MCP-Server oder zwischen den vier Demos.

## Direkt starten

Bei einem neuen Checkout im Terminal auf dem Mac ausführen. Git legt den Ordner `mesh-prototypen` an.

```sh
git clone --branch codex/mesh-prototypen https://github.com/Fliegenbart/mesh.git mesh-prototypen
cd mesh-prototypen
open prototypes/index.html
```

Alternativ auf der GitHub-Seite des Branches „Code → Download ZIP“ wählen, entpacken und `prototypes/index.html` doppelklicken. Zum Weiterentwickeln mit Git ist ein Klon sinnvoll. Wer das Repository bereits hat, kann den neuen Stand aus dem vorhandenen Repo in ein eigenes Arbeitsverzeichnis holen.

```sh
git fetch origin codex/mesh-prototypen
git worktree add -b mesh-weiter ../mesh-weiter origin/codex/mesh-prototypen
open ../mesh-weiter/prototypes/index.html
```

In Codex den gesamten neuen Projektordner öffnen. Das Chatprotokoll und der Speicher des bisherigen Browser-Tabs reisen nicht mit.

## Was zuerst ansehen?

| Einstieg | Ablauf | Bearbeitbare Quelle |
|---|---|---|
| [Erster Besuch](Mesh-Anfang.html) | „Mit Simons Beispiel“, viermal Beispiel einsetzen, Einschätzung prüfen, Mira fragen, Gastansicht, zwei weitere Stimmen und Zusammenführen | [src/anfang](src/anfang) |
| [Begegnungen](Mesh-Begegnungen.html) | Aktuellster Stream, „Ich kenne jemanden“, getrennte Zusagen oder Absage, Zeitsprung, „Überrasch mich“, Profilbild und Freigabe | [src/begegnungen](src/begegnungen) |
| [Stream](Mesh-Stream.html) | Frühere Variante mit Arbeitsproben, Quellenprüfung, Unternehmensansicht, vertraulicher Vermittlung | [src/stream](src/stream) |
| [Eine Woche](Mesh.html) | Ursprungsidee mit Zeitbudget, kleinen Beiträgen und späteren Rückmeldungen | Die HTML-Datei selbst |

Der [PDF-Entwurf](Mesh-Produktkonzept.pdf) beschreibt den ersten Ansatz mit 40 Personen. Die spätere Idee eines Piloten mit 50 Menschen ist im [Produktstand](PRODUKT.md) festgehalten. [Screenshots](screens/) zeigen die Übergänge. In den öffentlichen Beispielen sind Namen und Projekte fiktiv.

## Für den nächsten Codex-Chat

> Lies prototypes/UEBERGABE.md und prototypes/PRODUKT.md. Starte mit Mesh-Anfang und Mesh-Begegnungen. Prüfe, wie wir die freiwillig übernommene Kurzvorstellung aus dem ersten Besuch für den Stream nutzbar machen können. Gespräch, Gästeantworten und geschützte Anfragen bleiben privat. Zeige mir den Übergang und prüfe besonders die Unternehmensansicht. Beschreibe vor Änderungen die vorhandene technische Trennung.

Das ist ein Vorschlag für die nächste Iteration. Der Transfer ist noch nicht implementiert.

## Lokal entwickeln

Zum Öffnen der Demos reicht ein Browser. Für Änderungen an den drei neueren Demos genügt Node.js mit ES-Modulen, beispielsweise Node 22. Die Befehle ab hier starten im Repository-Stamm.

```sh
node prototypes/build.mjs
node prototypes/build.mjs --check
```

In jedem Ordner unter `src/` stehen die jeweiligen HTML-Vorlagen, Styles und die Logik. Der Build setzt die Platzhalter durch die lokalen Dateien einschließlich `src/common/` ein. Die erzeugten HTML-Dateien sind eingecheckt, damit sie auch offline direkt funktionieren. Änderungen an diesen Dateien beim nächsten Build werden überschrieben. Quelle und erzeugte Datei gemeinsam committen. `--check` prüft die Übereinstimmung und die JavaScript-Syntax. Die Icons stammen aus Lucide, der Lizenztext steht in `src/common/icons.js` und in den generierten Dateien.

Für die Browserprüfungen in einem separaten, lokalen Ordner die Playwright-Bibliothek und Chromium installieren. Der vorhandene pnpm-Workspace bleibt davon unabhängig.

```sh
cd prototypes
npm install --prefix qa --no-save --package-lock=false playwright@1.64.1
./qa/node_modules/.bin/playwright install chromium
node qa/woche.cjs
node qa/stream.cjs
node qa/begegnungen.cjs
node qa/anfang.cjs
```

Die Tests laufen mit einem frischen Browserkontext und schreiben Bilder nach `qa/screenshots/`. Bei lokal bereitgestelltem Chromium kann der Pfad über `MESH_CHROMIUM` angegeben werden. Die Tests haben beim Packen in Chromium für die erste Demo 1366 und 390 Pixel sowie für die übrigen Demos 1440, 820, 390 und 360 Pixel abgedeckt. Safari und ein physischer zweiter Mac wurden nicht geprüft.

Optional das PDF auf einem Mac mit Arial und Georgia unter `/System/Library/Fonts/Supplemental` neu erstellen. Dazu zuerst den Test `woche.cjs` laufen lassen. Er erzeugt die benötigte Abbildung. Im Ordner `prototypes` fortfahren.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install reportlab Pillow
.venv/bin/python concept/create.py
```

Die bisherigen Kommandos für den Career Agent stehen in der [übergeordneten README](../README.md).

## Was ist simuliert?

Die Prototypen nutzen lokale Regeln und vorbereitete Texte. Es gibt keine produktive KI-Anbindung, Benutzerkonten, Datenbank oder echten Nachrichtenversand. Der Rollenwechsel im selben Tab ist eine Vorschau der Sichtbarkeit und bietet keine Zugriffskontrolle für echte Personen. Eingaben bleiben je Demo in der Sitzung. Die Fotovorschau verfällt beim Neuladen. Exportierte Notizen sind persönliche Dateien. Dieses Repository ist öffentlich, daher gehören private Antworten, Kontaktdaten und Schlüssel nicht hinein.
