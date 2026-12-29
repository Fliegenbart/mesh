# Laufzeitbefunde

**Freigabe für eine lokale Vorführung mit Testdaten.** Ein echter Gast kann antworten. Die persönliche Ansicht liest seine Antwort aus SQLite. Eine dritte Person kann eine gegenseitige Vorstellung annehmen. Tests arbeiteten ausschließlich mit synthetischen Inhalten. Ein Mehrpersonenbetrieb über das öffentliche Netz ist nicht freigegeben.

## Vergleich

Vergleich im selben Chromium, je elf neue Browserkontexte mit 390 × 844 Pixeln, HTTP auf dem Mac ohne Drosselung. Vorher ist der erste Besuch unter prototypes/Mesh-Anfang.html. Nachher ist der Einstieg des neuen lokalen Dienstes. [Vorher](bilder/before.png) und [nachher](bilder/after.png). [Messreihe](Lauf.txt). Automatisierte Beobachtungen, keine Nutzerzeiten.

|Messung, Median|Vorher|Nachher|Ziel für den lokalen Mobiltest|
|---|---:|---:|---:|
|Erste sichtbare Inhalte, FCP|36 ms|28 ms|unter 100 ms|
|Ende des Ladeereignisses|18,7 ms|14,6 ms|unter 100 ms|
|Kodierte Antwortkörper einschließlich Ressourcen|104.362 B|56.053 B|unter 90.000 B|
|DOM-Elemente|3.937|79|unter 300|

Die ungefähr 46,3 % geringere Datenmenge gilt für den mobilen Start. Dort nutzt Mesh ein kleineres WebP und komprimierte Textressourcen. Große Ansichten laden die umfangreichere Illustration. Eine detaillierte SVG-Landschaft der älteren Demo erklärte einen Großteil der DOM-Elemente. Der neue Prozess hat einen anderen Funktionsumfang und einen eigenen Server. Die Werte isolieren keine einzelne Optimierung. Das Ladeereignis kann vor dem ersten Paint liegen. Keine Aussagen zu Mobilfunk, Batterieverbrauch oder realen Geräten.

## Was tatsächlich geprüft wurde

|Ablauf|Ergebnis|
|---|---|
|Vollständiger Browserweg in drei getrennten Kontexten|Chromium mit 320, 360, 390, 820 und 1366 Pixeln. WebKit mit 390 und 1280 Pixeln. Alle sieben Durchläufe erfolgreich. Frage, zweite Meinung, Vermittlung, zwei Zustimmungen, Kontakt, Rückblick, Profil, Export, Ablegen, Wiederherstellen und gesperrter Erstlink.|
|Zustellung und Freigabe|Der zweite Kontakt erhielt vor seiner Zusage weder die Frage, den Namen des Gastes noch die Adresse der ersten Person. Die erste Seite erhielt den Kontakt erst nach zweiter Zusage. Rückblick kam über den separaten Beleg zurück. Absage, fremder Schlüssel und zweites beanspruchendes Gerät wurden geprüft.|
|Datenverlust|Antwort im Browser abgeschickt, HTTP-Antwort nach erfolgreichem Serverzugriff verworfen. Wiederholung ergab eine Nachricht. Gasttab nach dem Schreiben vor der Anzeige geschlossen, Text in anderer Sitzung gelesen. Nach Prozessneustart identische Detailantwort. Kein Stromausfall während eines Dateisystemschreibens simuliert.|
|Störungen|Offline während der Erstellung, erneut online, 6,5-s-Timeout mit Wiederholung, fehlende Illustration mit Textexport, blockierter Browserspeicher, abgelaufene Einladung, Leertext, Überlänge, wörtliche spitze Klammern und 1.800/600 Zeichen bestanden.|
|Widersprüchliche Änderungen|Zwei Tabs mit gleichem Profil erhalten einen Versionskonflikt. Vergleich bleibt nach Neuladen bestehen. Auswahl des gespeicherten Standes bewahrt ihn. Ein verworfener Gedanke verschwindet auch aus der Rückgängig-Kopie.|
|Nachweis der Ausgabe|Heruntergeladener Text mit erwarteter Zeichenfolge verglichen. PNG geöffnet, 1080 × 1350 Pixel, eigene Formulierung, keine automatischen Gastnamen oder Rohnotiz. Karte und Profil getrennt. Satzauswahl und vergrößerte Vorschau im Wiederholungstest.|
|Wiederholung|100 echte UI-Einladungen über den Weg zur Stärke mit anschließendem Auslesen aller 100 Einträge. Erste 169 ms, hundertste 102 ms, Median 101 ms, p95 104 ms. Reduzierte Bewegung, keine Lesezeit. 15 parallele Schreibversuche mit demselben Schlüssel erzeugten genau eine Antwort.|
|Lokale Last|100 HTTP-Erstellungen mit SQLite, Median 0,58 ms und p95 0,76 ms. Eine Liste mit 1.000 synthetischen Fragen einschließlich JSON-Übertragung und Dekodierung benötigte 6,7 ms. Kein verteiltes Lastprofil. Oberfläche zeigt zunächst 20.|
|Zugänglichkeit|Die Tastaturstrecke vom Fremdbild über Gastantwort und Rückgabe bis zur angekommenen Antwort funktionierte. Keine von axe-core gemeldete Verletzung im geprüften WCAG-A/AA-Teilsatz über neun Zustände. Für diesen separaten Lauf wurde die Inhaltsrichtlinie im Testbrowser für das Prüfskript übergangen. Die anderen sieben Läufe nutzten die normale Richtlinie. Keine Zertifizierung.|
|Bildgrößen|Startseite zwischen 320 und 1.920 px in zwölf Breiten ohne horizontalen Überlauf. Bei 200 % Schriftgröße auf 390 px blieb die Breite 390 px. [Safari im iPhone-17-Simulator](bilder/iPhone2.png) auf einer Zwischenfassung visuell geprüft. Kein realer iPhone-Test.|

## Grenzen

Die Testumgebung umfasst kein Konto, keine produktive Identitätsprüfung und keine unabhängige Sicherheitsprüfung. Die Einführung schützt vor versehentlich weitergegebenen Texten, aber ein weitergereichter Link kann von der falschen Person zuerst geöffnet werden. Zwei berechtigte Sitzungen garantieren keine zwei verschiedenen Menschen. Es gibt keine Sperre anderer Tabs bei Geräteübergabe. Der Server speichert die Inhalte lokal im Klartext. Keine Garantie für die Unwiderruflichkeit der Löschung in Betriebssystem-Backups. Ein abgelaufener Zugang beendet neue Eingaben, die Historie bleibt bis zum Löschen.

Der WLAN-Modus ist optional. Die reale Übertragung über ein zweites physisches Gerät und das Scannen des QR-Codes wurden nicht getestet. Kein Internetbetrieb, keine automatische Nachricht, kein KI-Dienst, kein Synchronisieren zwischen Macs. Lokale Regeln können inhaltlich danebenliegen. Die vorgeschlagenen Formulierungen sind ausdrücklich editierbar. Die Prüfung umfasst weder repräsentative Menschen noch Screenreader-Nutzung, Betrieb über Monate, kommerzielle Nachfrage oder einen wissenschaftlich validierten Kompetenztest.

## Letzter Kontrolllauf

Auf dem 1280 × 720 großen Bildschirm lag der zweite Einstieg zunächst unter dem sichtbaren Rand. Die endgültige [Laptopansicht](bilder/Laptop.png) zeigt „Wie siehst du mich?“ vollständig von y = 602 bis 683. Der Tastatursprung zum Hauptinhalt blieb im Profil. Nach dieser Anpassung haben Chromium bei 390 und 1280 und WebKit bei 390 Pixeln den kompletten Ablauf erneut bestanden, ebenso der Störungstest. Die Vergleichstabelle verwendet die letzte Messreihe auf Port 43852. Die vollständige Breitenmatrix und der axe-Durchgang stammen aus dem vorherigen Kontrolllauf. Der Film wurde vor der Anpassung für flache Laptops im mobilen Layout aufgenommen.
