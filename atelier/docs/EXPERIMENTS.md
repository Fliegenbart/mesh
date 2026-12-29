# Entscheidungen und Experimente

## Drei Wege vor der Integration

|Versuch|Tatsächliche Interaktion|Befund im Test|
|---|---|---|
|[A · Vertrauliche Frage](bilder/a.png) → [Ergebnis](bilder/a2.png)|Das bestehende Gespräch beginnt mit einem direkten Entwurf. Die erste Aussage und die Bitte werden getrennt.|5 sichtbare Bedienelemente, 39 ms. Beim Radio blieb die Scham im zweiten Satz außen vor. Bei Namen im ersten Satz versagte das Prinzip.|
|[B · Notizzettel](bilder/b.png) → [Ergebnis](bilder/b2.png)|Ein Feld, eine Aktion, die den kompletten Text weiterverwenden würde.|2 Elemente, 39 ms. Der private Nachsatz stand im teilbaren Text. Das einfache Modell ist für offene Inhalte brauchbar, für vertrauliche Vorhaben zu riskant.|
|[C · Umdrehen](bilder/c.png) → [Ergebnis](bilder/c2.png)|Die andere Person formuliert zuerst. Satz verdecken, Gerät zurückgeben, Satz zeigen.|1 Element am Einstieg, 87 ms mit zusätzlichem Rollenwechsel. Im Raum besonders direkt, allein ohne Wert. Die finale App trennt zusätzlich die Zugänge.|

Die drei Varianten sind in lab/index.html mit den Parametern ?a, ?b, ?c lauffähig. Zeiten sind Playwright-Wandzeiten für Befüllen und Betätigen nach Seitenaufbau. Kein Mensch hat die Sätze in dieser Zeit geschrieben. Der eingebaute Notizzettel mit 90 Zeichen und Alles-Auswählen dauerte automatisiert 13 ms und behielt die vertrauliche Passage bei. Für bloßes Festhalten gewinnt die Notiz. Ein ehrlicher Vergleich mit echter Kommunikation und Wartezeiten fehlt.

In der Bestfassung trifft die Frage sofort auf einen Editor. Es gibt keinen Willkommensbildschirm, keine Eingabe des eigenen Namens, keine vier Pflichtantworten vor der ersten Frage. „Wie siehst du mich?“ funktioniert auch ganz ohne eigenen Rohtext. Kontaktwahl kommt erst bei Interesse, der Rückblick erst nach einer Antwort, die Profilarbeit erst mit eigenem Anlass. Die Kombination aus A und C erhält die soziale Idee. Die anfangs erwogene Übernahme des ersten Satzes wurde verworfen. Konkrete Fragen und der Kontext werden jetzt separat angeboten. Beratung aus bloßen Tätigkeitswörtern und eine öffentliche Rangfolge entfallen.

## Zehn Ideen für den besonderen Moment

Skala 1 bis 5. N Nutzen, Ü Überraschung, T technische Machbarkeit, E Einfachheit, R wiederkehrender Wert, D Differenzierung, W wirtschaftliche Chance, V Vorführbarkeit, K geringe Zusatzkomplexität. Eigene Entwurfsurteile, kein Marktbeleg.

|Idee|N|Ü|T|E|R|D|W|V|K|Entscheidung|
|---|---|---|---|---|---|---|---|---|---|---|
|Gerät weiterreichen und mit einem Angebot zurückbekommen|5|5|5|5|4|5|4|5|4|C, als echter Gastwechsel umgesetzt|
|Aus einer Beobachtung eine mitnehmbare Karte machen|5|5|5|5|4|4|4|5|4|Bildvorschau und PNG umgesetzt|
|Mehrere Stimmen auf ein geteiltes Wort auffalten|4|5|5|5|4|4|3|5|5|Zwei echte Testantworten mit markierten Fundstellen|
|Freiwilliger Rückblick über denselben Rücklink|5|4|5|4|5|4|3|4|4|Umgesetzt|
|Ein Satz aus der privaten Notiz statt Volltext|5|3|5|4|4|3|3|5|5|A, danach ausdrückliche Auswahl|
|Anlass statt Kontakt auf Verdacht|5|4|4|3|4|4|4|4|3|Zwei Zusagen und gesonderter Zweitlink|
|Ein Gespräch mit zwei Branchen parallel|3|4|3|2|3|4|3|3|2|Kein verlässlicher Kreis zum Start|
|Automatischer Wochenbrief|2|2|4|3|3|1|2|2|2|Erzeugt Druck und braucht Versand|
|Angebote aus Kalendereinträgen ableiten|3|3|2|2|3|3|3|3|1|Unverhältnismäßiger Zugriff|
|Öffentliches Verzeichnis gegenseitiger Empfehlungen|3|2|3|2|3|1|4|3|1|Zu viel Selbstdarstellung|

Die drei stärksten Ideen wurden als getrennte Interaktionen getestet. Der Gastwechsel ist bereits in C isoliert. Die Kartenvorschau lässt sich ohne Gast mit eigenem Profiltext öffnen. Die Wortansicht wird nur aus den tatsächlichen Antworten auf eine Frage erzeugt. [Zwei Fundstellen](bilder/echo.png) und [exportierte Karte](bilder/Filmkarte.png). Das gemeinsame Wort ist eine Lesestelle. Zwei Einträge müssen nicht von unterschiedlichen Menschen stammen. Es gibt keine automatische Feststellung einer Eigenschaft.

## Rollen und Grenzen

- Der unabhängige Erstversuch mit einem Routenplaner verlief im alten Erstbesuch über vier Fragen und die unpassende Empfehlung zur Prognose. Für eine externe Stimme mussten Antworten selbst übertragen werden. Der zweite Versuch mit identischem Prüfer und neuem Ziel im Café ergab eine heruntergeladene Beschreibung eines Moderationsangebots. Dazwischen gab es weder Anmeldung noch einen öffentlichen Beitrag. Die beiden Ziele sind verschieden, deshalb kein kausaler Zeitvergleich. Beide Personen wurden simuliert.
- Die einhändige Annäherung bestand aus Touch-Eingaben, kleinen Viewports und einem Safari-Sichttest. Bei 390 px hatte der alte Zwischenstand die wichtigste Gastaktion unterhalb des leeren Eingangs. Jetzt steht sie davor. Auf einer langen Seite kann weiterhin Scrollen nötig sein. Kein Test tatsächlicher Daumenreichweite oder realer Ablenkung.
- Die hundertste Einladung, der Verbindungsabbruch, das unmittelbare Schließen und die unabhängige Kontrolle der Exporte sind in [TEST_RESULTS.md](TEST_RESULTS.md) dokumentiert. Die stumme Zehnsekundensequenz zeigt den tatsächlichen Bildschirmablauf mit synthetischer Eingabe, leicht beschleunigt, mit angehängtem Originalexport. Sie belegt keine menschliche Verstehenszeit.
- Zeitdruck und geringe Vorkenntnisse sprechen für die Abkürzung über eine vorformulierte Frage. Für routinierte Nutzer gibt es Suche ab sechs Einträgen, Strg/⌘ + Eingabe im Editor, wiederverwendbare Fragen und das Dateiformat TXT. Für Skeptiker bleiben Quelle und Vorschlag nebeneinander. Tastatur und Schriftvergrößerung wurden geprüft, VoiceOver und ein körperlich älteres Gerät nicht. Eine abgelaufene Einladung wurde technisch simuliert, die Wiederkehr eines Menschen nach sechs Monaten nicht.
