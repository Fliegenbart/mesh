export const people = {
  michael: [
    0,
    "Michael Berger",
    "Kreativdirektor",
    "Köln",
    "Ich habe eine Schublade voller abgelehnter Ideen. Manche finde ich heute noch besser als die Kampagnen, die wir gemacht haben.",
    "Die Frage, was von einem Beruf bleibt, wenn die Werkzeuge ihn verändern.",
  ],
  katja: [
    1,
    "Katja Aydin",
    "Wissenschaftsjournalistin",
    "Berlin",
    "Ich sammle Fragen, für die mir auf Anhieb zwei Menschen einfallen, die sich kennenlernen sollten.",
    "Katja kennt dich aus einer Diskussion über Vorhersagen. Sie hat eine Idee, mit wem du darüber sprechen könntest.",
  ],
  lea: [
    2,
    "Lea Vogt",
    "Lehrerin",
    "Bremen",
    "Ich versuche herauszufinden, wie Kinder wieder gern lesen. Manchmal sitzen wir einfach zehn Minuten lang in der Bücherei und hören zu.",
    "Ihr habt euch über die erste Zeile eines Arbeitsblatts unterhalten. Lea hat sich wieder gemeldet.",
  ],
  juri: [
    3,
    "Juri Mertens",
    "Geschäftsführer · Elbwerk",
    "Hamburg",
    "Wir sind 34 Menschen. Drei von uns haben unabhängig voneinander dieselbe Idee automatisiert. Jetzt müssen wir miteinander reden.",
    "Juri sucht jemanden, der mit seinem Team eine schwierige Entscheidung vorbereitet.",
  ],
  jan: [
    4,
    "Jan de Wit",
    "Epidemiologe",
    "Utrecht",
    "Am liebsten lasse ich die einfache Erklärung gegen die komplizierte antreten. Sonntags repariere ich alte Radios.",
    "Katja hat euch zusammengebracht, weil ihr beide wissen wollt, wann eine Vorhersage wirklich hilft.",
  ],
  hanna: [
    5,
    "Hanna Stern",
    "Bühnenbildnerin",
    "Wien",
    "Ich baue Orte, an denen sich Menschen für zwei Stunden in eine andere Welt versetzen können.",
    "Du denkst darüber nach, wie man durch komplizierte Dokumente findet. Hanna entwirft Wege durch ein Theater. Beide beschäftigt die erste falsche Abzweigung.",
  ],
  noah: [
    6,
    "Noah Vidal",
    "Tontechniker",
    "Paris",
    "Mich interessieren die Geräusche an Orten, die demnächst verschwinden. Vor allem die eine Minute, bevor ein Konzert anfängt.",
    "Was du in Daten suchst, hört Noah in Tonaufnahmen. Wann zeigt sich zum ersten Mal eine Veränderung?",
  ],
  mina: [
    7,
    "Mina Park",
    "Produktdesignerin",
    "Hamburg",
    "Ich entwerfe Alltagsgegenstände für Menschen, die keine Lust haben, eine Anleitung zu lesen.",
    "Mit dir würde Mina gern den einen Moment finden, in dem eine Bedienung unverständlich wird.",
  ],
  david: [8, "David Kern", "Dein Profil", "Hamburg", "", ""],
};
export const first = (id) => people[id][1].split(" ")[0];
export const stories = [
  {
    id: "michael",
    person: "michael",
    topic: "Arbeit",
    time: "vor 18 Min.",
    body: "Gestern habe ich eine ganze Kampagne mit KI gebaut. Besser als das, was mein Team früher in zwei Wochen geschafft hat. Ich weiß gerade nicht, ob ich mich freuen soll oder ob ich meinen Beruf verloren habe.",
    art: "office",
    hint: "Wie ging es dir, als du das erste Mal so etwas erlebt hast?",
    note: "Ich habe nach dem Abend unsere jüngste Texterin gefragt, auf welches Motiv sie wetten würde. Sie hat alle weggelegt. „So redet mein Vater nicht.“ Dann hat sie ihn angerufen. Diese zehn Minuten haben die Kampagne gerettet.",
  },
  {
    id: "hanna",
    person: "hanna",
    topic: "Gestaltung",
    time: "vor 36 Min.",
    body: "Wir spielen in einem alten Kaufhaus. Gestern ist bei der Probe das halbe Publikum im falschen Stock gelandet. Kennt jemand einen Trick, wie man 80 Leute durch ein Gebäude führt, ohne überall Pfeile hinzukleben?",
    hint: "Woran orientierst du dich, wenn du zum ersten Mal irgendwo bist?",
    note: "Wir haben das Licht auf der richtigen Treppe zwei Sekunden früher angemacht. Die ersten fünf sind abgebogen, die anderen hinterher. Diesmal haben alle die Vorstellung gesehen.",
  },
  {
    id: "noah",
    person: "noah",
    topic: "Neugier",
    time: "vor 1 Std.",
    body: "Die kleine Werkstatt meines Vaters macht am Freitag zu. Ich möchte das Geräusch mitnehmen, das die Tür seit 40 Jahren macht. Welches Geräusch würdest du aus deiner Kindheit aufheben?",
    hint: "Welches Geräusch hast du sofort im Ohr?",
    note: "Jetzt haben wir das Knarzen der Tür. Ganz leise dahinter hört man meinen Vater „Na, du?“ sagen. Das ist der Teil, den ich aufheben wollte.",
  },
  {
    id: "mina",
    person: "mina",
    topic: "Gestaltung",
    time: "vor 2 Std.",
    body: "Mein Vater findet die Sender an seinem neuen Radio nicht mehr. Ich habe ihm einen einzigen großen Drehknopf gebaut. Wer hätte zehn Minuten und wäre bereit, sich von meinem Prototyp irritieren zu lassen?",
    hint: "Was würdest du als Erstes ausprobieren?",
    note: "Die wichtigste Änderung war ein leises Klicken beim Drehen. Mein Vater hört jetzt wieder die Sportschau.",
  },
  {
    id: "katja",
    person: "katja",
    topic: "Neugier",
    time: "gestern",
    body: "Wofür haben dich andere Menschen angerufen, lange bevor du wusstest, dass man damit Geld verdienen kann?",
    hint: "Woran erinnerst du dich?",
    note: "Ich habe meinen Bruder gefragt. Er hat gesagt, er ruft mich an, wenn zwei Leute sich unbedingt kennenlernen sollten und keiner sich traut. Damit hätte ich nie gerechnet.",
  },
];
export const introTopics = [
  "Ein neuer Blick auf kreative Arbeit",
  "Wege durch unbekannte Räume",
  "Erinnerungen und Klang",
  "Einfachere Bedienung im Alltag",
  "Was andere in uns sehen",
  "Eine offene Frage",
];
export const demoNote =
  "Ich habe mit KI einen Kino-Forecast gebaut. Inzwischen kann ich selbst nicht mehr einschätzen, ob der was taugt. Bei LinkedIn würde ich mich nie trauen, das zu fragen.";
export const dilemmas = [
  {
    id: "forecast",
    title: "Mein Kino-Forecast",
    text: demoNote,
    q: "Du hast schon etwas gebaut. Was würdest du lieber hören als ein freundliches „Sieht gut aus“?",
    answers: [
      "Wo ich mich selbst täusche.",
      "Ob jemand damit wirklich etwas anfangen kann.",
      "Ich möchte erst mal über den Zweifel sprechen.",
    ],
    follow: [
      "Stell dir vor, du sitzt mit jemandem vor zwei Kurven. Was müsste passieren, damit du deinen eigenen Ansatz wieder verwirfst?",
      "Wer müsste morgen eine andere Entscheidung treffen können, damit der Forecast für dich einen Sinn hat?",
      "Wessen Urteil macht dir gerade mehr Sorgen – das der Fachleute oder das der Menschen, die dich gut kennen?",
    ],
    next: [
      "Eine ganz einfache Vorhersage ist genauso gut.",
      "Eine Kinoleiterin, die ihre Vorstellungen plant.",
      "Ich will nicht, dass die Leute über mich lachen.",
    ],
    person: "katja",
    angle: "einen unabhängigen Blick auf eine Vorhersage",
    pub: "Ich habe einen Kino-Forecast gebaut und stecke zu tief drin. Wer würde mit mir nach dem Punkt suchen, an dem ich mich selbst täusche?",
    truth: "Du willst deine Idee aufs Spiel setzen.",
    detail:
      "Beim Arbeitsblatt wolltest du wissen, wo die Kinder aufhören zu lesen. Beim Forecast fragst du, wann eine einfache Kurve deine Idee schlägt. Zweimal hast du den Punkt gesucht, an dem die Wirklichkeit dir widersprechen kann. Ist das etwas, wofür man dich fragen darf?",
    draft:
      "Ich baue frühe Prototypen und entwickle mit Fachleuten einfache Tests, an denen auch meine eigene Idee scheitern darf.",
  },
  {
    id: "change",
    title: "Mein Beruf verändert sich",
    text: "Ich habe jahrelang davon gelebt, Kampagnen zu schreiben. Seit KI das in Minuten erledigt, fehlt mir der Stolz auf meine Arbeit.",
    q: "Was war früher der Moment an einem guten Arbeitstag, von dem du zu Hause noch erzählen wolltest?",
    answers: [
      "Wenn jemand sich endlich verstanden fühlte.",
      "Wenn wir eine mutige Idee durchbekommen haben.",
      "Mir fehlt gerade vor allem mein Team.",
    ],
    follow: [
      "An wen denkst du gerade konkret?",
      "Wann hast du das letzte Mal für eine Idee eingestanden, obwohl andere gezögert haben?",
      "Was ist in eurer gemeinsamen Zeit passiert, das du allein kaum hinkriegst?",
    ],
    next: [
      "An die Kundin, die sich im Text wiedererkannte.",
      "Letzte Woche. Für den Entwurf der jüngsten Kollegin.",
      "Jemand hat meine halbe Idee laut weitergedacht.",
    ],
    person: "michael",
    angle: "ein Gespräch über den eigenen Beruf im Wandel",
    pub: "Wer erlebt gerade, dass KI einen Teil der eigenen Arbeit übernimmt? Ich würde mich gern darüber unterhalten, was euch daran fehlt.",
    truth: "Vielleicht fehlt dir der Mensch am anderen Ende.",
    detail:
      "Eine Maschine kann den Entwurf liefern. Wer ihn wem zumutet und wer für die Entscheidung einsteht, bleibt eine offene Frage. Ist das der Teil deiner Arbeit, den du behalten möchtest?",
    draft:
      "Ich helfe Teams zu entscheiden, welche Idee sie vertreten wollen und wen sie damit tatsächlich erreichen.",
  },
  {
    id: "start",
    title: "Etwas gemeinsam anfangen",
    text: "Ich würde gern einmal im Monat einen großen Tisch aufstellen und Menschen einladen, die sonst nie miteinander reden würden.",
    q: "Wenn am Ende nur zwei Gäste länger bleiben, was würdest du die beiden gern sagen hören?",
    answers: [
      "Das sollten wir zusammen ausprobieren.",
      "Ich dachte, ich bin damit allein.",
      "Wann sehen wir uns wieder?",
    ],
    follow: [
      "Was könnten die beiden noch am selben Abend anfangen?",
      "Wer hat dir selbst schon mal dieses Gefühl genommen?",
      "Wie würde ein zweiter Abend aussehen, für den es dich gar nicht mehr braucht?",
    ],
    next: [
      "Einen ersten Versuch auf einen Bierdeckel malen.",
      "Eine Freundin, die einfach zugehört hat.",
      "Zwei Gäste laden selbst jemanden ein.",
    ],
    person: "katja",
    angle: "eine erste gemeinsame Idee",
    pub: "Ich möchte Menschen an einen Tisch bringen, die sich sonst nie begegnen würden. Wen würdest du gern dabeihaben und warum?",
    truth: "Du denkst in Begegnungen.",
    detail:
      "Vielleicht ist der spannende Teil für dich der Augenblick, in dem die anderen selbst weitermachen. Was entsteht, wenn du den Anfang machst und den Ausgang offen lässt?",
    draft:
      "Ich bringe Menschen mit unterschiedlichen Erfahrungen zusammen und helfe ihnen, den ersten gemeinsamen Versuch zu machen.",
  },
  {
    id: "own",
    title: "Dein Thema",
    text: "",
    q: "Zu welchem Teil davon würdest du gern die ungeschönte Meinung eines anderen Menschen hören?",
    answers: [
      "Ich suche einen ehrlichen Gegencheck.",
      "Ich brauche jemanden zum Mitmachen.",
      "Ich möchte, dass mir erst mal jemand zuhört.",
    ],
    follow: [
      "Stell dir vor, jemand widerspricht dir. Welcher Einwand würde dir wirklich weiterhelfen?",
      "Was wäre das Kleinste, das ihr schon morgen zusammen tun könntet?",
      "Was würdest du erzählen, wenn du dich dafür nicht rechtfertigen müsstest?",
    ],
    next: [
      "Etwas, das ich selbst nicht sehen kann.",
      "Eine halbe Stunde zusammen draufschauen.",
      "Ich weiß es selbst noch nicht.",
    ],
    person: "mina",
    angle: "einen ersten gemeinsamen Versuch",
    pub: "",
    truth: "Was würdest du gern bewahren?",
    detail:
      "Du entscheidest, welche Beobachtung du mitnehmen möchtest. Dein privater Gedanke bleibt hier. Du kannst einen eigenen Satz schreiben oder einfach mit jemandem weiterreden.",
    draft: "",
  },
];
export const evidence = {
  base: {
    title: "Du machst Ideen prüfbar.",
    detail:
      "Bei der Prognose, dem Arbeitsblatt und der Orientierung im Theater taucht dieselbe Frage auf. Woran würdest du erkennen, dass es für jemanden funktioniert?",
    draft:
      "Ich mache aus vagen Ideen kleine, überprüfbare Versuche. Gemeinsam mit Menschen aus der Praxis finde ich heraus, was wirklich hilft.",
  },
  bridge: {
    title: "Du siehst, wer sich kennenlernen sollte.",
    detail:
      "Du hast eine Verbindung vorgeschlagen. Das ist ein eigener Beitrag, auch wenn die beiden ohne dich weitermachen.",
    draft:
      "Ich bringe Menschen aus unterschiedlichen Bereichen zusammen, wenn sie sich bei einer konkreten Frage weiterhelfen können.",
  },
  listen: {
    title: "Du machst Platz für Zweifel.",
    detail:
      "Du hast dir Zeit für die Frage eines anderen genommen. Was davon willst du in deiner Arbeit häufiger tun?",
    draft:
      "Ich begleite Menschen, die über ihre berufliche Zukunft nachdenken, und entwickle mit ihnen einen nächsten Schritt.",
  },
};
export const response = {
  michael:
    "Danke, David. Es tut gerade gut, dass da jemand sitzt, der das nicht sofort lösen will. Ich habe für Freitag zwei Stühle ins Studio gestellt. Kommst du auf einen Kaffee?",
  katja:
    "Schön, von dir zu lesen! Mir fällt da eine Frage für unseren nächsten Abend ein. Welcher Mensch fehlt noch an unserem Tisch?",
  lea: "Ich probiere es in der Parallelklasse noch einmal. Würdest du dir danach die beiden Versionen anschauen?",
  juri: "Danke, David. Bevor wir über drei Tage reden, würde ich dir gern zwei Leute aus dem Team vorstellen. Hättest du am Freitag um zehn zwanzig Minuten?",
  jan: "Danke, David. Lass uns mit einer ganz schlichten Vergleichskurve anfangen. Donnerstag um vier? Ich bringe ein Beispiel mit, bei dem ich selbst danebenlag.",
  hanna:
    "Ich lege dir einen Plan der ersten Etage hin. Magst du mir zeigen, wo du zuerst abbiegen würdest? Die nächste Probe ist am Freitag.",
  noah: "Ich sammle diese kleinen Geschichten. Darf ich dir morgen die erste Aufnahme vorspielen?",
  mina: "Ich zeige dir am Donnerstag gern, woran ich gerade sitze. Zehn Minuten am Telefon?",
};
export const postBy = (id) => stories.find((p) => p.id === id);
export const dayName = ["Heute", "Morgen", "In einer Woche"];
export const dayWord = ["Tag 1", "Tag 2", "Tag 8"];
