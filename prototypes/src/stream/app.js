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
    introductions: [],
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
  const a = sessionStorage.getItem("mesh-stream-v2");
  if (a) s = JSON.parse(a);
} catch {
  storeOk = false;
}
function save() {
  try {
    sessionStorage.setItem("mesh-stream-v2", JSON.stringify(s));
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
  (i < 0 ? ic("shield-check") : face(i)) +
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
          l +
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
    page === "stream"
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
    (ids.map((i) => post(i, tab === "Was daraus wurde")).join("") ||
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
          "<span>" +
            (s.introductions.includes(i)
              ? "Vorgemerkt"
              : "Ich kenne jemanden") +
            "</span>",
          "intro(" + i + ")",
          "action",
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
function intro(i) {
  popup(
    "Jemanden ins Gespräch bringen",
    who(posts[i].a) +
      '<p>Frag zuerst die Person, die du im Kopf hast. Erst wenn beide zustimmen, teilt ihr eure Kontaktdaten.</p><div class="source">„' +
      posts[i].ask +
      '“</div><p class="small">Mesh speichert nur deine Erinnerung. Es entsteht kein Profileintrag.</p>' +
      btn(
        s.introductions.includes(i)
          ? "Erinnerung entfernen"
          : "Für später vormerken",
        "remember(" + i + ")",
        "btn",
        "bookmark",
      ),
  );
}
function remember(i) {
  let added = !s.introductions.includes(i);
  s.introductions = added
    ? [i, ...s.introductions]
    : s.introductions.filter((x) => x !== i);
  modal.close();
  render();
  toast(added ? "Im Postfach vorgemerkt." : "Erinnerung entfernt.");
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
    ava(1, 88) +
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
    s.introductions
      .map(
        (i) =>
          '<div class="box pad stack">' +
          tag("Erinnerung", "user-round-plus") +
          "<h3>" +
          esc(posts[i].ask) +
          "</h3>" +
          link("Vorstellung vorbereiten", "intro(" + i + ")") +
          "</div>",
      )
      .join("") +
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
    '<p>Du liest als Simon im Mesh-Kreis. Die anderen Personen, Gespräche und beruflichen Anfragen sind erfunden. Zwei passende Beispielbeiträge können zusammen einen Entwurf für deine Kurzvorstellung ergeben.</p><div class="notice stack"><b>Vom Stream zum Berufsprofil</b><p>Wähle bei Lenas Radio „Mitdenken“ und setze das Beispiel ein. Prüfe deinen Vorschlag, bearbeite ihn und vergleiche die Unternehmensansicht.</p></div><p>Über „Etwas teilen“ kannst du die vertrauliche Stadtblick-Frage ausprobieren. Im Postfach findest du sie wieder.</p><p class="small">Die Demo nutzt feste Szenen und einfache Textregeln. Keine externe KI, keine echten Kontakte, kein Versand. ' +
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
      btn("Zurücksetzen", "s=initial();go('stream')", "btn danger") +
      btn("Abbrechen", "modal.close()", "btn light") +
      "</div>",
  );
}
render();
