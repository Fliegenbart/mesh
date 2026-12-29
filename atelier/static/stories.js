"use strict";
const interests = {
  bauen: [
    "Dinge bauen",
    /radio|prototyp|app\b|produkt|test|bau[et]|design|entwick|programm|erfind|software|techni|gerät|bedien|werkzeug|ausprobier|webseite/i,
  ],
  daten: [
    "Daten & Forschung",
    /daten|zahlen|virus|wissenschaft|analyse|messung|prognose|forecast|modell|vorhersag|forsch|zeitreih|statistik|diagramm|method|validier/i,
  ],
  menschen: [
    "Menschen verbinden",
    /vernetz|verbinde|kennenlern|kontakt|netzwerk|empfehl|gemeinschaft|kennen|vorstellen|gruppe|nachbarschaft/i,
  ],
  wege: [
    "Neue Arbeit",
    /geld|unternehmen|selbstständig|beruf|stärke|fähigkeiten|neuorient|job|arbeit|bewerb|stelle\b|anrufen|zutrauen|freiberuf|geschäft/i,
  ],
  handwerk: [
    "Handwerk",
    /fahrr|räd|werkstatt|repar|tischler|schreiner|werkzeug|teil|holz|raum\b|räume|handwerk/i,
  ],
  kultur: [
    "Musik & Kultur",
    /musik|kunst|klang|orgel|instrument|tanz|gitarre|theater|konzert|band\b|chor|kultur|lied/i,
  ],
  sprache: [
    "Sprache & Lernen",
    /lese|text|lehre|brief|schreib|kompliziert|erklär|buch|lernen|schule|unterricht|kind|stimm|sprache|zeitung/i,
  ],
  alltag: [
    "Alltag & Teilhabe",
    /barriere|rollstuhl|pflege|alltag|strecke|route|senior|stadt|eltern|familie|vater|großeltern|mutter|inklus/i,
  ],
};
const stories = [
  {
    id: "radio",
    who: 0,
    art: 0,
    tags: ["bauen", "alltag", "menschen"],
    title: "Ein Radio, auf dem nur die Enkel senden",
    body: "Mein Vater ist 78 und hört jeden Morgen Radio. Die Sprachnachrichten seiner Enkel öffnet er fast nie. Also habe ich ihm einen Empfänger mit einem einzigen Knopf gebaut.",
    ask: "Wie finde ich heraus, ob er ohne meine Hilfe damit klarkommt?",
    idea: "Leg das Radio dorthin, wo sein altes steht. Lass ihn morgens allein damit und frag erst beim Frühstück, was er gehört hat.",
    next: "Heute Morgen kam eine Antwort",
    news: "Mein Vater hat das Radio ganz allein eingeschaltet. Danach rief er an und fragte, wo er drücken muss, damit die Kinder ihn auch hören. An die andere Richtung hatte ich gar nicht gedacht.",
    again:
      "Wie würdet ihr eine Antwort aufnehmen, ohne einen zweiten Knopf einzubauen?",
    bridge: [6, 3],
    result:
      "Bei der ersten gemeinsamen Probe hat ein Kind ein Rätsel aufgenommen. Die Großeltern sollen die Lösung zurückfunken.",
    role: "Geräte mit Menschen im Alltag erproben",
    match:
      "Ein Nachbarschaftshaus sucht jemanden, der mit fünf älteren Menschen einen einfachen Audioplayer ausprobiert.",
    why: "Ein unfertiges Gerät braucht einen ersten Alltagstest.",
  },
  {
    id: "zahlen",
    who: 2,
    art: 3,
    tags: ["daten", "bauen"],
    title: "Ist meine Prognose besser als Raten?",
    body: "Ich versuche vorherzusagen, wie viele Menschen morgen in die Stadtbibliothek kommen. Die Kurve sieht verdächtig gut aus. Inzwischen traue ich ihr selbst nicht mehr.",
    ask: "Gegen welchen einfachen Vergleich würdet ihr das Modell antreten lassen?",
    idea: "Nimm erst einmal denselben Wochentag der Vorwoche. Vergleiche beide Vorhersagen nur mit Tagen, die beim Erstellen noch in der Zukunft lagen.",
    next: "Der unscheinbare Vergleich hat gewonnen",
    news: "An normalen Tagen war „genau wie letzten Dienstag“ kaum zu schlagen. Ausgerechnet in den Ferien macht das Modell einen Unterschied. Jetzt schaue ich mir nur noch diese Wochen an.",
    again:
      "Wie viele Ferienwochen würdet ihr für einen fairen Vergleich zurückhalten?",
    bridge: [7, 1],
    result:
      "Im Gespräch kam heraus, dass die Schließtage in zwei Kalendern unterschiedlich eingetragen waren. Wir haben die Daten neu sortiert.",
    role: "Prognosen kritisch prüfen",
    match:
      "Eine kleine Bibliothek sucht einen zweiten Blick auf ihren Test zur Besucherplanung. Der Auftrag umfasst einen halben Tag und einen kurzen Prüfbericht.",
    why: "Hier braucht jemand ein Urteil über die Qualität einer Vorhersage.",
  },
  {
    id: "werk",
    who: 4,
    art: 2,
    tags: ["handwerk", "menschen", "alltag"],
    title: "Sechzehn Fahrräder und kein Zuhause",
    body: "Im Keller unserer Schule stehen ausrangierte Fahrräder. Vier Kinder haben schon angefangen, sie zu reparieren. Im Januar müssen wir aus dem Keller raus.",
    ask: "Wo könnten wir an zwei Samstagen im Monat eine Werkstatt aufbauen?",
    idea: "Frag die Berufsschule, ob ihr am Samstag an zwei Werkbänke dürft. Biete an, dass die Kinder danach einen kleinen Reparaturkurs für Eltern geben.",
    next: "Am Samstag geht die Tür auf",
    news: "Die alte Tischlerei hat uns einen Schlüssel gegeben. Auf der Rückseite des Anhängers steht noch „Lehrlinge“. Die ersten vier Kinder haben sich schon eingetragen.",
    again: "Welche Reparatur kann ein Kind in einer Stunde selbst lernen?",
    bridge: [7, 3],
    result:
      "Aus der Vorstellung ist ein erster Werkstatttag geworden. Drei Fahrräder fahren wieder.",
    role: "Lokale Projekte ins Rollen bringen",
    match:
      "Ein Stadtteilverein sucht eine Person, die eine offene Werkstatt für Jugendliche mit aufbaut.",
    why: "Hier könnte eine einzige Bekanntschaft ein praktisches Problem lösen.",
  },
  {
    id: "orgel",
    who: 1,
    art: 1,
    tags: ["kultur", "handwerk", "daten"],
    title: "Kann man Regen hören, bevor er fällt?",
    body: "Ich restauriere Kirchenorgeln. An manchen Tagen verstimmt sich eine bestimmte Pfeife vor einem Wetterumschwung. Seit dem Frühjahr schreibe ich Tonhöhe und Luftfeuchtigkeit auf.",
    ask: "Wie trenne ich einen echten Zusammenhang vom Zufall?",
    idea: "Zeichne Temperatur und Feuchte zur gleichen Uhrzeit auf. Nimm eine zweite, unauffällige Pfeife als Vergleich dazu.",
    next: "Die zweite Pfeife war der Schlüssel",
    news: "Die zweite Pfeife blieb stabil. Bei der ersten fiel uns ein Luftzug aus einem alten Fenster auf. Diesen Winter messen wir direkt dort weiter.",
    again: "Wie lässt sich der Luftzug über Nacht messen?",
    bridge: [2, 7],
    result:
      "Zum ersten Mal sitzen Orgelbau und Datenanalyse nebeneinander auf der Empore. Wir haben eine zweite Messreihe angefangen.",
    role: "Wissen zwischen Fachgebieten übertragen",
    match:
      "Für ein Kulturprojekt soll eine kleine Messreihe aus dem Orgelbau verständlich aufbereitet werden.",
    why: "Eine seltene Verbindung zwischen Handwerk und Daten.",
  },
  {
    id: "wechsel",
    who: 5,
    tags: ["wege", "sprache", "menschen"],
    title: "Was habe ich eigentlich die ganze Zeit gemacht?",
    body: "Zwölf Jahre lang habe ich Angebote für eine Agentur geschrieben. Heute übernimmt das oft eine KI. Gestern sagte eine Kollegin, sie vermisse die halbe Stunde mit mir vor dem Schreiben.",
    ask: "Wie finde ich heraus, was in dieser halben Stunde so wertvoll war?",
    idea: "Bitte sie, eine konkrete halbe Stunde nachzuerzählen. Was war vorher unklar, welche deiner Fragen hat geholfen und was konnte sie danach entscheiden?",
    next: "„Du hast uns immer die falsche Frage ausgeredet.“",
    news: "Das hat meine Kollegin wortwörtlich gesagt. Gestern habe ich zum ersten Mal eine Stunde zur Auftragsklärung angeboten. Ohne ein einziges Angebot zu schreiben.",
    again:
      "Wie würdest du so eine Stunde jemandem beschreiben, der mich nicht kennt?",
    bridge: [8, 6],
    result:
      "Aus einem Gespräch ist eine Einladung für eine erste moderierte Auftragsklärung geworden.",
    role: "Andere bei beruflichen Entscheidungen begleiten",
    match:
      "Eine Genossenschaft sucht Begleitung für einen Abend über berufliche Veränderungen durch KI.",
    why: "Der Wert einer Fähigkeit wird hier erst in einer konkreten Erinnerung sichtbar.",
  },
  {
    id: "brief",
    who: 8,
    tags: ["sprache", "alltag"],
    title: "Ein Brief, nach dem man weiß, was zu tun ist",
    body: "Ich helfe beim Übersetzen von Behördenbriefen. Die Sätze sind inzwischen kurz. Trotzdem fragen viele Leute, was sie jetzt als Erstes tun sollen.",
    ask: "Wie würdet ihr testen, ob der neue Brief wirklich hilft?",
    idea: "Bitte jemanden, den nächsten Schritt direkt vorzumachen. Beobachte, an welcher Stelle die Person wieder im Brief nachsehen muss.",
    next: "Der Stift lag schon bereit",
    news: "Die erste Leserin suchte nach einer Unterschrift. Dabei musste sie gar nichts unterschreiben. Jetzt steht das gleich im ersten Satz.",
    again: "Woran erkennt ihr, welche Information noch fehlt?",
    bridge: [6, 5],
    result:
      "Beim gemeinsamen Lesetest haben wir aus drei Absätzen eine Karte mit zwei Schritten gemacht.",
    role: "Komplizierte Inhalte verständlich machen",
    match:
      "Eine Beratungsstelle möchte ihre ersten drei Briefe mit Betroffenen testen und sucht dafür eine Moderation.",
    why: "Gefragt ist ein verständlicher nächster Schritt.",
  },
  {
    id: "wege",
    who: 7,
    tags: ["alltag", "bauen", "daten"],
    title: "Die kürzeste Strecke ist nicht immer die beste",
    body: "Unsere Karte schlägt für den Weg zum Bahnhof eine Abkürzung vor. Mit dem Rollstuhl landet man dort auf Kopfsteinpflaster. Wir möchten die Strecke zusammen mit den Menschen prüfen, die sie täglich fahren.",
    ask: "Welches Detail müsste unbedingt auf so einer Karte stehen?",
    idea: "Zeigt pro Abschnitt, wann er zuletzt vor Ort geprüft wurde, und lasst die Menschen die schwierigste Stelle markieren.",
    next: "Auf der Karte fehlte die Pause",
    news: "Auf der ersten gemeinsamen Fahrt haben wir die Sitzbänke markiert. Der etwas längere Weg hatte drei davon. Den hätten alle in der Gruppe gewählt.",
    again: "Wie könnte man Pausen bei der Routenwahl einplanen?",
    bridge: [6, 4],
    result:
      "Mit der neuen Begleitung haben wir eine zweite Route getestet und zwei fehlende Bordsteinabsenkungen eingetragen.",
    role: "Alltagsbarrieren gemeinsam sichtbar machen",
    match:
      "Eine Initiative sucht für einen Nachmittag Menschen, die mit ihr einen Stadtplan auf Barrieren prüfen.",
    why: "Ein Außenblick macht hier einen Unterschied im Alltag.",
  },
  {
    id: "klang",
    who: 3,
    tags: ["kultur", "sprache", "menschen"],
    title: "Wie klingt ein Schulweg?",
    body: "Meine Klasse sammelt Geräusche für eine Radiosendung. Ein Kind hat den Moment aufgenommen, in dem seine Mutter das Fenster öffnet und ihm hinterherruft. Jetzt wollen wir daraus eine kleine Hörkarte machen.",
    ask: "Wie können wir diese Geräusche teilen, ohne Wohnorte zu verraten?",
    idea: "Ordnet die Aufnahmen nach Tageszeit statt nach Adresse. Lasst die Kinder entscheiden, was nur im Klassenzimmer zu hören ist.",
    next: "Eine Karte ganz ohne Straßen",
    news: "Wir haben die Geräusche an einer Wäscheleine von sieben bis acht Uhr aufgehängt. Die Großeltern haben drei Aufnahmen sofort erkannt.",
    again: "Welche Geräusche würdet ihr für den Rückweg sammeln?",
    bridge: [0, 8],
    result:
      "Wir haben uns auf eine erste Hörprobe für Familien in der Aula verabredet.",
    role: "Kreative Formate für Gruppen entwickeln",
    match:
      "Ein kleines Radiostudio sucht jemanden für einen Workshop mit Kindern und ihren Großeltern.",
    why: "Eine offene Frage verbindet Menschen aus ganz unterschiedlichen Generationen.",
  },
];
const storyById = Object.fromEntries(stories.map((s) => [s.id, s]));
