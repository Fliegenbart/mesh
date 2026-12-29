const $ = (id) => document.getElementById(id),
  modal = $("dialog");
const esc = (t) =>
  String(t ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const ic = (k) =>
  '<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
  (icons[k] || icons.leaf) +
  "</svg>";
const btn = (label, fn, cls = "btn", icon = "") =>
  "<button " +
  (cls.includes("action last")
    ? 'aria-label="' +
      (cls.includes("on") ? "Nicht mehr folgen" : "Folgen") +
      '" '
    : "") +
  'class="' +
  cls +
  '" type="button" onclick="' +
  esc(fn) +
  '">' +
  (icon ? ic(icon) : "") +
  label +
  "</button>";
const ib = (name, fn, label, cls = "") =>
  '<button type="button" class="bare ' +
  cls +
  '" aria-label="' +
  esc(label) +
  '" title="' +
  esc(label) +
  '" onclick="' +
  esc(fn) +
  '">' +
  ic(name) +
  "</button>";
const link = (t, f) => btn(t + ic("arrow-right"), f, "link");
const tag = (t, i = "lock", c = "") =>
  '<span class="tag ' + c + '">' + ic(i) + t + "</span>";
const people = [
  [
    "Lena Vogt",
    "Produktdesignerin in Hamburg",
    "Ich bastle an Dingen, die im Alltag meiner Eltern funktionieren sollen. Mein Vater ist ein geduldiger Tester. Meine Mutter sagt sofort, was fehlt.",
    "#f8c99e",
    "#f2b188",
    "#78372b",
    "#328672",
  ],
  [
    "Simon Weber",
    "Dein Profil",
    "Ich übersetze Ideen in Prototypen. Gerade interessiert mich, wie aus Daten, zugänglicher Gestaltung und KI hilfreiche Produkte werden.",
    "#d5d4fb",
    "#f4bd97",
    "#452e26",
    "#1f6c55",
  ],
  [
    "Mira Hahn",
    "Leitet eine offene Werkstatt",
    "Mich beschäftigt, warum so viele Menschen zwar bei uns vorbeigehen, aber nicht hereinkommen.",
    "#f2caec",
    "#af6446",
    "#312128",
    "#fa8b56",
  ],
  [
    "Jonas Lenz",
    "Berufsschullehrer",
    "Ich möchte, dass Ideen aus dem Unterricht tatsächlich in unserer Nachbarschaft ankommen.",
    "#bae6f2",
    "#e1a47d",
    "#342923",
    "#474aa6",
  ],
  [
    "Ruth Ebert",
    "Übersetzerin",
    "Ich arbeite seit 19 Jahren zwischen zwei Sprachen. Gerade suche ich nach einer neuen Form für diese Arbeit.",
    "#ffe7a9",
    "#f6bd92",
    "#e9e9ee",
    "#155e57",
  ],
  [
    "Samir Adler",
    "Stadtteilküche",
    "Bei mir treffen sich Menschen, die sonst aneinander vorbeilaufen. Ich sammle ihre Rezepte.",
    "#b6e2d3",
    "#bd7752",
    "#2e2527",
    "#ea7742",
  ],
  [
    "Nora Brandt",
    "Statistikerin",
    "Ich begleite Teams dabei, Versuche zu planen und Vorhersagen kritisch zu prüfen. Am liebsten arbeite ich an einer klar abgegrenzten Frage.",
    "#d1dff6",
    "#d88661",
    "#312838",
    "#7663b9",
  ],
  [
    "Finn Wilhelm",
    "Musikpädagoge",
    "Ich sammle Geräusche aus meinem Viertel. Am liebsten mit anderen.",
    "#fce0a7",
    "#b56b42",
    "#382729",
    "#424686",
  ],
];
const topics = [
    "Prototypen",
    "Arbeitswelt",
    "Barrierefreiheit",
    "Nachbarschaft",
    "Daten & KI",
    "Kreativität",
  ],
  colors = ["#569b78", "#9784cb", "#d59556", "#5e91b1", "#bf797d", "#a48b43"];
const posts = [
  {
    a: 0,
    topic: 0,
    age: "vor 12 Min.",
    title: "Ein Radio, auf dem nur die Enkel senden",
    body: "Mein Vater hört jeden Morgen Radio. Die Sprachnachrichten seiner Enkel bleiben aber wochenlang ungeöffnet. Also habe ich ihm einen Empfänger mit genau einem Knopf gebaut.",
    img: true,
    ask: "Wie finde ich heraus, ob er ohne meine Erklärung damit klarkommt?",
    example:
      "Ich würde das Radio neben seinen Lieblingssessel stellen und ihn bitten, dir die letzte Nachricht vorzuspielen. Beobachte, wo er zögert, ohne ihm den Knopf zu zeigen.",
    out: "Er hat sofort gedrückt. Danach hat er gewartet, bis die nächste Nachricht kommt. Jetzt probieren wir ein kleines Licht aus, das nur bei neuen Nachrichten angeht.",
    result:
      "Wir haben das Radio neben den Sessel gestellt. Ohne eine Erklärung hat Papa zwar auf den Knopf gedrückt, aber danach auf die nächste Nachricht gewartet. Dein Vorschlag hat uns auf die Idee mit dem kleinen Licht gebracht.",
    skill: "Nutzertests für Prototypen",
    summary:
      "Für ein Familienradio habe ich einen Alltagstest entworfen. Er macht sichtbar, an welcher Stelle die Bedienung ohne Einweisung unklar bleibt.",
  },
  {
    a: 4,
    topic: 1,
    age: "vor 38 Min.",
    quote:
      "„Ich dachte, ich würde das Übersetzen vermissen. Eigentlich fehlt mir das Ringen um einen einzigen Satz.“",
    body: "Seit 19 Jahren übersetze ich Bücher. Jetzt korrigiere ich oft nur noch vorübersetzte Texte. Ich hätte Lust, mich mit zwei Menschen einen Abend lang einer einzigen Seite zu widmen.",
    ask: "Wer würde eine Seite mitbringen?",
    example:
      "Ich bringe eine Seite aus einer Bedienungsanleitung in einfacher Sprache mit. Mich interessiert, wie viel Persönlichkeit beim Vereinfachen verloren geht.",
    out: "Wir waren zu viert. An einem einzigen Absatz haben wir fast eine Stunde lang gearbeitet. Im Februar treffen wir uns wieder.",
    skill: "Verständliche Sprache",
    summary:
      "Ich habe einen Vergleich zwischen einer Anleitung und ihrer Fassung in einfacher Sprache angeregt.",
  },
  {
    a: 2,
    topic: 3,
    age: "gestern",
    title: "Diesmal stand sie selbst an der Tür.",
    body: "Ihr habt uns geraten, neue Leute am Eingang unserer Werkstatt persönlich zu begrüßen. Gestern ist eine Besucherin zum zweiten Mal gekommen. Sie hat ihre Jacke aufgehängt und gleich gefragt, ob sie den Empfang übernehmen darf.",
    ask: "Was hat dir geholfen, irgendwo zum ersten Mal reinzugehen?",
    example:
      "Bei mir hilft es, wenn ich vorher eine konkrete Aufgabe übernehmen kann. Eine Kanne Kaffee kochen ist leichter, als in einen Raum voller Fremder zu gehen.",
    out: "Am nächsten Donnerstag können Neulinge schon vor Beginn mit uns die Tische aufbauen.",
    skill: "Gemeinschaft gestalten",
    summary:
      "Ich habe einen praktischen Einstieg für neue Gäste in einer offenen Werkstatt vorgeschlagen.",
  },
  {
    a: 3,
    topic: 2,
    age: "gestern",
    title: "Ein Bücherregal, das vorliest",
    body: "Meine Klasse hat ein Regal gebaut, das beim Herausziehen eines Buches eine kurze Hörprobe abspielt. Ich wechsle im Sommer die Schule. Der Prototyp, die Baupläne und die Fehlerliste suchen ein neues Zuhause.",
    img: true,
    ask: "Kennt jemand einen Ort, an dem das Regal weiterleben könnte?",
    example:
      "Fragt eine Stadtteilbibliothek nach einer gemeinsamen Testwoche. Ich würde vorab eine Seite mit Aufbau, Pflege und offenen Fragen schreiben.",
    out: "Wir dürfen das Regal in einer kleinen Bibliothek aufstellen. Die Klasse schreibt gerade die Anleitung für die Übergabe.",
    skill: "Projektübergabe",
    summary:
      "Für ein inklusives Bücherregal habe ich eine Testwoche und eine strukturierte Übergabe an eine Bibliothek vorgeschlagen.",
  },
  {
    a: -1,
    topic: 4,
    age: "vor 2 Tagen",
    title: "Kann ein gutes Ergebnis auch Zufall sein?",
    body: "Ich habe mit frei verfügbaren Daten ein Modell für den Besucherandrang in unserem Museum gebaut. Rückblickend sieht es toll aus. Für die nächste Ausstellung möchte ich ehrlich prüfen, ob es der einfachen Planung von bisher überlegen ist.",
    ask: "Wie würdet ihr den Vergleich aufsetzen?",
    out: "Wir haben uns auf drei Wochen und eine feste Vergleichsregel geeinigt. Es gibt noch kein Ergebnis.",
  },
  {
    a: 5,
    topic: 3,
    age: "vor 2 Tagen",
    title: "Ein Platz am Tisch für jemanden, den du noch nicht kennst",
    body: "Donnerstags kochen wir im Viertel. Seit Monaten sitzen immer dieselben Leute zusammen. Beim nächsten Mal würde ich gern die Platzkarten gegen eine einzige gute Frage tauschen.",
    ask: "Welches Gespräch würdest du gerne bei einem Essen anfangen?",
    example:
      "Welche Mahlzeit würdest du gern noch einmal zum allerersten Mal probieren? Ich würde die Antworten vor dem Essen auf Bierdeckel schreiben lassen.",
    out: "Die Karten liegen jetzt unter den Tellern. Aus zwei Antworten ist schon ein gemeinsamer Kochabend entstanden.",
    skill: "Gesprächsmoderation",
    summary:
      "Für eine Stadtteilküche habe ich eine Einstiegsfrage und eine einfache Methode zum Kennenlernen entwickelt.",
  },
  {
    a: 7,
    topic: 5,
    age: "vor 3 Tagen",
    title: "Wie klingt dein Heimweg?",
    body: "Wir sammeln eine Minute Alltagsgeräusche aus jeder Straße. Die Kinder erraten an Quietschgeräuschen, Bäckertüren und Kirchenglocken, wo wir gerade sind.",
    ask: "Wie könnten wir den Rundgang auch für gehörlose Kinder erlebbar machen?",
    example:
      "Ich würde gemeinsam mit gehörlosen Kindern für jeden Ort ein fühlbares Muster ausdenken. Beim nächsten Rundgang darf die Gruppe die Muster ertasten.",
    out: "Die erste Gruppe hat aus Wellpappe, Filz und Steinen eine Karte zum Anfassen gebaut.",
    skill: "Inklusive Gestaltung",
    summary:
      "Ich habe eine ertastbare Alternative zu einem akustischen Rundgang vorgeschlagen.",
  },
];
const viral =
  "Ich komme aus der Gestaltung und habe mit Stadtblick ein Modell zur Vorhersage von Besucherzahlen gebaut. Inzwischen fehlt mir die Distanz. Wer würde mit mir 30 Minuten lang kritisch prüfen, ob der Vergleich mit einer einfachen Prognose fair ist?";
function initial() {
  return {
    follow: [2],
    answers: {},
    bridges: {},
    invite: "",
    dice: 0,
    updates: [],
    opened: [],
    posts: [],
    topics: [0, 1, 2],
    read: false,
    company: false,
    match: false,
    job: "Festanstellung oder Projekt",
    interest: false,
    bio: people[1][2],
    hides: [],
    proofs: [
      {
        id: "door",
        status: "draft",
        title: "Zugänge zu Gemeinschaften schaffen",
        desc: "Für eine offene Werkstatt habe ich vorgeschlagen, neue Gäste am Eingang mit einer festen Ansprechperson zusammenzubringen.",
        quote:
          "Stellt eine Person an die Tür, die neue Gäste empfängt und ihnen jemanden vorstellt.",
        origin: "Miras offene Werkstatt",
        source: 2,
        confirm:
          "Mira hat den Hinweis ausprobiert und berichtet, dass eine neue Besucherin inzwischen selbst den Empfang übernimmt.",
      },
      {
        id: "vox",
        status: "public",
        title: "Barrierefreie Dokumente",
        desc: "Mit Lesewerk arbeite ich daran, dass mehr Menschen Dokumente eigenständig lesen und nutzen können.",
        quote:
          "Ich arbeite an digitalen Dokumenten, die für mehr Menschen zugänglich sind.",
        origin: "Eigenes Projekt · Lesewerk",
        confirm: "",
      },
    ],
  };
}
let s = initial(),
  page = "stream",
  tab = "Für dich",
  topic = -1,
  view = "private",
  timer,
  transient = "",
  storeOk = true;
try {
  const a = sessionStorage.getItem("mesh-chancen-v3");
  if (a) s = JSON.parse(a);
} catch {
  storeOk = false;
}
function save() {
  try {
    sessionStorage.setItem("mesh-chancen-v3", JSON.stringify(s));
  } catch {
    storeOk = false;
  }
}
let drafts = () => s.proofs.filter((x) => x.status === "draft"),
  pub = () => s.proofs.filter((x) => x.status === "public"),
  proof = (id) => s.proofs.find((x) => x.id === id);
const ava = (i, n = 42) =>
  '<span class="ava" style="--a:' +
  n +
  'px">' +
  (i < 0
    ? ic("shield-check")
    : i === 1 && photoURL
      ? '<img alt="" src="' + photoURL + '">'
      : face(i)) +
  "</span>";
const who = (i, t = "", n = 44) =>
  '<button class="who" onclick="person(' +
  i +
  ')">' +
  ava(i, n) +
  "<span><b>" +
  (i < 0 ? "Geschützt geteilt" : people[i][0]) +
  "</b><small>" +
  esc(t || (i < 0 ? "Identität verborgen" : people[i][1])) +
  "</small></span></button>";
function logo() {
  return (
    '<button class="brand" onclick="go(\'stream\')" aria-label="Mesh Startseite"><svg viewBox="0 0 48 42" fill="none" stroke-linecap="round" stroke-width="3.5">' +
    [0, 1, 2]
      .map(
        (n) =>
          '<path d="M3 ' +
          (26 + n * 5) +
          " C12 " +
          (-3 + n * 5) +
          " 18 " +
          (-3 + n * 5) +
          " 25 " +
          (17 + n * 5) +
          " S39 " +
          (37 + n * 5) +
          " 45 " +
          (7 + n * 5) +
          '" stroke="' +
          ["#08735a", "#148971", "#7562b7"][n] +
          '"/>',
      )
      .join("") +
    "</svg><span>mesh</span></button>"
  );
}
function popup(t, body) {
  clearToast();
  modal.innerHTML =
    '<div class="dhead split"><h2 id="modalHeading">' +
    t +
    "</h2>" +
    ib("x", "modal.close()", "Schließen") +
    '</div><div class="inner">' +
    body +
    "</div>";
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
modal.onclick = (e) => {
  if (e.target === modal) {
    let r = modal.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      modal.close();
  }
};
function clearToast() {
  clearTimeout(timer);
  $("toast").innerHTML = "";
}
function toast(t, b = "") {
  clearToast();
  $("toast").innerHTML =
    "<span>" + t + "</span>" + b + ib("x", "clearToast()", "Hinweis schließen");
  timer = setTimeout(clearToast, 6500);
}
function go(p, t = "Für dich", k = -1) {
  modal.close();
  clearToast();
  page = p;
  tab = t;
  topic = k;
  view = "private";
  render();
  window.scrollTo(0, 0);
}
function jump(i) {
  go("stream");
  let el = $("p" + i);
  if (el) {
    el.scrollIntoView({ block: "center" });
    el.classList.add("ping");
  } else thread(i);
}
function heading(title, body = "", cls = "") {
  return (
    '<div class="heading split ' +
    cls +
    '"><div><h1>' +
    title +
    "</h1>" +
    (body ? '<p class="mini muted">' + body + "</p>" : "") +
    "</div>" +
    ib("search", "searchBox()", "Stream durchsuchen") +
    "</div>"
  );
}
function left() {
  const unread = (s.read ? 0 : 1) + s.posts.filter((x) => x.waiting).length;
  const nav = [
    ["stream", "layers", "Stream", 0],
    ["luck", "compass", "Überrasch mich", 0],
    [
      "stories",
      "bookmark",
      "Geschichten",
      s.follow.filter((i) => s.updates.includes(i) && !s.opened.includes(i))
        .length,
    ],
    ["inbox", "mail", "Postfach", unread],
    ["profile", "circle-user-round", "Mein Profil", drafts().length],
  ];
  $("left").innerHTML =
    logo() +
    '<nav aria-label="Navigation">' +
    nav
      .map(
        ([k, i, l, n]) =>
          '<button aria-label="' +
          l +
          '" class="navbtn ' +
          (page === k ? "active" : "") +
          '" ' +
          (page === k ? 'aria-current="page"' : "") +
          " onclick=\"go('" +
          k +
          "')\">" +
          ic(i) +
          "<span>" +
          (k === "luck"
            ? '<span class="desktop">Überrasch mich</span><span class="mobile">Entdecken</span>'
            : l) +
          "</span>" +
          (n ? '<span class="count">' + n + "</span>" : "") +
          "</button>",
      )
      .join("") +
    "</nav>" +
    btn(
      "<span>Etwas teilen</span>",
      "compose()",
      "btn big leftshare",
      "pen-line",
    ) +
    '<div class="topics"><div class="split"><b class="small">Meine Themen</b>' +
    ib("settings-2", "chooseTopics()", "Themen wählen") +
    "</div>" +
    s.topics
      .map(
        (k) =>
          '<button class="topic ' +
          (k === topic ? "soft" : "") +
          "\" onclick=\"go('stream','Für dich'," +
          k +
          ')"><span class="dot" style="background:' +
          colors[k] +
          '"></span>' +
          topics[k] +
          "</button>",
      )
      .join("") +
    '</div><button class="demo" aria-label="Über die Demo" onclick="help()">' +
    ic("circle-help") +
    "<span>Lokale Demo · Hilfe</span></button>";
  $("mobile").innerHTML =
    logo() +
    '<div class="row gap">' +
    ib("search", "searchBox()", "Suche öffnen") +
    ib("settings-2", "chooseTopics()", "Themen & Einstellungen") +
    '<button class="row" aria-label="Profil öffnen" onclick="go(\'profile\')">' +
    ava(1, 34) +
    "</button>" +
    "</div>";
}
function side() {
  if (page === "profile" && view === "company") {
    $("side").innerHTML =
      '<div class="box pad stack"><h3>Freigaben prüfen</h3><p class="mini">Die mittlere Spalte zeigt dein Profil nach einer Vorstellung. Die übrige Navigation gehört zur Demo.</p>' +
      link("Zurück zu meinem Profil", "go('profile')") +
      "</div>";
    return;
  }
  if (page === "profile") {
    $("side").innerHTML =
      '<div class="box pad column"><h3>Passende Aufgaben</h3><p class="mini">Mesh kann deine freigegebenen Arbeitsproben mit beruflichen Anfragen vergleichen.</p>' +
      (s.match && eligible().length
        ? link("Beispielanfrage öffnen", "opportunity()")
        : link("Jobwünsche wählen", "prefs()")) +
      '</div><div class="box pad stack"><h3>Deine Entscheidung</h3><p class="mini">Eine Rückmeldung ist eine Quelle für dich. Du bestimmst selbst, wie du deine Arbeit beschreibst.</p>' +
      link("Privatsphäre", "privacy()") +
      "</div>";
    return;
  }

  if (page === "luck") {
    $("side").innerHTML =
      doorCard() +
      '<section class="box pad stack"><h3>Warum gerade diese Frage?</h3><p class="mini">Mesh sucht hier zuerst nach offenen Geschichten außerhalb deiner Themen. Deine vertraulichen Anfragen bleiben außen vor.</p>' +
      link("Meine Themen", "chooseTopics()") +
      "</section>";
    return;
  }
  let d = drafts()[0];
  $("side").innerHTML =
    '<section class="box">' +
    threads() +
    '<div class="cardbody"><div class="split idline">' +
    ava(1, 66) +
    '<span class="meta">' +
    ic("lock") +
    ' Nur für dich</span></div><h2>Simon Weber</h2><p class="small">' +
    pub().length +
    " freigegeben · " +
    drafts().length +
    " zur Prüfung</p>" +
    (d
      ? '<div class="private"><div class="meta">' +
        ic("sparkles") +
        " Profilvorschlag</div><b>" +
        esc(d.title) +
        "</b><p>Aus „" +
        esc(d.origin) +
        "“</p>" +
        link("Vorschlag prüfen", "review('" + d.id + "')") +
        "</div>"
      : '<div class="private"><div class="meta">' +
        ic("check") +
        ' Alles geprüft</div><p style="margin-top:7px">Neue Vorschläge aus offenen Beiträgen erscheinen hier.</p></div>') +
    (pattern() && pattern().key !== s.skippedPattern
      ? '<div class="sep"><b class="mini">' +
        pattern().theme +
        "</b>" +
        link("Zwei Beiträge verbinden", "patternDialog()") +
        "</div>"
      : "") +
    link("Berufsprofil ansehen", "go('profile')") +
    '</div></section><section class="box followup"><div class="split"><h3>Was daraus wurde</h3>' +
    (s.read ? "" : '<span class="dot"></span>') +
    "</div>" +
    who(2, "Deine Idee vor vier Wochen", 37) +
    "<blockquote>„Die Besucherin vom letzten Mal hat gestern selbst die Neuen an der Tür empfangen.“</blockquote>" +
    link("Geschichte lesen", "thread(2)") +
    '</section><div class="footer">' +
    btn("Privatsphäre", "privacy()", "underline") +
    btn("Demo zurücksetzen", "resetAsk()", "underline") +
    "</div>";
}
function render() {
  save();
  left();
  $("main").innerHTML =
    page === "luck"
      ? luck()
      : page === "stream"
        ? feed()
        : page === "profile"
          ? profilePage()
          : page === "stories"
            ? stories()
            : inbox();
  side();
}
function feed() {
  let ids = posts
    .map((a, i) => i)
    .filter(
      (i) =>
        (topic < 0 || posts[i].topic === topic) &&
        (tab === "Für dich" ||
          (tab === "Folge ich" && s.follow.includes(i)) ||
          (tab === "Was daraus wurde" && (i === 2 || s.updates.includes(i)))),
    );
  let notice = drafts()[0];
  return (
    heading("Dein Stream", "", "homeheading") +
    '<button class="box write" onclick="compose()">' +
    ava(1, 40) +
    '<span class="grow">Was beschäftigt dich gerade?</span><span class="bare">' +
    ic("pen-line") +
    '</span></button><div class="tabs">' +
    ["Für dich", "Folge ich", "Was daraus wurde"]
      .map((a) =>
        btn(a, "go('stream','" + a + "'," + topic + ")", tab === a ? "on" : ""),
      )
      .join("") +
    "</div>" +
    (topic >= 0
      ? '<div class="split notice" style="margin-bottom:14px"><b>' +
        topics[topic] +
        "</b>" +
        ib("x", "go('stream')", "Filter entfernen") +
        "</div>"
      : "") +
    (notice && tab === "Für dich" && topic < 0
      ? '<div class="mobile"><button class="private-mobile" onclick="review(\'' +
        notice.id +
        "')\">" +
        ic("sparkles") +
        '<span class="grow">' +
        drafts().length +
        " " +
        (drafts().length === 1
          ? "privater Profilvorschlag"
          : "private Profilvorschläge") +
        "</span>Prüfen " +
        ic("chevron-right") +
        "</button></div>"
      : "") +
    '<div class="feed">' +
    (topic < 0 && tab === "Für dich"
      ? s.posts.map((x, i) => myPost(x, i)).join("")
      : "") +
    (tab === "Was daraus wurde" && topic < 0 ? intros(true) : "") +
    (ids
      .map(
        (i, j) =>
          post(i, tab === "Was daraus wurde") +
          (j === 0 && tab === "Für dich" && topic < 0
            ? '<button class="chance" onclick="go(\'luck\')">' +
              ic("compass") +
              '<span class="grow">Wem könntest du eine Tür öffnen?<small>Entdecke eine Frage außerhalb deiner üblichen Themen.</small></span>' +
              ic("arrow-right") +
              "</button>"
            : ""),
      )
      .join("") ||
      empty(
        "Hier ist es noch still.",
        "Folge einer Geschichte oder entdecke weitere Themen.",
        btn("Alle Beiträge", "go('stream')", "btn light"),
      )) +
    '<div class="small" style="text-align:center;padding:15px">Du bist auf dem neuesten Stand.</div></div>'
  );
}
const empty = (a, b, c) =>
  '<section class="box empty"><h3>' +
  a +
  '</h3><p class="mini muted">' +
  b +
  "</p>" +
  c +
  "</section>";
function post(i, out = false) {
  const a = posts[i],
    follow = s.follow.includes(i),
    msg = s.answers[i],
    d = proof("r" + i),
    u = s.updates.includes(i);
  return (
    '<article class="box post" id="p' +
    i +
    '"><div class="body"><div class="split">' +
    who(a.a, topics[a.topic] + " · " + a.age) +
    ib("ellipsis", "more(" + i + ")", "Optionen für diesen Beitrag") +
    "</div>" +
    (out && u
      ? '<div class="openquote">„' +
        a.out +
        "“</div>" +
        link("Ganze Geschichte", "thread(" + i + ")")
      : (a.title
          ? "<h2>" + a.title + "</h2>"
          : '<blockquote class="openquote">' + a.quote + "</blockquote>") +
        '<p class="copy">' +
        a.body +
        "</p>" +
        (a.img
          ? '<button class="image" aria-label="Illustration ansehen" onclick="enlarge(' +
            i +
            ')">' +
            art(i) +
            "</button>"
          : "") +
        '<p class="ask">' +
        ic("message-circle") +
        "<span>" +
        a.ask +
        "</span></p>") +
    "</div>" +
    '<div class="postfoot">' +
    btn(
      msg ? "Dein Beitrag" : a.a < 0 ? "Privat antworten" : "Mitdenken",
      msg ? "thread(" + i + ")" : "respond(" + i + ")",
      "action first",
      msg ? "check" : "message-circle",
    ) +
    (a.a < 0
      ? ""
      : btn(
          "<span>" + statusLabel(i) + "</span>",
          "intro(" + i + ")",
          "action connect",
          "user-round-plus",
        )) +
    btn(
      "<span>" + (follow ? "Folge ich" : "Folgen") + "</span>",
      "follow(" + i + ")",
      "action last " + (follow ? "on" : ""),
      follow ? "bookmark-check" : "bookmark",
    ) +
    "</div>" +
    (msg
      ? '<div class="reply">' +
        who(1, a.a < 0 ? "Private Antwort" : "Dein Beitrag") +
        "<p>" +
        esc(msg) +
        "</p></div>"
      : "") +
    (d && d.status !== "gone"
      ? '<div class="proof notice subtle">' +
        ic("sparkles") +
        " " +
        (d.status === "draft" ? "Privater Vorschlag" : "Im Berufsprofil") +
        " · <b>" +
        esc(d.title) +
        "</b>" +
        link(
          d.status === "draft" ? "Prüfen und bearbeiten" : "Freigabe verwalten",
          "review('r" + i + "')",
        ) +
        "</div>"
      : "") +
    (i !== 2 && (follow || msg)
      ? '<div class="newstory">' +
        link(
          u ? "Fortsetzung lesen" : "Eine Woche vorspulen",
          "later(" + i + ")",
        ) +
        "</div>"
      : "") +
    "</article>"
  );
}
function more(i) {
  popup(
    "Beitrag",
    btn("Geschichte öffnen", "thread(" + i + ")", "option", "book-open") +
      btn("Warum sehe ich das?", "why(" + i + ")", "option", "circle-help") +
      btn(
        "Mehr zu „" + topics[posts[i].topic] + "“",
        "go('stream','Für dich'," + posts[i].topic + ")",
        "option",
        "layers",
      ) +
      (s.answers[i]
        ? btn(
            "Eigene Antwort entfernen",
            "removeReply(" + i + ")",
            "option",
            "trash-2",
          )
        : ""),
  );
}
function why(i) {
  popup(
    "Warum dieser Beitrag?",
    "<p>" +
      (s.topics.includes(posts[i].topic)
        ? "„" + topics[posts[i].topic] + "“ steht auf deiner Themenliste."
        : "Eine Perspektive jenseits deiner Themen aus dem Mesh-Kreis.") +
      '</p><p class="small">Die Reihenfolge ist in dieser Demo vorgegeben. Deine geschützten Fragen werden nicht ausgewertet.</p>' +
      link("Themen ändern", "chooseTopics()"),
  );
}
function enlarge(i) {
  popup(
    posts[i].title,
    '<div class="artbox">' +
      art(i) +
      '</div><p class="mini muted">Illustration zu ' +
      people[posts[i].a][0] +
      "s Beitrag</p>" +
      btn("Zur Geschichte", "thread(" + i + ")"),
  );
}
function follow(i) {
  let on = !s.follow.includes(i);
  s.follow = on ? [i, ...s.follow] : s.follow.filter((k) => k !== i);
  modal.close();
  render();
  toast(
    on ? "Du folgst dieser Geschichte." : "Du folgst nicht mehr.",
    on ? link("Öffnen", "thread(" + i + ")") : "",
  );
}
const bridges = {
  0: [
    [
      2,
      "In der offenen Werkstatt probieren Menschen verschiedener Generationen neue Geräte aus.",
      "Ihr könntet das Radio an einem offenen Samstag ausprobieren. Ein paar Gäste würden bestimmt gerne ihre erste Nachricht verschicken.",
      "Das Radio steht jetzt jeden Samstag bei uns. Eine Besucherin hat gefragt, ob sie auch die Stimme ihrer Schwester aufnehmen darf. So entstand unser kleines Familienarchiv.",
      "Lena konnte das Radio mit mehreren Familien testen. Mira hat eine Idee für einen neuen Werkstattabend gefunden.",
      "Wir suchen jemanden, der den ersten Aufnahmetag mit uns plant. Hättest du Lust, über einen bezahlten Workshop zu sprechen?",
    ],
    [
      7,
      "Ein Musikpädagoge sucht neue Wege, wie Kinder Geräusche sammeln und weitergeben können.",
      "Vielleicht lässt sich das Radio auch mit den Geräuschen eines Schulwegs füttern. Dann erlebt die Familie ein Stück vom Tag der Kinder mit.",
      "Ein Kind hat für seinen Opa das Geräusch vom Schultor aufgenommen. Jetzt nimmt die ganze Klasse jeden Freitag eine Minute für zu Hause auf.",
      "Lena lernt, wie Kinder das Radio nutzen. Finn bekommt einen echten Zuhörerkreis für seine Klasse.",
      "Magst du mit uns überlegen, wie man ein solches Projekt an eine zweite Schule weitergibt?",
    ],
  ],
  1: [
    [
      5,
      "Ein Gastgeber sammelt Geschichten und Rezepte aus verschiedenen Sprachen.",
      "Wie wäre es, wenn ihr denselben Rezepttext in zwei Sprachen lest und danach gemeinsam kocht?",
      "Wir haben eine Stunde über eine „Handvoll“ gesprochen. Am Ende hat jeder gezeigt, wie viel bei ihm daheim in eine Hand passt.",
      "Ruth hat wieder eine Runde zum gemeinsamen Übersetzen. Samir hat die erste Geschichte für sein Kochbuch.",
      "Wir möchten das Rezeptheft gut lesbar machen. Würdest du mit uns über die erste Seite schauen?",
    ],
    [
      3,
      "Ein Lehrer sucht kurze Werkstatttexte, an denen seine Klasse präzises Schreiben üben kann.",
      "Eine Seite Bauanleitung wäre ein spannender Anfang. Findet die Klasse heraus, an welcher Formulierung alle hängen bleiben?",
      "Wir haben denselben Satz dreimal übersetzt und anschließend nach jeder Version gebaut. Nur eine passte.",
      "Ruth gibt einen Workshop. Jonas hat eine neue Unterrichtsidee.",
      "Wir würden dir gern den ersten Entwurf zeigen. Hast du zehn Minuten?",
    ],
  ],
  2: [
    [
      5,
      "Ein Gastgeber in einer Stadtteilküche fragt sich, wie aus Fremden eine Tischrunde wird.",
      "Ihr kennt beide den Moment, in dem jemand zum ersten Mal allein vor einer Tür steht. Tauscht doch für einen Abend die Rollen.",
      "Wir haben am Eingang eine kleine Aufgabe angeboten. Drei Gäste haben sich gleich zusammen an die Vorbereitung gemacht.",
      "Mira hat eine neue Begrüßung ausprobiert. Samir hat zwei Menschen gefunden, die einmal im Monat mitkochen.",
      "Möchtest du beim nächsten Abend als unser Gast dabei sein?",
    ],
    [
      0,
      "Eine Designerin testet, wie man ohne Einweisung einen Einstieg findet.",
      "Könnt ihr den ersten Besuch wie den ersten Versuch mit einem neuen Gerät betrachten?",
      "Wir sind den Weg von der Haltestelle bis zur Werkbank gegangen. Erst da fiel uns auf, dass das Tor geschlossen aussah.",
      "Mira gestaltet den Eingang um. Lena nimmt die Methode in ihre nächste Produktstudie mit.",
      "Wir würden das gern mit einer weiteren Werkstatt erproben. Kennst du einen Ort dafür?",
    ],
  ],
  3: [
    [
      2,
      "Eine offene Werkstatt sucht ein gemeinsames Projekt für Jung und Alt.",
      "Vielleicht kann das Regal an einem Werkstattabend repariert und anschließend gemeinsam betreut werden.",
      "Die Klasse hat uns das Regal gebracht. Beim Aufbauen haben schon zwei Gäste die ersten Hörproben aufgenommen.",
      "Jonas hat eine verlässliche Übergabe gefunden. Mira bietet künftig eine monatliche Hörwerkstatt an.",
      "Wir hätten gern deine Meinung zu einer Anleitung, die ohne Bildschirm auskommt.",
    ],
    [
      7,
      "Ein Musikpädagoge sammelt mit seiner Klasse Geräusche aus der Umgebung.",
      "Ein Regal mit den Stimmen aus dem Viertel könnte Buch und Geräusch verbinden.",
      "Im Regal stehen jetzt auch drei kleine Stadtpläne. Wer einen herauszieht, hört einen Spaziergang.",
      "Jonas hat einen Ort für das Regal. Finn kann die Aufnahmen der Klasse zugänglich machen.",
      "Würdest du mit uns überlegen, wie wir die Hörspaziergänge auch als Text anbieten?",
    ],
  ],
  5: [
    [
      4,
      "Eine Übersetzerin sucht Menschen, die mit ihr an einem Satz feilen.",
      "Könnt ihr eine Tischfrage in mehreren Sprachen erfinden, die alle am Tisch mit einer Erinnerung beantworten können?",
      "Jetzt gibt es die Frage nach dem ersten selbst gekochten Essen in sechs Sprachen. Niemand musste an dem Abend allein essen.",
      "Samir hat ein neues Ritual. Ruth trifft sich mit zwei Gästen zum wöchentlichen Übersetzen.",
      "Wir hätten einen Platz für dich am Freitag. Kommst du vorbei?",
    ],
    [
      2,
      "Eine Werkstattleiterin hat ausprobiert, wie sich neue Gäste willkommen fühlen.",
      "Wie wäre es, wenn Neulinge den Tisch gemeinsam decken und sich dabei schon kennenlernen?",
      "Der erste Tisch hat das Essen für den zweiten vorbereitet. Es wurde ein langer Abend.",
      "Samir hat eine neue Tischordnung. Mira nimmt das gemeinsame Vorbereiten in die Werkstatt mit.",
      "Dürfen wir dich zum nächsten Abend einladen?",
    ],
  ],
  6: [
    [
      3,
      "Eine Berufsschulklasse baut Dinge, die man anfassen und ausprobieren kann.",
      "Vielleicht könnt ihr Geräusche in fühlbare Oberflächen übersetzen und daraus gemeinsam eine Karte bauen.",
      "Die Kinder haben eine Karte aus Holz, Kork und alten Fahrradschläuchen gebaut. Den Marktplatz erkennt man sofort am Kopfsteinpflaster.",
      "Finn hat einen Rundgang zum Ertasten. Jonas hat einen echten Auftrag für seine Klasse.",
      "Das Stadtteilhaus fragt nach einem zweiten Exemplar. Möchtest du die Projektidee mit uns vorstellen?",
    ],
    [
      0,
      "Eine Designerin entwickelt Geräte mit einer einzigen, leicht erkennbaren Bedienhandlung.",
      "Wie würde sich ein Geräusch anfühlen, wenn man es mit einer Taste in der Hand auslösen könnte?",
      "Jetzt testen wir eine Taste, die im Rhythmus der Straßenbahn vibriert. Die Idee kam von einem der Kinder.",
      "Finn hat eine neue Art, Geräusche zu vermitteln. Lena testet einen anderen Einsatz für ihren Prototyp.",
      "Wir suchen Menschen für einen Test im Viertel. Wärst du dabei?",
    ],
  ],
};
const first = (i) => people[i][0].split(" ")[0];
const route = (i) => s.bridges[i];
const pair = (i) => [posts[i].a, bridges[i][route(i).k][0]];
const connected = (b) => !!b && b.yes.length === 2 && !b.closed;
function intro(i) {
  let b = route(i);
  if (b) {
    bridgeStatus(i);
    return;
  }
  let a = posts[i].a;
  popup(
    "An wen denkst du?",
    who(a) +
      '<p class="quote">„' +
      posts[i].ask +
      '“</p><p class="mini">Zwei Menschen aus deinem Beispielkreis könnten etwas ganz Unterschiedliches daraus machen.</p><div class="column">' +
      bridges[i]
        .map(([who, h], k) =>
          btn(
            ava(who, 48) +
              '<span class="grow"><b>' +
              people[who][0] +
              "</b><small>" +
              h +
              "</small></span>" +
              ic("chevron-right"),
            "prepareBridge(" + i + "," + k + ")",
            "option candidate",
          ),
        )
        .join("") +
      '</div><p class="meta">' +
      ic("lock") +
      " Mesh stellt beide erst nach zwei Zusagen vor.</p>",
  );
}
function prepareBridge(i, k) {
  const [x, h, note] = bridges[i][k],
    a = posts[i].a;
  popup(
    "Warum gerade diese beiden?",
    twins(a, x) +
      '<form class="field" onsubmit="sendBridge(event,' +
      i +
      "," +
      k +
      ')"><label>Dein Gedanke für beide<textarea required name="note" maxlength="340" rows="4">' +
      esc(note) +
      '</textarea></label><p class="small">Bitte lass Namen und Kontaktdaten weg. Beide lesen deinen Text und einen kurzen Hinweis zur anderen Person.</p><div class="info stack"><p><b>' +
      first(a) +
      " erfährt</b></p><p>" +
      h +
      "</p><p><b>" +
      first(x) +
      " erfährt</b></p><p>" +
      anonBrief[i] +
      '</p></div><p class="small">Zwei getrennte Einladungen im Prototyp. Es wird nichts verschickt.</p><div class="actions"><button class="btn">' +
      ic("send") +
      "Beide einzeln fragen</button>" +
      btn("Andere Person", "intro(" + i + ")", "btn light") +
      "</div></form>",
  );
}
function twins(a, x) {
  return (
    '<div class="twins">' +
    threads() +
    "<div>" +
    ava(a, 60) +
    "<b>" +
    first(a) +
    "</b></div><div>" +
    ava(x, 60) +
    "<b>" +
    first(x) +
    "</b></div></div>"
  );
}
const anonBrief = {
  0: "Eine Person möchte testen, ob ein Familienradio ohne Anleitung verständlich ist.",
  1: "Jemand möchte wieder eine Stunde lang mit anderen an einem einzigen Satz arbeiten.",
  2: "Eine Person sucht neue Wege, um Menschen bei ihrem ersten Besuch willkommen zu heißen.",
  3: "Jemand sucht einen neuen Ort für ein selbst gebautes Regal, das vorliest.",
  5: "Jemand möchte Menschen, die sich noch nicht kennen, an einem Tisch ins Gespräch bringen.",
  6: "Jemand sucht Ideen für einen Stadtrundgang, den auch gehörlose Kinder erleben können.",
};
function sendBridge(e, i, k) {
  e.preventDefault();
  let note = e.target.elements.note.value.trim();
  if (!note || route(i)) return;
  s.bridges[i] = { k, note, yes: [], out: false, closed: false, answer: "" };
  render();
  bridgeStatus(i);
}
function bridgeStatus(i) {
  let b = route(i);
  if (!b) return intro(i);
  const [a, x] = pair(i),
    path = bridges[i][b.k];
  if (b.closed)
    return popup(
      "Vorstellung beendet",
      '<div class="info">' +
        ic("lock") +
        " Es kam kein Kontakt zustande. Beide behalten ihre Entscheidung für sich.</div><p>Niemand muss eine Absage begründen. Es entsteht kein Profileintrag.</p>" +
        btn("Zurück zum Stream", "go('stream')", "btn") +
        btn("Beispiel neu starten", "again(" + i + ")", "link", "rotate-ccw"),
    );
  if (connected(b)) {
    if (b.out)
      return popup(
        "Was daraus wurde",
        tag("Von beiden geteilt · Beispielszenario", "heart-handshake") +
          twins(a, x) +
          '<p class="quote">„' +
          path[3] +
          "“</p><p>" +
          path[4] +
          '</p><div class="notice stack"><b>Eine Einladung für dich</b><p>' +
          path[5] +
          "</p>" +
          (b.answer
            ? "<p><b>" +
              esc(b.answer) +
              "</b></p>" +
              btn("Antwort ändern", "answerBridge(" + i + ",0)", "link")
            : '<div class="actions">' +
              btn(
                "Gern, erzählt mehr",
                "answerBridge(" + i + ",1)",
                "btn smallbtn",
              ) +
              btn(
                "Diesmal nicht",
                "answerBridge(" + i + ",2)",
                "btn light smallbtn",
              ) +
              "</div>") +
          '</div><p class="small">Die Einladung bleibt unter euch. Dein berufliches Profil bleibt unverändert.</p>' +
          btn("Zum Postfach", "go('inbox')", "link", "mail") +
          btn("Beispiel neu starten", "again(" + i + ")", "link", "rotate-ccw"),
      );
    return popup(
      "Beide haben Ja gesagt",
      twins(a, x) +
        '<div class="notice row">' +
        ic("check") +
        " Der private Austausch ist jetzt offen.</div><p>" +
        first(a) +
        " und " +
        first(x) +
        ' sehen jetzt gegenseitig ihre Namen und können einander schreiben. Du hast sie vorgestellt. Was sie besprechen, bleibt zwischen ihnen.</p><p class="small">Im Beispiel geben beide später eine Nachricht für dich frei.</p>' +
        btn(
          "Drei Wochen vorspulen",
          "bridgeNext(" + i + ")",
          "btn",
          "clock-3",
        ) +
        link("Im Postfach behalten", "go('inbox')"),
    );
  }
  popup(
    "Zwei getrennte Einladungen",
    '<div class="notice stack"><b>Deine Ansicht als Vermittler</b><p>Du erfährst, ob eine Verbindung entsteht. Einzelne Antworten bleiben privat.</p></div><p class="source">„' +
      esc(b.note) +
      '“</p><div class="sandbox stack"><div class="meta">' +
      ic("eye") +
      ' Perspektiven in der Demo</div><p class="mini">Wechsle die Rolle und entscheide für beide Seiten. Auch eine Absage lässt sich ausprobieren.</p>' +
      [a, x]
        .map((p, j) =>
          btn(
            ava(p, 39) +
              '<span class="grow">Als ' +
              first(p) +
              " ansehen<small>" +
              (b.yes.includes(j) ? "Entscheidung ändern" : "Einladung öffnen") +
              "</small></span>" +
              ic("chevron-right"),
            "asGuest(" + i + "," + j + ")",
            "option",
          ),
        )
        .join("") +
      "</div>" +
      btn("Später im Postfach fortsetzen", "go('inbox')", "link", "mail") +
      btn("Einladungen zurücknehmen", "bridgeCancel(" + i + ")", "link danger"),
  );
}
function asGuest(i, j) {
  let b = route(i);
  if (!b || b.closed || connected(b)) return;
  const p = pair(i)[j],
    say = b.yes.includes(j);
  popup(
    "Aus Sicht von " + first(p),
    tag("Rollenwechsel · Demo", "eye", "lilac") +
      '<div class="row">' +
      ava(1, 42) +
      "<b>Simon möchte dich vorstellen.</b></div><p>" +
      (j === 0 ? bridges[i][b.k][1] : anonBrief[i]) +
      '</p><p class="source">„' +
      esc(b.note) +
      '“</p><p class="mini">Sobald ihr beide zustimmt, seht ihr jeweils den Namen und das Profilbild des anderen und könnt direkt schreiben. Eine Absage bleibt vertraulich.</p>' +
      (say
        ? '<div class="notice">Du hast zugesagt. Solange ihr noch nicht verbunden seid, kannst du dein Ja zurücknehmen.</div>' +
          btn("Zusage zurückziehen", "vote(" + i + "," + j + ",0)", "btn light")
        : '<div class="actions">' +
          btn("Ja, gerne", "vote(" + i + "," + j + ",1)", "btn", "check") +
          btn("Lieber nicht", "vote(" + i + "," + j + ",-1)", "btn light") +
          "</div>") +
      btn("Zurück zu Simon", "bridgeStatus(" + i + ")", "link", "arrow-left"),
  );
}
function vote(i, j, v) {
  const b = route(i);
  if (!b || b.closed || connected(b)) return;
  b.yes = b.yes.filter((z) => z !== j);
  if (v === 1) b.yes.push(j);
  if (v === -1) {
    b.closed = true;
    b.yes = [];
  }
  render();
  bridgeStatus(i);
}
function bridgeCancel(i) {
  const b = route(i);
  if (!b || connected(b)) return;
  b.closed = true;
  b.yes = [];
  render();
  bridgeStatus(i);
}
function bridgeNext(i) {
  if (!connected(route(i))) return;
  route(i).out = true;
  render();
  bridgeStatus(i);
}
function answerBridge(i, j) {
  if (!route(i)?.out) return;
  route(i).answer = [
    "",
    "Du möchtest mehr erfahren.",
    "Du hast freundlich abgesagt.",
  ][j];
  render();
  bridgeStatus(i);
}
function again(i) {
  delete s.bridges[i];
  render();
  intro(i);
}
function statusLabel(i) {
  const b = route(i);
  return !b
    ? "Ich kenne jemanden"
    : b.closed
      ? "Beendet"
      : b.out
        ? "Rückmeldung"
        : connected(b)
          ? "Verbunden"
          : "Angefragt";
}
function intros(done = false) {
  return Object.keys(s.bridges)
    .reverse()
    .filter((k) => !done || route(k).out)
    .map((k) => {
      let i = Number(k),
        b = route(i),
        [a, x] = pair(i),
        p = bridges[i][b.k];
      return (
        '<section class="box pad stack"><div class="split">' +
        tag(statusLabel(i), "user-round-plus") +
        '<div class="row gap">' +
        ava(a, 34) +
        ava(x, 34) +
        "</div></div><h3>Du hast an " +
        first(a) +
        " und " +
        first(x) +
        ' gedacht.</h3><p class="mini">' +
        (b.closed
          ? "Die Vorstellung ist abgeschlossen."
          : b.out
            ? p[4]
            : connected(b)
              ? "Beide haben zugesagt. Was ist seitdem passiert?"
              : "Beide entscheiden unabhängig voneinander.") +
        "</p>" +
        link(
          b.out
            ? "Rückmeldung lesen"
            : b.closed
              ? "Details ansehen"
              : connected(b)
                ? "Fortsetzung entdecken"
                : "Einladungen ansehen",
          "bridgeStatus(" + i + ")",
        ) +
        "</section>"
      );
    })
    .join("");
}
const offers = [
  [
    "Zeig mir eine Idee, die du mit KI gebaut hast und bei der du noch unsicher bist. Ich denke 15 Minuten mit.",
    "Jemand hat mit KI ein kleines Werkzeug für den Unterricht entwickelt. Es funktioniert nur, wenn der Erfinder danebensteht.",
    "Jonas Lenz",
    "Hast du eine Viertelstunde für einen Blick auf die erste Bildschirmseite?",
  ],
  [
    "Ich möchte jemanden kennenlernen, der in seinem Beruf gerade noch einmal von vorne anfängt.",
    "Jemand aus der Übersetzung fragt sich gerade, wie es nach 19 Berufsjahren weitergeht. Ihr könntet euch darüber austauschen, was euch am Anfangen reizt und was euch fehlt.",
    "Ruth Ebert",
    "Gehen wir mal eine Runde spazieren? Ich hätte gern jemanden, der noch keine fertige Antwort hat.",
  ],
  [
    "Ich hätte Zeit für ein bezahltes Projekt, bei dem ein Prototyp an echten Nutzern scheitert.",
    "Eine Produktdesignerin sucht kurzfristig jemanden für zwei bezahlte Testtage. Ihr Gerät ist fertig. Der erste Versuch mit einer Familie hat aber ganz andere Fragen aufgeworfen.",
    "Lena Vogt",
    "Hättest du am Freitag Zeit, kurz über den Test, den Aufwand und dein Honorar zu sprechen?",
  ],
];
function openDoor() {
  popup(
    "Wofür darf man dich fragen?",
    '<p>Ein Satz reicht, damit andere bei einer passenden Gelegenheit an dich denken können.</p><form class="field" onsubmit="keepDoor(event)"><label>Dein Satz für den Kreis<textarea id="inv" name="invite" maxlength="260" placeholder="Frag mich gern, wenn …">' +
      esc(s.invite) +
      '</textarea></label><div class="column gap">' +
      offers
        .map((a, j) =>
          btn(
            ["Etwas beitragen", "Menschen kennenlernen", "Aufträge entdecken"][
              j
            ],
            "$('inv').value=offers[" + j + "][0]",
            "option",
            "plus",
          ),
        )
        .join("") +
      '</div><p class="small">Nur für deinen Kreis. Kein Eintrag im Berufsprofil. Leer speichern, um die Einladung zu entfernen. Zu den drei Beispielen kannst du eine spätere Vorstellung durchspielen.</p><button class="btn">Im Kreis speichern</button></form>',
  );
}
function keepDoor(e) {
  e.preventDefault();
  const text = e.target.elements.invite.value.trim();
  if (text !== s.invite) {
    s.invite = text;
    s.reach = null;
  }
  const j = offers.findIndex((a) => a[0] === text);
  if (j >= 0 && !s.reach) s.reach = { j, step: 0 };
  render();
  if (s.reach) incoming();
  else {
    modal.close();
    toast(
      s.invite ? "Einladung für den Kreis gespeichert." : "Einladung entfernt.",
    );
  }
}
function incoming(step) {
  if (!s.reach) return;
  let r = s.reach;
  if (step !== undefined) {
    r.step = step;
    render();
  }
  const a = offers[r.j],
    x = [3, 4, 0][r.j];
  if (!r.step)
    return popup(
      "Jetzt kann jemand an dich denken",
      tag("Deine Einladung im Kreis", "users") +
        '<p class="quote">„' +
        esc(s.invite) +
        "“</p><p>Du brauchst heute nichts weiter zu tun. Stell dir vor, Mira liest deinen Satz und erinnert sich zwei Wochen später daran.</p>" +
        btn("Zwei Wochen vorspulen", "incoming(1)", "btn", "clock-3"),
    );
  if (r.step === 1)
    return popup(
      "Mira kennt jemanden für dich",
      who(2, "Beispielszenario · zwei Wochen später") +
        '<p class="quote">„Als ich von dieser Frage gehört habe, musste ich an dich denken.“</p><div class="notice">' +
        a[1] +
        '</div><p class="mini">Bei zwei Zusagen öffnet sich ein privater Austausch mit euren Namen und Profilbildern. Deine Entscheidung bleibt bis dahin vertraulich.</p><div class="actions">' +
        btn("Ich bin neugierig", "incoming(2)", "btn") +
        btn("Diesmal nicht", "incoming(4)", "btn light") +
        "</div>",
    );
  if (r.step === 2)
    return popup(
      "Dein Ja bleibt vorerst privat",
      '<p>Die andere Person entscheidet unabhängig. Mira sieht keine Einzelantworten.</p><div class="actions">' +
        btn("Beispielantwort ansehen", "incoming(3)", "btn", "mail") +
        btn("Zusage zurückziehen", "incoming(1)", "btn light") +
        "</div>",
    );
  if (r.step === 4)
    return popup(
      "Anfrage abgeschlossen",
      "<p>Ihr wurdet nicht verbunden. Deine Einladung bleibt für neue Gelegenheiten im Kreis.</p>" +
        link("Einladung bearbeiten", "openDoor()"),
    );
  popup(
    "Ihr habt beide zugesagt",
    twins(1, x) +
      '<div class="source"><b>' +
      a[2] +
      "</b>\n„" +
      a[3] +
      '“</div><p class="mini">Mira weiß, dass die Vorstellung geklappt hat. Diese Nachricht bleibt zwischen euch.</p>' +
      (r.step === 3
        ? btn("Gespräch vormerken", "incoming(5)", "btn", "check")
        : '<p class="notice">Gespräch in der Demo vorgemerkt. Es wurde kein Termin verschickt.</p>') +
      link("Zum Postfach", "go('inbox')"),
  );
}
function incomingCard() {
  return !s.reach
    ? ""
    : '<section class="box pad stack">' +
        tag("Für dich · Beispielszenario", "user-round-plus", "lilac") +
        "<h3>" +
        [
          "Deine Einladung im Kreis",
          "Mira kennt jemanden für dich",
          "Zweite Antwort ausstehend",
          "Ihr seid verbunden",
          "Anfrage abgeschlossen",
          "Gespräch vorgemerkt",
        ][s.reach.step] +
        '</h3><p class="mini">' +
        esc(s.invite) +
        "</p>" +
        link("Ansehen", "incoming()") +
        "</section>";
}
const whyLucky = {
  0: "Ein Radio und ein Dokument haben etwas gemeinsam. Beide sollten beim ersten Versuch ohne fremde Hilfe funktionieren.",
  1: "Was beim Übersetzen verloren geht, kennst du vielleicht aus dem Schreiben in einfacher Sprache.",
  2: "Wie wird aus einem offenen Angebot ein Ort, den man sich zu betreten traut? Das lässt sich auch bei digitalen Angeboten fragen.",
  3: "Vielleicht kennst du jemanden, der eine Idee weitertragen kann, für die ihr Erfinder keine Zeit mehr hat.",
  5: "Ein Gastgeber stellt sich beim Abendessen eine Frage, die auch ein soziales Netzwerk lösen muss. Wie kommen zwei Fremde ins Gespräch?",
  6: "Eine Klasse sammelt Geräusche. Vielleicht kannst du gerade dort etwas über Barrierefreiheit lernen.",
};
function luck() {
  const all = [6, 5, 3, 1, 2, 0].filter(
    (i) => !s.follow.includes(i) && !route(i),
  );
  let picks = all.filter((i) => !s.topics.includes(posts[i].topic));
  if (!picks.length) picks = all;
  if (!picks.length) picks = [6, 5, 3, 1, 2, 0];
  if (picks.length === 1)
    picks = picks.concat([6, 5, 3, 1, 2, 0].filter((i) => !picks.includes(i)));
  const i = picks[s.dice % picks.length];
  return (
    heading(
      "Überrasch mich",
      "Eine Frage, die du vielleicht nie gesucht hättest.",
    ) +
    '<section class="luck stack"><div class="split"><span class="meta">' +
    ic("compass") +
    (s.topics.includes(posts[i].topic)
      ? "Ein anderer Blick"
      : "Jenseits deiner Themen") +
    "</span>" +
    btn(
      "Weiter",
      "s.dice++;render();window.scrollTo(0,0)",
      "link",
      "rotate-ccw",
    ) +
    "</div><p>" +
    whyLucky[i] +
    "</p></section>" +
    post(i) +
    '<div class="sub stack"><div class="onlySmall">' +
    doorCard() +
    "</div>" +
    '<div style="height:5px"></div>' +
    link("Zurück zum Stream", "go('stream')") +
    "</div>"
  );
}
function doorCard() {
  return (
    '<section class="box pad stack"><div class="meta">' +
    ic("user-round-plus") +
    ' Deine Einladung im Kreis</div><h3>Wofür darf man dich fragen?</h3><p class="mini">' +
    (s.invite
      ? esc(s.invite)
      : "Auch jemand, der dich kaum kennt, darf dir eine passende Person vorschlagen.") +
    "</p>" +
    link(
      s.invite ? "Einladung ändern" : "Einladung formulieren",
      "openDoor()",
    ) +
    (s.reach ? link("Beispielvorstellung ansehen", "incoming()") : "") +
    "</section>"
  );
}
let photoURL = "";
function likeness() {
  popup(
    "Wie möchtest du erscheinen?",
    '<div class="portrait">' +
      ava(1, 94) +
      '<b>Simon Weber</b></div><p>Foto oder Illustration? Beides funktioniert im Kreis und in der Unternehmensansicht. Bei geschützten Beiträgen bleibt das Bild verborgen.</p><div class="actions">' +
      btn("Foto auswählen", "$('portraitFile').click()", "btn", "user-round") +
      btn("Illustration nutzen", "removePhoto()", "btn light") +
      '</div><input hidden id="portraitFile" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onchange="usePhoto(this)"><p id="fileStatus" role="status" class="small">Das Foto bleibt lokal und wird beim Neuladen verworfen.</p>',
  );
}
async function usePhoto(input) {
  const f = input.files[0];
  if (!f) return;
  if (
    !["image/jpeg", "image/webp", "image/png", "image/avif"].includes(f.type)
  ) {
    $("fileStatus").textContent = "Bitte ein JPG, PNG, WebP oder AVIF wählen.";
    return;
  }
  const url = URL.createObjectURL(f),
    img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch {
    URL.revokeObjectURL(url);
    if ($("fileStatus"))
      $("fileStatus").textContent = "Das Bild ließ sich nicht öffnen.";
    return;
  }
  if (!input.isConnected || !modal.open) {
    URL.revokeObjectURL(url);
    return;
  }
  if (photoURL) URL.revokeObjectURL(photoURL);
  photoURL = url;
  modal.close();
  render();
  toast("Lokale Fotovorschau bis zum Neuladen.", link("Ändern", "likeness()"));
}
function removePhoto() {
  if (photoURL) URL.revokeObjectURL(photoURL);
  photoURL = "";
  modal.close();
  render();
}

function respond(i) {
  const a = posts[i];
  popup(
    a.a < 0 ? "Privat antworten" : "Mitdenken",
    who(a.a) +
      '<p class="quote">' +
      a.ask +
      '</p><form class="field" onsubmit="reply(event,' +
      i +
      ')"><div><label>Dein Gedanke<textarea name="text" id="replyText" required maxlength="700" rows="4" placeholder="Ich würde …"></textarea></label>' +
      (a.example
        ? btn(
            "Beispiel einsetzen",
            "fillExample(" + i + ")",
            "link",
            "pen-line",
          )
        : "") +
      "</div>" +
      (a.a >= 0
        ? '<label class="check"><input name="use" type="checkbox" checked><span>Privaten Profilvorschlag erstellen<small style="display:block;margin-top:3px">Deine Antwort ist im Kreis sichtbar. Eine berufliche Beschreibung prüfst nur du.</small></span></label>'
        : '<div class="notice">' +
          ic("lock") +
          " Nur für die fragende Person. Keine Auswertung für dein Profil.</div>") +
      '<button class="btn">' +
      ic("send") +
      (a.a < 0 ? "Privat antworten" : "Antwort teilen") +
      "</button></form>",
  );
}
function fillExample(i) {
  $("replyText").value = posts[i].example;
  $("replyText").focus();
}
function reply(e, i) {
  e.preventDefault();
  const f = e.target,
    t = f.elements.text.value.trim(),
    a = posts[i];
  if (!t) {
    f.elements.text.focus();
    return;
  }
  s.answers[i] = t;
  if (!s.follow.includes(i)) s.follow.unshift(i);
  const eligible = a.a >= 0 && f.elements.use.checked;
  if (eligible) {
    let exact = t === a.example;
    let inferred = detect(t);
    s.proofs.unshift({
      id: "r" + i,
      status: "draft",
      title: exact
        ? a.skill
        : inferred || "Beitrag zu „" + topics[a.topic] + "“",
      desc: exact
        ? a.summary
        : "Mein Beitrag zur Frage „" + a.ask + "“\n\n" + t,
      quote: t,
      origin: a.title || "Ein Abend für einen Satz",
      source: i,
      confirm: "",
    });
  }
  modal.close();
  render();
  $("p" + i)
    ?.querySelector(".postfoot")
    .scrollIntoView({ block: "center" });
  toast(
    eligible
      ? "Neuer Vorschlag · nur für dich"
      : "Antwort gespeichert. Profil unverändert.",
    eligible ? link("Prüfen", "review('r" + i + "')") : "",
  );
}
function detect(t) {
  return /interview|test|beobacht|versuch/i.test(t)
    ? "Nutzertests & Feedback"
    : /vorhersag|forecast|prognose|datenanalyse/i.test(t)
      ? "Daten und Prognosen"
      : /barriere|screenreader|leichte sprache/i.test(t)
        ? "Barrierefreiheit"
        : /prototyp|entwurf/i.test(t)
          ? "Prototypen entwickeln"
          : "";
}
function removeReply(i) {
  popup(
    "Antwort zurücknehmen?",
    "<p>Deine Antwort und ein daraus entstandener Profilvorschlag verschwinden auch aus der Unternehmensansicht.</p>" +
      btn("Antwort entfernen", "dropReply(" + i + ")", "btn danger"),
  );
}
function dropReply(i) {
  delete s.answers[i];
  s.proofs = s.proofs.filter((x) => x.id !== "r" + i);
  modal.close();
  render();
  toast("Antwort entfernt.");
}
function later(i) {
  if (!s.updates.includes(i)) s.updates.unshift(i);
  let d = proof("r" + i);
  if (d && i === 0 && d.quote === posts[i].example)
    d.confirm =
      "Lena hat den Test mit ihrem Vater gemacht und daraufhin eine Anzeige für neue Nachrichten ergänzt.";
  thread(i);
}
function thread(i) {
  const a = posts[i],
    u = s.updates.includes(i),
    f = s.follow.includes(i),
    d = proof("r" + i);
  if (i === 2) s.read = true;
  if (u && !s.opened.includes(i)) s.opened.push(i);
  render();
  popup(
    "Die Geschichte",
    who(a.a) +
      '<div class="stack"><h3>' +
      (a.title || "Ein Abend für einen Satz") +
      "</h3><p>" +
      a.body +
      '</p><p class="mini"><b>' +
      a.ask +
      "</b></p></div>" +
      (i === 2
        ? '<div class="source"><b>Dein Vorschlag vor vier Wochen</b>\n' +
          esc(proof("door").quote) +
          "</div>"
        : "") +
      (s.answers[i]
        ? '<div class="source"><b>Deine Antwort</b>\n' +
          esc(s.answers[i]) +
          "</div>"
        : "") +
      (u
        ? '<div class="notice stack"><b>Eine Woche später · Beispielszenario</b><p>' +
          (i === 0 && s.answers[i] === a.example ? a.result : a.out) +
          "</p></div>"
        : i === 2
          ? ""
          : btn(
              "Eine Woche vorspulen",
              "later(" + i + ")",
              "btn soft",
              "clock-3",
            )) +
      (d && d.status !== "gone"
        ? link("Zum Profilvorschlag", "review('r" + i + "')")
        : "") +
      '<div class="actions">' +
      (!s.answers[i]
        ? btn("Antworten", "respond(" + i + ")", "btn", "message-circle")
        : "") +
      btn(
        f ? "Nicht mehr folgen" : "Folgen",
        "follow(" + i + ")",
        "btn light",
        "bookmark",
      ) +
      "</div>" +
      (s.answers[i]
        ? btn("Antwort entfernen", "removeReply(" + i + ")", "link danger")
        : ""),
  );
}
function stories() {
  return (
    heading("Geschichten", "Was du weiterverfolgen möchtest.") +
    '<div class="feed">' +
    (s.follow
      .map((i) => {
        let a = posts[i],
          u = s.updates.includes(i);
        return (
          '<button class="box pad tile" onclick="thread(' +
          i +
          ')"><span class="row">' +
          ava(a.a, 35) +
          '<span class="mini strong">' +
          (a.a < 0 ? "Geschützt" : people[a.a][0]) +
          "</span></span><h3>" +
          esc(a.title || "Ein Abend für einen Satz") +
          '</h3><p class="mini">' +
          (u ? a.out : i === 2 ? a.body : a.ask) +
          '</p><div class="link" style="margin-top:8px">' +
          (u || i === 2 ? "Geschichte lesen" : "Fortsetzung entdecken") +
          ic("arrow-right") +
          "</div></button>"
        );
      })
      .join("") ||
      empty(
        "Du folgst noch keiner Geschichte.",
        "Mit dem Lesezeichen bleibst du an einer Frage dran.",
        btn("Zum Stream", "go('stream')"),
      )) +
    "</div>"
  );
}
function pattern() {
  const active = s.proofs.filter((x) => x.status !== "gone");
  const examples = active.filter(
    (d) => d.id.startsWith("r") && d.quote === posts[d.source]?.example,
  );
  if (!examples.length) return null;
  let a = examples[0],
    b =
      examples[1] ||
      active.find((d) => d.id === "door") ||
      active.find((d) => d.id === "vox");
  if (!b) return null;
  let line, theme, lead;
  if (a.source === 0 && b.id === "door") {
    theme = "Die erste Hürde erkennen";
    lead =
      "In der Werkstatt war es der erste Schritt durch die Tür. Beim Radio war es der erste Griff zum Gerät. Beide Male hast du beim Einstieg angesetzt.";
    line =
      "Ich beobachte, wo Menschen beim ersten Versuch zögern. Mit kleinen Alltagstests finde ich heraus, wie sich Produkte und Orte leichter zugänglich machen lassen.";
  } else if (a.source === 0 && b.id === "vox") {
    theme = "Selbstständige Nutzung";
    lead =
      "Beim Radio und bei deinen Dokumenten geht es darum, dass Menschen ohne fremde Hilfe zurechtkommen.";
    line =
      "Ich arbeite an barrierefreien Dokumenten und erprobe, wie Menschen neue Produkte ohne Einweisung bedienen können.";
  } else {
    const phrases = {
      r0: "die Bedienung eines Prototyps im Alltag testen",
      r1: "Texte mit ihren vereinfachten Fassungen vergleichen",
      r2: "neue Gäste in eine Gemeinschaft einbinden",
      r3: "die Übergabe von Projekten vorbereiten",
      r5: "Menschen mit einer guten Frage ins Gespräch bringen",
      r6: "inklusive Formate für Kinder entwerfen",
      door: "neuen Gästen den Einstieg erleichtern",
      vox: "Dokumente zugänglicher machen",
    };
    theme = "Zwischen zwei Projekten";
    lead =
      "Diese beiden Beiträge zeigen unterschiedliche Seiten deiner Arbeit. Möchtest du sie zusammen vorstellen?";
    line =
      "Ich möchte " +
      phrases[a.id] +
      " und " +
      phrases[b.id] +
      ". Dafür arbeite ich gerne mit Menschen aus anderen Fachbereichen zusammen.";
  }
  return { theme, lead, line, a, b, key: a.id + "-" + b.id };
}
function patternBlock() {
  let p = pattern();
  return !p || s.skippedPattern === p.key
    ? ""
    : '<section class="notice subtle stack" style="margin-top:16px"><div class="meta">' +
        ic("sparkles") +
        " Privater Vorschlag aus zwei Beiträgen</div><h3>" +
        p.theme +
        "</h3><p>" +
        p.lead +
        "</p>" +
        link("Kurzvorstellung prüfen", "patternDialog()") +
        "</section>";
}
function patternDialog() {
  let p = pattern();
  if (!p) return;
  popup(
    "Wie du arbeitest",
    tag("Privat · mögliche Gemeinsamkeit", "sparkles", "lilac") +
      "<p>" +
      p.lead +
      "</p>" +
      [p.a, p.b]
        .map(
          (d) =>
            '<div class="source"><b>' +
            esc(d.origin) +
            "</b>\n„" +
            esc(d.quote) +
            "“</div>",
        )
        .join("") +
      '<form class="field" onsubmit="keepBio(event)"><label>Vorschlag für deine Kurzvorstellung<textarea name="intro" required maxlength="500" rows="4">' +
      esc(p.line) +
      '</textarea></label><p class="small">Wenn du den Text übernimmst, ersetzt er deine bisherige Kurzvorstellung. Nur dieser Text ist in der Unternehmensansicht sichtbar. Die Freigaben der einzelnen Arbeitsproben bleiben unverändert.</p><div class="actions"><button class="btn">Kurzvorstellung übernehmen</button>' +
      btn("Verwerfen", "skipPattern()", "btn light") +
      "</div></form>",
  );
}
function skipPattern() {
  s.skippedPattern = pattern().key;
  modal.close();
  render();
}
function keepBio(e) {
  e.preventDefault();
  let t = e.target.elements.intro.value.trim();
  if (!t) return;
  s.savedBio = s.bio;
  s.bio = t;
  s.skippedPattern = pattern().key;
  showEmployer();
  toast("Kurzvorstellung geändert.", link("Rückgängig", "undoBio()"));
}
function undoBio() {
  s.bio = s.savedBio;
  delete s.savedBio;
  delete s.skippedPattern;
  go("profile");
}

function profilePage() {
  if (view === "company") return employer();
  const d = drafts(),
    p = pub();
  return (
    heading("Mein Profil") +
    '<section class="box profilehead">' +
    threads() +
    '<div class="cardbody"><div class="split idline">' +
    btn(
      ava(1, 88) +
        '<span class="photopen">' +
        ic("pencil") +
        '</span><span class="sr">Profilbild ändern</span>',
      "likeness()",
      "photo",
    ) +
    btn("Profil bearbeiten", "editBio()", "btn light smallbtn", "pencil") +
    '</div><h2>Simon Weber</h2><p class="copy">' +
    esc(s.bio) +
    '</p><div class="actions">' +
    btn("Unternehmensansicht", "showEmployer()", "btn", "eye") +
    btn(
      s.match ? "Jobwünsche ändern" : "Offen für Angebote?",
      "prefs()",
      "btn light",
      "briefcase-business",
    ) +
    "</div></div></section>" +
    patternBlock() +
    '<div class="split sub"><h2>Nur für dich</h2>' +
    tag(d.length + " offen", "lock", "lilac") +
    '</div><div class="column">' +
    (d.map((x) => proofCard(x)).join("") ||
      '<div class="info">Alles durchgesehen. Bei offenen Antworten kannst du weitere Vorschläge erstellen lassen.</div>') +
    "</div>" +
    '<div class="sub split"><h2>Freigegebene Arbeitsproben</h2>' +
    tag("" + p.length, "eye") +
    '</div><div class="column">' +
    (p.map((x) => proofCard(x)).join("") ||
      '<div class="info">Noch keine Arbeitsprobe freigegeben.</div>') +
    "</div>" +
    '<div class="sub stack">' +
    doorCard() +
    link("Was wertet Mesh aus?", "privacy()") +
    btn("Demo zurücksetzen", "resetAsk()", "link", "rotate-ccw") +
    "</div>"
  );
}
function proofCard(d) {
  const draft = d.status === "draft";
  return (
    '<section class="box pad column"><div class="meta">' +
    ic(draft ? "sparkles" : "circle-check") +
    '<span class="break">' +
    esc(d.origin) +
    '</span></div><h3 class="break">' +
    esc(d.title) +
    '</h3><p class="copy">' +
    esc(d.desc) +
    "</p>" +
    (d.confirm
      ? '<div class="notice">' +
        ic("badge-check") +
        " " +
        esc(d.confirm) +
        "</div>"
      : "") +
    '<div class="actions">' +
    btn(
      draft ? "Quelle & Freigabe" : "Bearbeiten",
      "review('" + d.id + "')",
      draft ? "btn" : "btn light",
      draft ? "lock" : "pencil",
    ) +
    (draft
      ? btn("Verwerfen", "discard('" + d.id + "')", "btn light")
      : btn(
          "Freigabe zurücknehmen",
          "revoke('" + d.id + "')",
          "link",
          "eye-off",
        )) +
    "</div></section>"
  );
}
function review(id) {
  let d = proof(id);
  if (!d || d.status === "gone") return;
  popup(
    d.status === "public"
      ? "Arbeitsprobe bearbeiten"
      : "Privater Profilvorschlag",
    '<div class="meta">' +
      ic(d.status === "public" ? "eye" : "lock") +
      (d.status === "public"
        ? "Diese Fassung ist freigegeben."
        : "Bis zur Freigabe nur für dich sichtbar.") +
      '</div><div class="source"><b>Quelle · ' +
      esc(d.origin) +
      "</b>\n„" +
      esc(d.quote) +
      "“</div>" +
      (d.confirm
        ? '<div class="notice"><b>Rückmeldung in der Demo</b><p style="margin-top:5px">' +
          esc(d.confirm) +
          "</p></div>"
        : '<p class="small">Deine eigene Beschreibung. Hier liegt noch keine Rückmeldung vor.</p>') +
      '<form class="field" onsubmit="event.preventDefault();publish(\'' +
      id +
      '\',true)"><label>Titel der Arbeitsprobe<input type="text" required id="sk" maxlength="140" value="' +
      esc(d.title) +
      '"></label><label>So sieht es ein Unternehmen<textarea id="ds" rows="4" required maxlength="1300">' +
      esc(d.desc) +
      '</textarea></label><p class="small">Nur Titel und Beschreibung werden übernommen. Prüfe, ob du fremde Aussagen oder Namen entfernen möchtest. Der Originalverlauf bleibt privat.</p><div class="actions"><button class="btn">' +
      ic("check") +
      (d.status === "public" ? "Änderung freigeben" : "Für Profil freigeben") +
      "</button>" +
      btn(
        d.status === "public" ? "Zurückziehen" : "Privat speichern",
        "publish('" + id + "',false)",
        "btn light",
      ) +
      "</div></form>" +
      (d.status === "draft"
        ? btn(
            "Vorschlag verwerfen",
            "discard('" + id + "')",
            "link danger",
            "trash-2",
          )
        : ""),
  );
}
function publish(id, publicly) {
  const d = proof(id);
  if (!$("sk").value.trim() || !$("ds").value.trim()) {
    $(!$("sk").value.trim() ? "sk" : "ds").focus();
    return;
  }
  d.title = $("sk").value.trim();
  d.desc = $("ds").value.trim();
  d.status = publicly ? "public" : "draft";
  modal.close();
  render();
  if (publicly)
    popup(
      "Freigegeben",
      tag("Unternehmensansicht", "eye") +
        '<h3 class="break">' +
        esc(d.title) +
        "</h3><p>" +
        esc(d.desc) +
        '</p><p class="mini muted">Diese Arbeitsprobe ist nun im Beispielprofil. Deine Quellen bleiben bei dir. Du kannst die Freigabe jederzeit zurücknehmen.</p>' +
        patternBlock() +
        '<div class="actions">' +
        btn("Unternehmensansicht", "showEmployer()", "btn", "eye") +
        btn("Zurück zum Stream", "go('stream')", "btn light") +
        "</div>",
    );
  else toast("Nur noch privat sichtbar.");
}
function revoke(id) {
  proof(id).status = "draft";
  render();
  toast("Arbeitsprobe zurückgezogen.", link("Prüfen", "showEmployer()"));
}
function discard(id) {
  proof(id).status = "gone";
  modal.close();
  render();
  toast("Vorschlag verworfen.", link("Rückgängig", "restore('" + id + "')"));
}
function restore(id) {
  proof(id).status = "draft";
  clearToast();
  render();
}
function editBio() {
  popup(
    "Berufliche Kurzvorstellung",
    btn("Profilbild ändern", "likeness()", "link", "user-round") +
      (s.savedBio
        ? link("Vorige Kurzvorstellung wiederherstellen", "undoBio()")
        : "") +
      '<form class="field" onsubmit="event.preventDefault();s.bio=this.bio.value.trim();delete s.savedBio;go(\'profile\')"><label>Im Beispielprofil sichtbar<textarea name="bio" required rows="5" maxlength="500">' +
      esc(s.bio) +
      '</textarea></label><p class="small">Deine Kurzvorstellung ist unabhängig von den privaten Vorschlägen.</p><button class="btn">Übernehmen</button></form>',
  );
}
function prefs() {
  popup(
    "Berufliche Anfragen",
    '<form class="field" onsubmit="setPrefs(event)"><label class="check"><input type="checkbox" name="open" ' +
      (s.match ? "checked" : "") +
      '><span>Ich möchte im Hintergrund passende Anfragen erhalten.</span></label><label>Interessant für mich<select name="job">' +
      ["Festanstellung oder Projekt", "Festanstellung", "Projekt"]
        .map(
          (k) =>
            "<option " +
            (s.job === k ? "selected" : "") +
            ">" +
            k +
            "</option>",
        )
        .join("") +
      '</select></label><p class="mini">Die Demo vergleicht ausschließlich freigegebene Arbeitsproben mit einer Beispielanfrage. Erst wenn du zustimmst, entsteht ein Kontakt.</p><button class="btn">Einstellung speichern</button></form>',
  );
}
function setPrefs(e) {
  e.preventDefault();
  s.job = e.target.elements.job.value;
  s.match = e.target.elements.open.checked;
  if (!s.match) s.interest = false;
  go("profile");
  if (s.match) opportunity();
  else toast("Berufliche Anfragen pausiert.");
}
function eligible() {
  return pub().filter((d) =>
    /zugäng|barrierefrei|nutzertest|alltagstest|familienradio|inklusi|dokument|prototyp|verständliche sprache/i.test(
      d.title + " " + d.desc,
    ),
  );
}
function opportunity() {
  let list = eligible();
  if (!list.length) {
    popup(
      "Keine passende Anfrage",
      "<p>Aktuell passt keine freigegebene Arbeitsprobe zu der hinterlegten Stelle. Die privaten Vorschläge werden nicht durchsucht.</p>" +
        link("Zum Profil", "go('profile')"),
    );
    return;
  }
  const kind =
    s.job === "Projekt"
      ? "Projekt · drei Monate"
      : "Festanstellung · 30–40 Stunden";
  popup(
    "Berufliche Anfrage",
    tag("Fiktives Unternehmen", "building-2") +
      '<h3>Studio Ufer · Produktentwicklung</h3><div class="meta">' +
      kind +
      ' · Hamburg / remote</div><p>Wir suchen jemanden, der digitale Angebote für ältere Menschen entwickelt und mit ihnen gemeinsam im Alltag testet. Hättest du Zeit für ein Kennenlernen?</p><div class="notice stack"><b>Warum diese Anfrage?</b>' +
      list
        .map(
          (d) =>
            "<p>" +
            esc(d.title) +
            '<br><span class="mini">' +
            esc(d.desc) +
            "</span></p>",
        )
        .join("") +
      '</div><p class="small">Der Abgleich nutzt Schlagwörter aus den freigegebenen Texten. Studio Ufer kennt keine vertraulichen Beiträge. Es wird nichts versendet.</p>' +
      btn(
        s.interest ? "Interesse zurückziehen" : "Kennenlernen vormerken",
        "toggleJob()",
        "btn",
        "handshake",
      ) +
      link("Jobwünsche bearbeiten", "prefs()"),
  );
}
function toggleJob() {
  s.interest = !s.interest;
  go("inbox");
  toast(s.interest ? "In der Demo vorgemerkt." : "Vormerkung entfernt.");
}
function showEmployer() {
  page = "profile";
  view = "company";
  modal.close();
  clearToast();
  render();
  window.scrollTo(0, 0);
}
function employer() {
  let p = pub();
  return (
    '<div class="heading split"><h1 style="font-size:24px">Unternehmensansicht</h1>' +
    ib("x", "go('profile')", "Vorschau schließen") +
    '</div><div class="notice row" style="margin-bottom:16px">' +
    ic("eye") +
    'Vorschau nach einer freigegebenen Vorstellung</div><section class="box profilehead">' +
    threads() +
    '<div class="cardbody"><div class="idline">' +
    ava(1, 86) +
    '</div><h2>Simon Weber</h2><p class="copy">' +
    esc(s.bio) +
    "</p>" +
    (s.match
      ? "<p>" + tag("Offen für " + s.job, "briefcase-business") + "</p>"
      : "") +
    '</div></section><div class="sub"><h2>Arbeitsproben</h2></div><div class="column">' +
    (p
      .map(
        (d) =>
          '<article class="box pad stack"><h3 class="break">' +
          esc(d.title) +
          "</h3><p>" +
          esc(d.desc) +
          "</p></article>",
      )
      .join("") || "<p>Keine Arbeitsproben freigegeben.</p>") +
    btn("Zurück zu meinem Profil", "go('profile')", "btn light", "arrow-left") +
    "</div>"
  );
}
function person(i) {
  if (i === 1) {
    go("profile");
    return;
  }
  if (i < 0) {
    popup(
      "Geschützter Beitrag",
      "<p>Die Person hat ihre Frage ohne Namen geteilt. Nur sie entscheidet, ob sie sich in einem Gespräch vorstellt.</p>" +
        btn("Privat antworten", s.answers[4] ? "thread(4)" : "respond(4)"),
    );
    return;
  }
  let k = posts.findIndex((x) => x.a === i);
  popup(
    people[i][0],
    '<div class="row">' +
      ava(i, 74) +
      "<b>" +
      people[i][1] +
      '</b></div><p class="quote">„' +
      people[i][2] +
      "“</p>" +
      (k >= 0 ? link("Geschichte lesen", "thread(" + k + ")") : "") +
      '<p class="small">Fiktives Profil für die lokale Demo.</p>',
  );
}
function compose() {
  popup(
    "Was beschäftigt dich?",
    '<form class="field" onsubmit="writePost(event)"><div><label>Deine Frage oder Idee<textarea id="ownText" name="own" required rows="4" maxlength="800" placeholder="Ich komme allein nicht weiter mit …"></textarea></label>' +
      btn("Stadtblick-Beispiel ausprobieren", "preset()", "link", "activity") +
      '</div><div class="column gap">' +
      [
        [
          "open",
          "Mit Namen im Kreis",
          "Alle im Kreis lesen mit. Ein Profilvorschlag ist optional.",
        ],
        [
          "hidden",
          "Geschützt im Kreis",
          "Ohne Namen. Dein Text kann dich trotzdem erkennbar machen.",
        ],
        [
          "private",
          "Nur vermitteln",
          "Kein Beitrag im Stream. Mesh sucht einen Gesprächspartner.",
        ],
      ]
        .map(
          ([v, t, h]) =>
            '<label class="option"><input type="radio" name="scope" value="' +
            v +
            '" onchange="scopeChange()" ' +
            (v === "private" ? "checked" : "") +
            "><span>" +
            t +
            "<small>" +
            h +
            "</small></span></label>",
        )
        .join("") +
      '</div><label class="check hide" id="useLabel"><input name="use" type="checkbox">Einen privaten Profilvorschlag vorbereiten</label><p class="small" id="scopeHint">Nur für die Vermittlung. Die Frage bleibt außerhalb des Berufsprofils.</p><button class="btn" id="sendOwn">Passende Person suchen</button></form>',
  );
}
function preset() {
  $("ownText").value = viral;
  modal.querySelector("[value=private]").checked = true;
  scopeChange();
  $("ownText").focus();
}
function scopeChange() {
  let sc = modal.querySelector("input[name=scope]:checked").value;
  $("useLabel").classList.toggle("hide", sc !== "open");
  $("scopeHint").textContent =
    sc === "open"
      ? "Dein Name erscheint am Beitrag."
      : sc === "private"
        ? "Nur für die Vermittlung. Die Frage bleibt außerhalb des Berufsprofils."
        : "Kein Profilvorschlag. Bitte entferne Namen oder andere eindeutige Merkmale.";
  $("sendOwn").textContent =
    sc === "private" ? "Passende Person suchen" : "Im Kreis teilen";
}
function writePost(e) {
  e.preventDefault();
  let f = e.target,
    t = f.own.value.trim(),
    v = f.scope.value;
  if (!t) {
    f.own.focus();
    return;
  }
  let id = "x" + Date.now(),
    a = {
      text: t,
      id,
      scope: v,
      person:
        /statistik|daten|prognose|virus|modell|stadtblick|forecast|messung/i.test(
          t,
        )
          ? 6
          : /text|schreiben|lesen|buch/i.test(t)
            ? 4
            : /technik|gerät|prototyp|app/i.test(t)
              ? 0
              : null,
      step: 0,
    };
  s.posts.unshift(a);
  if (v === "private") {
    render();
    matchDialog(0);
    return;
  }
  let use = v === "open" && f.use.checked;
  if (use)
    s.proofs.unshift({
      id,
      status: "draft",
      title: detect(t) || "Ein Thema, das mich beschäftigt",
      desc: "Meine offene Frage im Kreis war:\n„" + t + "“",
      origin: "Meine Frage im Kreis",
      quote: t,
      confirm: "",
    });
  go("stream");
  toast(
    use
      ? "Privater Entwurf erstellt."
      : v === "hidden"
        ? "Ohne Namen geteilt. Profil unverändert."
        : "Im Kreis geteilt.",
    use ? link("Prüfen", "review('" + id + "')") : "",
  );
}
function myPost(x, i) {
  if (x.scope === "private") return "";
  let d = proof(x.id);
  return (
    '<article class="box pad column"><div class="split"><div class="row">' +
    ava(x.scope === "hidden" ? -1 : 1, 39) +
    "<div><b>" +
    (x.scope === "hidden" ? "Geschützt geteilt" : "Simon Weber") +
    '</b><div class="small">' +
    (x.scope === "hidden"
      ? "Nur du siehst, dass es dein Beitrag ist"
      : "Mit Namen im Kreis") +
    "</div></div></div>" +
    ib("trash-2", "forget(" + i + ")", "Beitrag löschen") +
    "</div><p>" +
    esc(x.text) +
    "</p>" +
    (d && d.status !== "gone"
      ? link("Zum Profilentwurf", "review('" + x.id + "')")
      : "") +
    "</article>"
  );
}
function forget(i) {
  popup(
    "Beitrag löschen?",
    "<p>Auch der zugehörige Verlauf und ein möglicher Profileintrag werden in der Demo entfernt.</p>" +
      btn("Endgültig entfernen", "deletePost(" + i + ")", "btn danger"),
  );
}
function deletePost(i) {
  s.proofs = s.proofs.filter((d) => d.id !== s.posts[i].id);
  s.posts.splice(i, 1);
  go(page);
}
function matchDialog(i) {
  let x = s.posts[i],
    a = x.person,
    step = x.step,
    n = a === null ? "" : people[a][0].split(" ")[0];
  let why =
    a === 6
      ? "Nora prüft statistische Vergleiche. Sie bietet eine halbe Stunde für kritische Rückfragen an."
      : a === 4
        ? "Ruth kennt Textarbeit und sprachliche Feinheiten. Sie sucht Menschen zum gemeinsamen Lesen."
        : "Lena erprobt Geräte und Prototypen im Alltag. Sie tauscht gern Erfahrungen aus.";
  let message =
    a === 6
      ? "Ich würde mir zuerst mit dir ansehen, welche Daten zum Zeitpunkt der Prognose wirklich verfügbar waren. Reichen dir am Freitag 30 Minuten?"
      : a === 4
        ? "Ich würde gern eine Seite mit dir lesen. Wie wäre es Donnerstagabend?"
        : "Zeigst du mir einmal, wo du beim Ausprobieren hängst? Ich habe am Freitag eine Viertelstunde frei.";
  popup(
    "Vertrauliche Vermittlung",
    tag("Keine Profilspur", "lock", "lilac") +
      '<div class="source"><b>Deine Frage</b>\n' +
      esc(x.text) +
      "</div>" +
      (a === null
        ? "<p>Zu dieser Frage gibt es in der Demo noch keine passende Person. Die Frage bleibt für dich im Postfach.</p>" +
          btn("Ins Postfach", "go('inbox')")
        : who(a) +
          '<p class="mini">' +
          why +
          "</p>" +
          (step === 0
            ? '<p class="small">Wenn du zustimmst, liest ' +
              n +
              " den vollständigen Text samt deines Namens. In der Demo wird nichts verschickt.</p>" +
              btn(
                "Nur mit " + n + " teilen",
                "matchNext(" + i + ")",
                "btn",
                "lock",
              )
            : step === 1
              ? '<div class="notice stack"><b>' +
                n +
                " hat zugestimmt · Beispielantwort</b><p>" +
                message +
                "</p></div>" +
                btn(
                  "Gespräch vormerken",
                  "matchNext(" + i + ")",
                  "btn",
                  "check",
                )
              : '<div class="notice stack"><b>Gespräch vorgemerkt</b><p>' +
                message +
                "</p></div>" +
                link("Zum Postfach", "go('inbox')"))) +
      btn("Anfrage löschen", "forget(" + i + ")", "link danger"),
  );
}
function matchNext(i) {
  s.posts[i].step++;
  render();
  matchDialog(i);
}
function inbox() {
  return (
    heading(
      "Postfach",
      "Persönliche Rückmeldungen und vertrauliche Anfragen.",
    ) +
    '<div class="feed">' +
    incomingCard() +
    (s.match && eligible().length
      ? '<div class="box pad stack">' +
        tag("Berufliche Anfrage", "briefcase-business") +
        '<h3>Studio Ufer · Produktentwicklung</h3><p class="mini">' +
        (s.interest
          ? "Kennenlernen vorgemerkt."
          : "Eine passende Aufgabe für dich?") +
        "</p>" +
        link("Anfrage ansehen", "opportunity()") +
        "</div>"
      : "") +
    s.posts
      .map((x, i) =>
        x.scope === "private"
          ? '<button class="box pad tile" onclick="matchDialog(' +
            i +
            ')">' +
            tag("Nur vermitteln", "lock", "lilac") +
            "<h3>" +
            (x.person === null ? "Suche offen" : people[x.person][0]) +
            "</h3><p>" +
            esc(x.text) +
            '</p><span class="link">' +
            ["Anfrage ansehen", "Beispielantwort lesen", "Gespräch vorgemerkt"][
              x.step
            ] +
            ic("arrow-right") +
            "</span></button>"
          : "",
      )
      .join("") +
    '<div class="box pad stack">' +
    who(2, s.read ? "Rückmeldung gelesen" : "Neue Rückmeldung") +
    "<p>Weißt du noch, was du uns für den Eingang der Werkstatt vorgeschlagen hast?</p>" +
    link("Geschichte lesen", "thread(2)") +
    "</div>" +
    intros() +
    '<div class="box pad stack"><h3>Etwas unter vier Augen klären?</h3><p class="mini">Frage nach einer passenden Person, ohne im Stream zu erscheinen.</p>' +
    btn("Stadtblick-Beispiel", "compose();preset()", "btn soft", "lock") +
    "</div></div>"
  );
}
function chooseTopics() {
  popup(
    "Meine Themen",
    '<p>Speichere Themen für den Schnellzugriff im Stream.</p><form class="field" onsubmit="changeTopics(event)">' +
      topics
        .map(
          (t, i) =>
            '<div class="split"><label class="check"><input type="checkbox" name="k" value="' +
            i +
            '" ' +
            (s.topics.includes(i) ? "checked" : "") +
            ">" +
            t +
            "</label>" +
            btn("Ansehen", "go('stream','Für dich'," + i + ")", "link") +
            "</div>",
        )
        .join("") +
      '<button class="btn">Speichern</button></form>' +
      link("Über diese Demo", "help()"),
  );
}
function changeTopics(e) {
  e.preventDefault();
  s.topics = new FormData(e.target).getAll("k").map(Number);
  go("stream");
}
function searchBox() {
  popup(
    "Im Stream suchen",
    '<label>Person, Thema oder Stichwort<input id="query" type="search" placeholder="z. B. Radio" oninput="results()"></label><div class="column" id="results"></div>',
  );
  $("query").focus();
  results();
}
function results() {
  let t = $("query").value.toLowerCase();
  $("results").innerHTML =
    posts
      .map((a, i) =>
        [a.body, a.ask, a.title, a.quote, topics[a.topic], people[a.a]?.[0]]
          .join(" ")
          .toLowerCase()
          .includes(t)
          ? btn(
              ava(a.a, 36) + "<span>" + esc(a.title || a.ask) + "</span>",
              "jump(" + i + ")",
              "option",
            )
          : "",
      )
      .join("") ||
    '<p class="muted">Kein Treffer in den Beispielgeschichten.</p>';
}
function help() {
  popup(
    "Mesh ausprobieren",
    '<p>Du liest als Simon im Mesh-Kreis. Über „Ich kenne jemanden“ kannst du zwei Personen getrennt fragen und die Perspektive wechseln. „Überrasch mich“ öffnet eine Frage aus einem anderen Bereich. Die anderen Personen, Gespräche und beruflichen Anfragen sind erfunden. Zwei passende Beispielbeiträge können zusammen einen Entwurf für deine Kurzvorstellung ergeben.</p><div class="notice stack"><b>Vom Stream zum Berufsprofil</b><p>Wähle bei Lenas Radio „Mitdenken“ und setze das Beispiel ein. Prüfe deinen Vorschlag, bearbeite ihn und vergleiche die Unternehmensansicht.</p></div><p>Über „Etwas teilen“ kannst du die vertrauliche Stadtblick-Frage ausprobieren. Im Postfach findest du sie wieder.</p><p class="small">Die Demo nutzt feste Szenen und einfache Textregeln. Keine externe KI, keine echten Kontakte, kein Versand. ' +
      (storeOk
        ? "Dein Stand bleibt lokal in diesem Browser-Tab."
        : "Dieser Browser speichert den Stand nur bis zum Neuladen.") +
      "</p>" +
      link("Was bleibt privat?", "privacy()") +
      btn("Demo zurücksetzen", "resetAsk()", "link", "rotate-ccw"),
  );
}
function privacy() {
  popup(
    "Wer sieht was?",
    '<div class="column"><h3>Im Kreis</h3><p>Offene Beiträge tragen deinen Namen. Bei geschützten Beiträgen wird er ausgeblendet. In beiden Fällen bestimmst du den Wortlaut.</p><h3>Nur für dich</h3><p>Vermittlungsfragen, stille Interessen und geschützte Antworten erscheinen nicht im Berufsprofil. Nur bei offenen Antworten kannst du einen Profilentwurf anlegen lassen.</p><h3>Für Unternehmen</h3><p>Eine übernommene Kurzvorstellung ist eigenständig. Wenn du eine Arbeitsprobe zurückziehst, bleibt deine Kurzvorstellung bestehen, bis du sie änderst. Die Vorschau enthält deine Kurzvorstellung, deine freigegebenen Texte und optional deinen Jobwunsch. Quellen und Nachrichten bleiben privat.</p></div><p class="small">Die Sichtbarkeit ist hier simuliert. Bitte keine vertraulichen Echtdaten eingeben.</p>' +
      link("Unternehmensansicht", "showEmployer()"),
  );
}
function resetAsk() {
  popup(
    "Demo zurücksetzen?",
    '<p>Du löschst alle eigenen Eingaben und kehrst zu den Beispielgeschichten zurück.</p><div class="actions">' +
      btn(
        "Zurücksetzen",
        "s=initial();removePhoto();go('stream')",
        "btn danger",
      ) +
      btn("Abbrechen", "modal.close()", "btn light") +
      "</div>",
  );
}
render();
