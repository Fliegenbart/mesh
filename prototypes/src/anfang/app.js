const app = $("app"),
  key = "mesh-first-v1";
const initial = () => ({
  page: "hello",
  name: "",
  demo: false,
  answers: [],
  draft: "",
  correction: "",
  portrait: false,
  gifts: [],
  visitor: -1,
  version: "",
  goal: "",
  chosen: 0,
  revised: "",
  final: "",
  prior: "",
  editing: false,
});
let s = initial(),
  timer,
  ram = false;
try {
  let json = sessionStorage.getItem(key);
  if (json) s = JSON.parse(json);
} catch {
  ram = true;
}
function save() {
  try {
    sessionStorage.setItem(key, JSON.stringify(s));
  } catch {
    ram = true;
  }
}
const personName = () => esc(s.name),
  clip = (x, n = 120) => (x.length > n ? x.slice(0, n).trim() + "…" : x);
const edit = (t, f, i = "pencil") => btn(t, f, "edit", i);
const next = (t, f) => btn(t + ic("arrow-right"), f);
const primary = (t) =>
  '<button class="btn">' + t + ic("arrow-right") + "</button>";
const message = (t, i = "lock") =>
  '<span class="label">' + ic(i) + t + "</span>";
const step = (n, total) =>
  '<div class="progress" aria-label="Schritt ' +
  n +
  " von " +
  total +
  '">' +
  Array.from(
    { length: total },
    (_, i) =>
      '<span class="' +
      (i < n - 1 ? "done" : i === n - 1 ? "now" : "") +
      '"></span>',
  ).join("") +
  "</div>";
const mark = () =>
  '<span class="symbol"><svg viewBox="0 0 48 42" stroke-linecap="round" fill="none" stroke-width="3.5">' +
  [0, 1, 2]
    .map(
      (n) =>
        '<path stroke="' +
        ["#08735a", "#148971", "#7562b7"][n] +
        '" d="M3 ' +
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
        '"/>',
    )
    .join("") +
  "</svg></span>";
const replies = () => s.gifts.filter((g) => g.sent);
const active = () => s.gifts[s.visitor];
const answers = () => s.answers.map((a) => a.text);
const foot = () =>
  '<div class="foot">' +
  message("Nur in diesem Tab · KI simuliert") +
  btn("Von vorn beginnen", "resetAsk()", "link", "rotate-ccw") +
  "</div>";
function navigate(p) {
  s.page = p;
  modal.close();
  clearToast();
  render();
  window.scrollTo(0, 0);
}
function home() {
  if (s.page === "guest") return leaveGuest();
  if (s.page === "interview" && s.answers.length < 4) return help();
  navigate(s.portrait ? "self" : s.name ? "interview" : "hello");
}
function render() {
  save();
  const g = s.page === "guest";
  let tab = s.portrait && !g && s.page !== "interview";
  $("nav").innerHTML =
    logo() +
    (tab
      ? '<div class="tabs">' +
        [
          ["self", "Mein Bild"],
          [
            "others",
            "Fremdbild" +
              (replies().length ? " (" + replies().length + ")" : ""),
          ],
          ["combine", "Zusammenführen"],
        ]
          .map(([p, l]) =>
            btn(l, "navigate('" + p + "')", s.page === p ? "on" : ""),
          )
          .join("") +
        "</div>"
      : "") +
    (g
      ? '<div class="actions"><span class="guestTop">Gastansicht</span>' +
        btn("Zurück zur Demo", "leaveGuest()", "link") +
        "</div>"
      : '<div class="actions">' +
        (s.page === "hello"
          ? message("Private Demo")
          : '<span class="desktop">' + message("Nur für dich") + "</span>") +
        btn("So geht’s", "help()", "link", "circle-help") +
        "</div>");
  app.innerHTML =
    { hello, interview, self: selfPage, others, guest, combine }[s.page]() +
    (s.page === "hello" || g ? "" : foot());
  if ($("talk")) $("talk").scrollTop = $("talk").scrollHeight;
}
function help() {
  popup(
    "Dein erster Besuch",
    '<p>Du bist die erste Person bei Mesh. Für das Gespräch und deine erste persönliche Einschätzung brauchst du niemanden einzuladen.</p><div class="note stack"><b>Zwei Wege durch die Demo</b><p>Schreibe selbst oder nutze Simons Beispiel. Im Fremdbild kannst du die Rolle einer vertrauten Person übernehmen oder selbst eingeholte Antworten eintragen.</p></div><p class="mini">Die lokale Simulation passt Fragen und Texte über Schlüsselwörter und vorbereitete Beispiele an. Es ist kein KI-Dienst verbunden. Prüfe jede Deutung selbst.</p><p class="small">Es wird nichts verschickt. ' +
      (ram
        ? "Dein Browser speichert nur bis zum Neuladen."
        : "Deine Eingaben bleiben im Sitzungsspeicher dieses Tabs.") +
      ' Ein Text-Download bleibt als eigene Datei erhalten.</p><div class="actions">' +
      btn("Verstanden", "modal.close()") +
      btn("Demo zurücksetzen", "resetAsk()", "link", "rotate-ccw") +
      "</div>",
  );
}
function resetAsk() {
  popup(
    "Neu beginnen?",
    '<p>Das Gespräch, deine Entwürfe und alle Rückmeldungen in diesem Tab werden gelöscht.</p><div class="actions">' +
      btn("Demo zurücksetzen", "s=initial();navigate('hello')", "btn") +
      btn("Abbrechen", "modal.close()", "link") +
      "</div>",
  );
}
function hello() {
  return (
    '<section class="hero"><div class="lead">' +
    message("Du bist die erste Person bei Mesh.", "sprout") +
    '<h1 class="serif">Wann würde jemand sofort an dich denken?</h1><p class="sub">Erzähl mir von etwas, das du gern tust. Wir finden heraus, welche Möglichkeiten darin stecken. Danach kannst du Menschen fragen, die dich gut kennen.</p><div class="actions">' +
    next("Gespräch beginnen", "begin()") +
    btn("Mit Simons Beispiel", "exampleStart()", "link", "book-open") +
    '</div><p class="small">Vier Fragen für dich. Kein Konto nötig.<br>Das KI-Gespräch ist in dieser Demo simuliert.</p></div>' +
    meadow() +
    "</section>"
  );
}
function begin() {
  popup(
    "Wie darf ich dich nennen?",
    '<form class="col" onsubmit="start(event)"><label>Vorname oder Spitzname<input required autocomplete="off" name="fn" maxlength="28" placeholder="Dein Vorname" autofocus></label><p class="mini">Du kannst ganz für dich anfangen. Wenn du später jemanden fragst, erscheint nur dieser Name in der Einladung.</p><div class="actions">' +
      primary("Los geht’s") +
      btn("Mit Simons Beispiel", "exampleStart()", "btn light") +
      "</div></form>",
  );
}
function start(e) {
  e.preventDefault();
  let n = e.target.elements.fn.value.trim();
  if (!n) return;
  e.target.reset();
  s.name = n;
  navigate("interview");
}
function exampleStart() {
  s.demo = true;
  s.name = "Simon";
  navigate("interview");
}
const kinds = {
  data: [
    "Daten kritisch prüfen",
    "Was hast du selbst entschieden, bevor du den Zahlen getraut hast?",
    "Du gehst einer Vermutung so weit nach, dass man sie an Daten prüfen kann.",
    "Ich mache aus einer Vermutung eine überprüfbare Frage.",
    "es vielversprechende Zahlen gibt und jemand den entscheidenden Vergleich hinterfragen soll.",
    "Eine zweite Meinung zu einem Modell",
    "Bitte eine fachkundige Person, genau eine Annahme zu prüfen, die dein Ergebnis kippen könnte.",
    "Wer hat schon einmal eine Prognose im laufenden Betrieb geprüft und würde mir 20 Minuten lang widersprechen?",
    "Daten und Entscheidungen",
  ],
  build: [
    "Ideen erproben",
    "Welcher kleine Versuch hat dir mehr verraten als ein langer Plan?",
    "Du bringst eine Idee so früh in eine greifbare Form, dass andere darauf reagieren können.",
    "Ich mache aus einer vagen Idee einen ersten Versuch.",
    "eine Idee seit Monaten im Raum steht und jemand den ersten Prototyp braucht.",
    "Ein Nachmittag als Produktentwickler",
    "Setze dich neben jemanden, der den ersten Entwurf ausprobieren soll. Beobachte, wo du am liebsten eingreifen würdest.",
    "Wer möchte mit mir eine festgefahrene Idee an einem Nachmittag ausprobieren?",
    "Prototypen und Produkte",
  ],
  connect: [
    "Menschen zusammenbringen",
    "Was wusstest du über die beiden Seiten, das sie selbst noch nicht voneinander wussten?",
    "Du merkst, wenn zwei Menschen einander weiterhelfen könnten, bevor einer von ihnen danach fragt.",
    "Ich erkenne, wer bei einer offenen Frage miteinander ins Gespräch kommen sollte.",
    "zwei Menschen aus unterschiedlichen Bereichen zusammenkommen sollten.",
    "Eine überraschende Begegnung",
    "Schreibe zwei Menschen getrennt, warum du an sie gedacht hast. Stelle sie erst vor, wenn beide zustimmen.",
    "Woran arbeitest du gerade, und welche Erfahrung fehlt dir in deinem Umfeld?",
    "Vermittlung und Gemeinschaft",
  ],
  words: [
    "Etwas verständlich machen",
    "Wann hast du gemerkt, dass dein Gegenüber es wirklich verstanden hat?",
    "Du findest Worte für etwas, das anderen bisher schwer zugänglich war.",
    "Ich übersetze komplizierte Gedanken in Sprache, mit der andere weiterarbeiten können.",
    "ein guter Gedanke noch nicht bei den Menschen ankommt, für die er gedacht ist.",
    "Eine Werkstatt für klare Sprache",
    "Bitte eine Person, dir einen schwierigen Brief mit eigenen Worten zu erklären. Schreibt anschließend die erste Zeile zusammen neu.",
    "Welchen Text musst du immer wieder erklären, obwohl eigentlich alles drinsteht?",
    "Sprache und Vermittlung",
  ],
  care: [
    "Zuhören und begleiten",
    "Woran hast du gemerkt, was die andere Person in diesem Moment brauchte?",
    "Du kannst bei einer offenen Frage bleiben und merkst, was die andere Person gerade braucht.",
    "Ich helfe Menschen, ihre eigenen nächsten Schritte zu finden.",
    "jemand vor einer Entscheidung steht und erst einmal laut nachdenken möchte.",
    "Eine offene Sprechstunde",
    "Biete einer vertrauten Person einen Spaziergang an. Frage am Ende, welcher Moment ihr Klarheit gegeben hat.",
    "Wer möchte eine offene Entscheidung einmal mit mir durchdenken?",
    "Begleitung und Orientierung",
  ],
  create: [
    "Etwas gestalten",
    "Welche Stelle hast du noch einmal verändert, obwohl andere schon zufrieden waren?",
    "Du bemerkst Details, die den Charakter einer ganzen Arbeit verändern.",
    "Ich gebe einer Idee eine Form und arbeite so lange daran, bis sie sich stimmig anfühlt.",
    "etwas eine eigene Form braucht, ob als Bild, Objekt oder Geschichte.",
    "Ein gemeinsamer Entwurf",
    "Zeige zwei unterschiedliche Entwürfe und frage, was jeweils im Gedächtnis bleibt.",
    "Wer hat Lust, mit mir an einem unfertigen Entwurf weiterzudenken?",
    "Gestaltung und Ausdruck",
  ],
  plan: [
    "Ordnung schaffen",
    "Welche Entscheidung hat aus den vielen einzelnen Teilen einen gangbaren Weg gemacht?",
    "Du erkennst, was zuerst geklärt werden muss, damit andere weiterarbeiten können.",
    "Ich sortiere offene Fragen und mache den nächsten Schritt greifbar.",
    "ein Vorhaben an zu vielen offenen Enden hängt.",
    "Eine Entscheidung vorbereiten",
    "Hilf einem kleinen Team bei einer liegen gebliebenen Frage. Haltet fest, welche Entscheidung danach möglich war.",
    "Welches Projekt liegt gerade still, obwohl alle daran weiterarbeiten wollen?",
    "Organisation und Umsetzung",
  ],
  explore: [
    "Eine offene Frage erkunden",
    "An welcher Stelle kam es auf dich an? Erzähl mir einen kleinen Moment, an den du dich noch gut erinnerst.",
    "Vielleicht liegt deine Stärke in einem Schritt, den du selbst ganz selbstverständlich tust. Was würde jemand sehen, der dir über die Schulter schaut?",
    "Ich erkunde gerade, welcher Teil meiner Arbeit für andere besonders hilfreich ist.",
    "jemand eine offene Frage gemeinsam mit mir erkunden möchte.",
    "Den eigenen Beitrag genauer sehen",
    "Erzähle jemandem von der Situation aus unserem Gespräch. Frag nach einem Detail, das du selbst übersehen hast.",
    "Wann war es für dich hilfreich, dass ich dabei war?",
    "Eine eigene Spur",
  ],
};
const signals = {
  connect:
    /nicht kennen|noch gar nicht kennen|zusammenbr|zusammengebr|vernetz|verbinde|verbindu|vermittl|kontak[t]|vorgestellt|einander vor|stell.{0,9}vor|kennenlernen|richtigen (leute|menschen)|tisch gebracht|menschen zusammen|beiden seiten|miteinander ins gespräch/gi,
  care: /zuhör|zugehört|begleit|ermutig|mut mach|pflege|pfleg|tröst|kümmer|sorget|ängste|sicherheit geb|vertrauen|hospital|ratlos/gi,
  data: /statisti|daten|prognos|forecast|messung|modell|zahlen|vergleichen|stadtblick|vorhersag|forsch|analys/gi,
  words:
    /erklär|schreib|geschrieb|schrift|sprache|text|formulier|übersetz|verständ|beibring|beigebracht|wort[e]?\b|unterrich|redaktion|vortrag/gi,
  build:
    /prototyp|software|app\b|programmier|gebaut|bauen|erfind|werkzeug|entwickl|bastel|produkt|reparier|gewerkelt/gi,
  create:
    /musik|zeichn|fotograf|bildhau|malen|gemalt|gestalt|design|entwurf|handwerk|kompon|gitarre|töpfer|gesung|singen|tanz|nähe[n]|theater|kunst/gi,
  plan: /organis|strukturi|planen|geplant|koordini|sortier|ordnung|prioris|ablauf|abläufe|chaos|prozess|strategie/gi,
};
function score(t) {
  return Object.entries(signals)
    .map(([k, re]) => [k, (t.match(re) || []).length])
    .sort((a, b) => b[1] - a[1]);
}
function detect(t) {
  let [k, v] = score(t)[0];
  return v ? k : "explore";
}
function focusKind() {
  let [a = "", b = ""] = answers();
  return detect(b) !== "explore" ? detect(b) : detect(a);
}
const sample = [
  "Ich komme aus der Gestaltung und habe mit KI ein Modell gebaut, das Besucherzahlen vorhersagen soll. Ich weiß noch nicht, ob es wirklich etwas taugt.",
  "Ich habe mir selbst beigebracht, wie man Prognosen fair vergleicht. Mich reizt der Moment, in dem meine eigene Annahme scheitern könnte.",
  "Den Code kann ich inzwischen oft abgeben. Ich will aber selbst entscheiden, welche Frage wir an die Daten stellen.",
  "Ich würde gern jemanden aus der Forschung kennenlernen, der mir ehrlich sagt, wo ich mich verrenne. Vielleicht entsteht daraus eine Zusammenarbeit.",
];
const sampleSets = {
  words: [
    "Ich habe einen komplizierten Brief für meine Nachbarin übersetzt.",
    "Sie hat mir den nächsten Schritt mit eigenen Worten erklärt.",
    "Die erste Fassung darf KI schreiben. Mir ist wichtig, mit der Person zu sprechen, die sie lesen soll.",
    "Ich würde gern mit einer Beratungsstelle verständlichere Briefe entwickeln.",
  ],
  care: [
    "Eine Freundin wollte ihren Beruf wechseln. Ich habe lange zugehört.",
    "Es ging darum, ihr Mut zu machen, ohne ihr eine Lösung aufzudrängen.",
    "KI könnte Möglichkeiten sammeln. Ich möchte selbst zuhören.",
    "Ich möchte mit jemandem reden, der nach einer beruflichen Pause noch einmal angefangen hat.",
  ],
  build: [
    "Ich habe eine App für unseren Verein gebaut.",
    "Ich habe einen Prototyp gebaut und den Mitgliedern einfach zugeschaut.",
    "Die technischen Details würde ich abgeben. Ich möchte selbst dabei sein, wenn jemand die App ausprobiert.",
    "Ich würde gern mit einem zweiten Verein einen bezahlten Test versuchen.",
  ],
};
function exampleFor(i) {
  if (!i || (s.demo && answers()[0] === sample[0])) return sample[i];
  let k = detect(answers()[0] || "");
  return (sampleSets[k] ||
    (k === "data"
      ? sample
      : [
          "",
          "Ich musste entscheiden, was wir zuerst ausprobieren.",
          "Die Vorbereitung könnte KI übernehmen. Beim Ausprobieren möchte ich selbst dabei sein.",
          "Ich würde gern mit jemandem aus einem ganz anderen Beruf darüber reden.",
        ]))[i];
}
function turns(i) {
  let [a = "", b = "", c = ""] = answers(),
    k = focusKind();
  if (!i)
    return [
      "Schön, dass du da bist, " +
        s.name +
        ". Lass den Lebenslauf für einen Moment beiseite.",
      "Was hast du zuletzt aus eigenem Antrieb gemacht, obwohl dich niemand darum gebeten hat?",
    ];
  if (i === 1) {
    if (
      /weiß (es )?nicht|weiss (es )?nicht|keine ahnung|fällt mir nichts/i.test(
        a,
      )
    )
      return [
        "Das darf ruhig etwas Kleines sein.",
        "Wobei hat dich zuletzt jemand um Hilfe gebeten?",
      ];
    let j = detect(a);
    return [
      j === "data" && /taugt|unsicher|zweifel|nicht sicher/.test(a)
        ? "Du hast etwas gebaut und lässt offen, ob es funktioniert. Mich interessiert, wie du mit diesem Zweifel umgehst."
        : "Ich bleibe kurz bei deiner Geschichte. „" + clip(a, 104) + "“",
      kinds[j][1],
    ];
  }
  if (i === 2)
    return [
      b === sample[1]
        ? "Es reizt dich also, einen Fehler in deiner eigenen Idee zu finden. Angenommen, eine KI könnte dir morgen den kompletten Vergleich abnehmen."
        : {
            connect:
              "Du hast Menschen miteinander in Kontakt gebracht. Stell dir vor, die KI wüsste morgen genau, wer zu wem passt.",
            care: "Bei einer solchen Begegnung spielt oft der richtige Moment eine Rolle. Stell dir vor, eine KI könnte einen Teil der Begleitung übernehmen.",
            words:
              "Nehmen wir an, die KI findet für jede Zielgruppe die richtigen Worte.",
            build:
              "Stell dir vor, du könntest einen funktionierenden Prototyp morgen allein mit einem Satz in Auftrag geben.",
            create:
              "Stell dir vor, eine KI könnte in Sekunden hundert gelungene Varianten davon herstellen.",
            plan: "Stell dir vor, eine KI könnte morgen die gesamte Organisation übernehmen.",
            data: "Angenommen, eine KI könnte morgen den ganzen Vergleich für dich rechnen.",
          }[k] ||
          "Stell dir vor, eine KI könnte morgen den größten Teil dieser Aufgabe übernehmen.",
      "Was davon würdest du gern abgeben, und was würdest du trotzdem selbst tun wollen?",
    ];
  if (c === sample[2])
    return [
      "Die Frage hinter den Zahlen willst du selbst bestimmen. Wen würdest du jetzt gern dazuholen?",
      "Stell dir vor, morgen empfiehlt dich jemand weiter. Um welche Gelegenheit soll es gehen?",
    ];
  return [
    /kenn(en)?lernen|sprechen|austausch|mit jemand/i.test(c)
      ? "Du hast das Gespräch mit anderen erwähnt. Lass uns daraus einen konkreten Wunsch machen."
      : "Du hast beschrieben, was dir wichtig ist. Jetzt schauen wir nach vorn.",
    "Bei welcher Gelegenheit soll in den nächsten Wochen jemand an dich denken?",
  ];
}
const labels = [
  "Was du angefangen hast",
  "Dein Anteil",
  "Was dir bleiben soll",
  "Deine nächste Gelegenheit",
];
function interview() {
  let i = s.answers.length,
    end = i === 4,
    prior = s.answers
      .map(
        (a, j) =>
          '<div class="past"><div class="row"><p class="mini muted grow">' +
          esc(a.q) +
          "</p>" +
          ib(
            "pencil",
            "revise(" + j + ")",
            "Antwort " + (j + 1) + " bearbeiten",
          ) +
          '</div><p class="mymsg">' +
          esc(a.text) +
          "</p></div>",
      )
      .join("");
  const [lead, ask] = end ? ["", ""] : turns(i);
  const bot =
    '<div class="bot appear"><div class="label">' +
    mark() +
    " Mesh · KI-Simulation</div>";
  let part =
    bot +
    "<p>" +
    esc(lead) +
    '</p><h1 class="ask">' +
    esc(ask) +
    '</h1></div><form class="compose" onsubmit="respond(event)"><textarea id="talkInput" name="answer" aria-label="Deine Antwort" rows="4" maxlength="900" required oninput="s.draft=this.value;save()" placeholder="Erzähl einfach, wie es war …">' +
    esc(s.draft) +
    '</textarea><div class="split">' +
    edit("Beispiel einsetzen", "fillChat()", "pen-line") +
    primary("Antworten") +
    '</div></form><div class="after split">' +
    (i
      ? btn("Zurück", "previous()", "link", "arrow-left")
      : '<span class="small">Ein, zwei Sätze reichen.</span>') +
    '<span class="small">Nur für dich</span></div>';
  if (end)
    part =
      bot +
      '<p>Wenn ich deine Antworten zusammennehme, höre ich vor allem diesen Gedanken.</p><h1 class="ask">' +
      esc(s.correction || hypothesis()) +
      '</h1></div><p class="mini muted">Trifft das den Kern? Du kannst meine Lesart mit eigenen Worten ersetzen.</p><div class="actions" style="margin-top:19px">' +
      next("Das passt", "accept()") +
      btn("Anders formulieren", "correct()", "btn light", "pencil") +
      '</div><div class="after">' +
      btn("Letzte Antwort ändern", "previous()", "link", "arrow-left") +
      "</div>";
  return (
    '<div class="grid chatgrid"><section class="chat"><div class="split">' +
    message(
      end ? "Deine Rückmeldung" : "Frage " + (i + 1) + " von 4",
      "message-circle",
    ) +
    (s.demo ? '<span class="pill">Simons Beispiel</span>' : "") +
    "</div>" +
    step(end ? 5 : i + 1, 4) +
    '<div class="dialogue" id="talk">' +
    prior +
    "</div>" +
    part +
    '</section><aside class="notes box stack"><div class="split"><h3>Deine Notizen</h3>' +
    ic("lock") +
    "</div>" +
    wave() +
    (i
      ? s.answers
          .map(
            (a, j) =>
              '<div class="item"><span class="key">' +
              labels[j] +
              "</span><p>" +
              esc(clip(a.text, 123)) +
              "</p></div>",
          )
          .join("")
      : '<p class="quote summary">Ich höre erst einmal zu.</p><p class="mini muted">Hier siehst du, was du mir erzählt hast. Du kannst es jederzeit ändern.</p>') +
    "</aside></div>"
  );
}
function fillChat() {
  let x = $("talkInput");
  x.value = exampleFor(s.answers.length);
  s.draft = x.value;
  save();
  x.focus();
  x.setSelectionRange(x.value.length, x.value.length);
}
function respond(e) {
  e.preventDefault();
  let text = $("talkInput").value.trim(),
    i = s.answers.length;
  if (!text) {
    $("talkInput").focus();
    return;
  }
  s.answers.push({ q: turns(i)[1], text });
  s.draft = "";
  s.correction = "";
  navigate("interview");
}
function previous() {
  s.portrait = false;
  let a = s.answers.pop();
  s.draft = a.text;
  s.correction = "";
  navigate("interview");
}
function revise(j) {
  popup(
    labels[j],
    '<form class="field stack" onsubmit="doRevise(event,' +
      j +
      ')"><label>' +
      esc(s.answers[j].q) +
      '<textarea required name="t" rows="5" maxlength="900">' +
      esc(s.answers[j].text) +
      '</textarea></label><p class="small">Spätere Antworten bleiben erhalten. Die erste Einschätzung wird neu erstellt.</p>' +
      primary("Änderung übernehmen") +
      "</form>",
  );
}
function doRevise(e, j) {
  e.preventDefault();
  let t = e.target.elements.t.value.trim();
  if (!t) return;
  s.answers[j].text = t;
  s.portrait = false;
  s.correction = "";
  navigate("interview");
}
function hypothesis() {
  let k = focusKind(),
    [a, b, c] = answers();
  if (k === "data" && /scheitern|fair|zweifel|prüf|taugt/i.test(a + " " + b))
    return "Du kannst dich für eine neue Idee begeistern und trotzdem gezielt nach dem Punkt suchen, an dem sie scheitert.";
  if (k === "explore")
    return "An diesem Moment würde ich ansetzen. „" + clip(b, 135) + "“";
  return kinds[k][2];
}
function correct() {
  popup(
    "Wie würdest du es sagen?",
    '<form class="stack" onsubmit="event.preventDefault();let t=this.elements.t.value.trim();if(t){s.correction=t;navigate(\'interview\')}"><label>Deine Formulierung<textarea name="t" required rows="5" maxlength="480">' +
      esc(s.correction || hypothesis()) +
      '</textarea></label><p class="small">Dieser Satz ersetzt die Deutung der Demo. Er bleibt privat.</p>' +
      primary("So passt es besser") +
      "</form>",
  );
}
function accept() {
  if (s.portrait && s.version === (s.correction || hypothesis()))
    return navigate("self");
  s.portrait = true;
  s.version = s.correction || hypothesis();
  s.goal = answers()[3];
  s.chosen = 0;
  s.revised = "";
  s.final = "";
  s.plan = {};
  navigate("self");
}
const examples = [
  {
    name: "Mira",
    role: "Frühere Kollegin",
    a: [
      "Wenn zwei Menschen an ähnlichen Problemen arbeiten und sich noch gar nicht kennen.",
      "Du hast eine Kundin und einen Entwickler an einen Tisch gebracht. Beide waren überzeugt, dass sie völlig verschiedene Probleme hätten. Am Ende haben sie zusammen etwas gebaut.",
      "Ich würde dich einen Nachmittag lang Leute zusammenbringen lassen, die normalerweise nie miteinander reden.",
    ],
  },
  {
    name: "Jonas",
    role: "Früherer Geschäftspartner",
    a: [
      "Wenn ein Projekt feststeckt und niemand mehr weiß, welchen Experten man fragen könnte.",
      "Ich hätte einen Berater gesucht. Du hast mich mit einer Disponentin vernetzt. In zwanzig Minuten war klar, was wir übersehen hatten.",
      "Probier doch mal eine bezahlte Sprechstunde aus, in der du für ein festgefahrenes Projekt die richtigen Menschen findest.",
    ],
  },
  {
    name: "Ruth",
    role: "Freundin",
    a: [
      "Wenn ich eine verrückte Idee habe und wissen will, wo sie scheitern könnte.",
      "Du hast mir bei meiner Idee für eine Werkstatt gleich fünf Gegenfragen gestellt. Erst wollte ich nur, dass du zuhörst. Später haben mir die Fragen geholfen.",
      "Frag am Anfang, ob jemand gerade Mut oder eine kritische Prüfung braucht.",
    ],
  },
];
const guestQ = [
  "Bei welcher Gelegenheit würdest du sofort an mich denken?",
  "Was fällt mir leicht, das anderen schwerfällt? Erinnerst du dich an einen Moment?",
  "Was sollte ich deiner Meinung nach einmal ausprobieren?",
];
const shortQ = [
  "Wann du an mich denkst",
  "Was du beobachtet hast",
  "Deine Idee für mich",
];
function directions() {
  const k = focusKind(),
    p = kinds[k];
  const jobs = {
    data: [
      "Eine zweite Meinung vor einer Investition",
      "Wer ein neues Prognosewerkzeug einkaufen will, könnte jemanden brauchen, der den Vergleich mit dem bisherigen Verfahren hinterfragt.",
      "Woran würdet ihr vor dem Kauf merken, ob eine Prognose im Alltag wirklich hilfreicher ist als eure heutige Planung?",
    ],
    words: [
      "Teste einen Brief mit echten Lesern",
      "In einer Beratungsstelle könnte sich ein Auftrag ergeben, wenn dieselben Rückfragen zu einem Formular immer wieder Zeit kosten.",
      "Welchen Brief erklärt ihr am Telefon am häufigsten? Ich würde mit euch eine zweite Fassung testen.",
    ],
    build: [
      "Ein erster Test vor der Entwicklung",
      "Ein Team steht vor einer teuren Softwareentscheidung. Biete an, die unsicherste Annahme mit einer einfachen Vorführung zu testen.",
      "Welche Frage würdet ihr gern beantworten, bevor ihr ein ganzes Projekt in Auftrag gebt?",
    ],
    connect: [
      "Ein Gespräch, das einem Projekt fehlt",
      "Ein Projektteam sucht einen Ausweg. Prüfe, ob es für die Vorbereitung und Moderation einer gezielten Begegnung zahlen würde.",
      "Welche Person mit praktischer Erfahrung fehlt euch bisher am Tisch?",
    ],
    care: [
      "Ein neues Angebot begleiten",
      "Sprich mit einer Organisation, die neue Mitarbeitende einarbeitet. Frage, wo es im ersten Monat an persönlicher Begleitung fehlt.",
      "An welchem Punkt wünschen sich eure neuen Kollegen am häufigsten ein persönliches Gespräch?",
    ],
    plan: [
      "Eine Entscheidung vorbereiten",
      "Suche ein kleines Team mit einem stockenden Projekt. Finde heraus, ob ein moderierter Entscheidungsworkshop hilfreich wäre.",
      "Was schiebt ihr von Woche zu Woche weiter, obwohl ihr eigentlich entscheiden könntet?",
    ],
    create: [
      "Ein Entwurf mit zwei Richtungen",
      "Frage ein kleines Kulturprojekt, ob es vor der nächsten Veröffentlichung zwei unterschiedliche Entwürfe testen will.",
      "Was sollen die Menschen fühlen, wenn sie das erste Mal von eurem Projekt hören?",
    ],
  };
  return [
    [p[5], p[6], p[7]],
    jobs[k] || [
      "Eine berufliche Gelegenheit öffnen",
      "Nimm eine Person in den Blick, die für ein solches Vorhaben Budget hat. Frage sie, für welchen Teil sie externe Hilfe einkaufen würde. Ein Gespräch genügt.",
      "Ich denke über ein Angebot nach. " +
        s.goal +
        " In welcher konkreten Situation würdest du dafür jemanden dazuholen?",
    ],
    [
      "Ein fremdes Fach kennenlernen",
      "Frag jemanden aus einem ganz anderen Arbeitsfeld, wann dort ein ähnliches Problem auftaucht. Tauscht je ein Beispiel aus.",
      "Bei mir geht es gerade um diese Frage. " +
        clip(answers()[0], 140) +
        " Fällt dir dazu ein Beispiel aus deinem eigenen Alltag ein?",
    ],
  ];
}
function pathCard() {
  let opts = directions(),
    a = opts[s.chosen];
  return (
    '<section class="box stack"><h2>Was du jetzt ausprobieren kannst</h2><div class="chips">' +
    ["Kleiner Versuch", "Berufliche Chance", "Perspektivwechsel"]
      .map(
        (l, i) =>
          '<button class="choicechip ' +
          (s.chosen === i ? "active" : "") +
          '" aria-pressed="' +
          (s.chosen === i) +
          '" onclick="pick(' +
          i +
          ')">' +
          l +
          "</button>",
      )
      .join("") +
    "</div><h3>" +
    esc(a[0]) +
    "</h3><p>" +
    esc(a[1]) +
    '</p><div class="note tinystack"><span class="key">Ein möglicher erster Satz</span><p>' +
    esc(s.plan?.[s.chosen] || a[2]) +
    '</p></div><div class="actions">' +
    edit("Text anpassen und mitnehmen", "takePath()", "pen-line") +
    "</div></section>"
  );
}
function pick(i) {
  s.chosen = i;
  const top = $("path").getBoundingClientRect().top;
  render();
  window.scrollBy(0, $("path").getBoundingClientRect().top - top);
}
function takePath() {
  popup(
    "Dein erster Schritt",
    '<label>Entwurf nur für dich<textarea id="firstText" rows="5" maxlength="1600">' +
      esc(s.plan?.[s.chosen] || directions()[s.chosen][2]) +
      '</textarea></label><p class="small">Du kannst den Text selbst verwenden. Mesh verschickt nichts.</p><div class="actions">' +
      btn("Als Notiz speichern", "keepStep()", "btn", "check") +
      btn("Text kopieren", "copyField('firstText')", "btn light") +
      '</div><p class="small" id="copied"></p>',
  );
}
async function copyField(id) {
  let f = $(id);
  try {
    await navigator.clipboard.writeText(f.value);
    $("copied").textContent = "Text kopiert.";
  } catch {
    f.focus();
    f.select();
    $("copied").textContent =
      "Text markiert. Du kannst ihn jetzt über das Kopiermenü kopieren.";
  }
}
function keepStep() {
  let v = $("firstText").value.trim();
  if (!v) return;
  s.plan = s.plan || {};
  s.plan[s.chosen] = v;
  modal.close();
  render();
  toast("Als private Notiz gespeichert.");
}
function selfPage() {
  const p = kinds[focusKind()];
  return (
    '<section class="narrow portrait"><div class="intro"><span class="label">' +
    ic("lock") +
    ' Dein privater Entwurf</span><h1 class="serif">' +
    personName() +
    ', das höre ich heraus.</h1><p>Eine erste Lesart deiner Geschichte. Du entscheidest, was davon stimmt.</p></div><div class="grid"><div class="col"><section class="primary stack"><div class="split"><b>Was du einbringst</b>' +
    edit("Ändern", "editView()") +
    '</div><p class="quote">' +
    esc(s.version) +
    '</p><details><summary>Wie kam das zustande?</summary><div class="stack sep"><p class="mini">' +
    (s.correction
      ? "Hier steht deine eigene Korrektur."
      : "Die Simulation ordnet deine ersten beiden Antworten über Stichwörter einem Thema zu. Der Vorschlag ist keine Bewertung.") +
    "</p>" +
    s.answers
      .map(
        (a, j) =>
          '<div class="tinystack"><b class="mini">' +
          labels[j] +
          '</b><p class="mini">' +
          esc(a.text) +
          "</p></div>",
      )
      .join("") +
    btn("Antworten überarbeiten", "navigate('interview')", "link") +
    '</div></details></section><div class="mobile" id="smallInvite">' +
    invitePanel(true) +
    '</div><section class="box stack"><h3>Was du selbst behalten möchtest</h3><p class="muteline">' +
    esc(answers()[2]) +
    "</p><h3>Wofür man an dich denken darf</h3><p>" +
    esc(s.goal) +
    '</p></section><div id="path">' +
    pathCard() +
    '</div></div><aside class="notes col"><div class="desktop">' +
    invitePanel() +
    '</div><section class="box stack">' +
    message("Dein erster Besuch", "sprout") +
    '<p class="mini">Auch ohne weitere Mitglieder kannst du diesen Entwurf mitnehmen und deinen nächsten Schritt ausprobieren.</p>' +
    btn("Meine Notiz herunterladen", "download()", "link", "file-text") +
    "</section></aside></div></section>"
  );
}
function invitePanel(tiny = false) {
  return (
    '<section class="box wide stack">' +
    (tiny ? "" : meadow(replies().length)) +
    "<h2>" +
    (replies().length
      ? "Eine andere Sicht auf dich"
      : "Was sehen andere in dir?") +
    '</h2><p class="mini">' +
    (replies().length
      ? replies().length +
        " Rückmeldung" +
        (replies().length === 1 ? " liegt" : "en liegen") +
        " für dich bereit."
      : "Bitte jemanden, der dich gut kennt, um drei Beobachtungen. Ein Konto braucht die Person dafür nicht.") +
    "</p>" +
    btn(
      (replies().length ? "Fremdbild ansehen" : "Jemanden fragen") +
        ic("arrow-right"),
      "navigate('others')",
      "btn wide",
    ) +
    "</section>"
  );
}
function editView() {
  popup(
    "Dein Bild von dir",
    '<form class="stack" onsubmit="changeSelf(event)"><label>Was du einbringst<textarea name="v" required rows="4" maxlength="600">' +
      esc(s.version) +
      '</textarea></label><label>Wofür man an dich denken darf<textarea name="g" required rows="3" maxlength="900">' +
      esc(s.goal) +
      "</textarea></label>" +
      primary("Speichern") +
      "</form>",
  );
}
function changeSelf(e) {
  e.preventDefault();
  let f = e.target.elements;
  if (!f.v.value.trim() || !f.g.value.trim()) return;
  s.correction = s.version = f.v.value.trim();
  s.goal = f.g.value.trim();
  s.final = "";
  modal.close();
  render();
}
const exampleFace = [2, 3, 4];
function head(g, n = 40) {
  return g.ex >= 0
    ? ava(exampleFace[g.ex], n)
    : '<span class="person p' +
        (s.gifts.indexOf(g) % 3) +
        '" style="width:' +
        n +
        "px;height:" +
        n +
        'px">' +
        esc(g.name.slice(0, 1).toUpperCase()) +
        "</span>";
}
function whoGift(g) {
  return (
    '<div class="row">' +
    head(g) +
    '<div class="grow"><b class="copy">' +
    esc(g.name) +
    '</b><div class="small copy">' +
    esc(g.role) +
    (g.ex >= 0 ? " · Beispiel" : "") +
    "</div></div></div>"
  );
}
function others() {
  const n = replies().length;
  return (
    '<section class="narrow"><div class="intro">' +
    message("Fremdbild · nur für dich", "users") +
    '<h1 class="serif">' +
    (n ? "So erleben dich andere." : "Wer kennt eine andere Seite von dir?") +
    "</h1><p>" +
    (n
      ? "Lies die Antworten im Wortlaut. Welche Beobachtung hättest du selbst nie aufgeschrieben?"
      : "Vielleicht jemand, mit dem du früher gearbeitet hast. Oder ein Mensch, der dich kennt, seit du ganz andere Pläne hattest.") +
    '</p></div><div class="grid"><div class="col">' +
    (n
      ? '<section class="softcard stack"><div class="row"><div class="avatarline">' +
        replies()
          .map((g) => head(g, 36))
          .join("") +
        "</div><b>" +
        n +
        " " +
        (n === 1 ? "Rückmeldung" : "Rückmeldungen") +
        "</b></div>" +
        next("Mit meinem Bild vergleichen", "navigate('combine')") +
        "</section>"
      : "") +
    s.gifts
      .map(
        (g, i) =>
          '<div class="box stack"><div class="split">' +
          whoGift(g) +
          ib("trash-2", "removeGuest(" + i + ")", "Eintrag entfernen") +
          "</div>" +
          (g.sent
            ? '<p class="quote">„' +
              esc(g.a[0]) +
              "“</p><details><summary>Alle drei Antworten lesen</summary>" +
              reviewText(g) +
              "</details>"
            : '<p class="mini muted">Noch keine Rückmeldung. Für die Demo kannst du die Perspektive wechseln.</p>' +
              btn(
                "Gastansicht öffnen",
                "enterGuest(" + i + ")",
                "btn soft",
                "eye",
              ) +
              btn("Einladung ansehen", "invitePreview(" + i + ")", "link")) +
          "</div>",
      )
      .join("") +
    '<section class="box stack"><h2>' +
    (s.gifts.length ? "Eine weitere Perspektive" : "Deine erste Einladung") +
    '</h2><p class="mini">Wähle eine fiktive Person zum Ausprobieren oder gib selbst einen Namen ein.</p><div class="col compact">' +
    examples
      .map((g, j) =>
        s.gifts.some((x) => x.ex === j)
          ? ""
          : btn(
              ava(exampleFace[j], 42) +
                '<span class="grow"><b>' +
                g.name +
                "</b><small>" +
                g.role +
                " · Beispiel</small></span>" +
                ic("chevron-right"),
              "addExample(" + j + ")",
              "choice",
            ),
      )
      .join("") +
    "</div>" +
    btn("Eigene Person eintragen", "customInvite()", "link", "plus") +
    "</section>" +
    (n === 1 && s.demo
      ? btn(
          "Zwei weitere Beispielstimmen lesen",
          "fastForward()",
          "btn light",
          "clock-3",
        )
      : "") +
    '</div><aside class="notes col"><section class="tint stack"><h3>Die drei Fragen</h3>' +
    guestQ.map((q) => '<p class="mini">' + q + "</p>").join("") +
    '</section><div class="note stack">' +
    message("Was dein Gast sieht") +
    '<p class="mini">Nur deinen Vornamen, die Einladung und die Fragen. Das Gespräch und andere Rückmeldungen bleiben bei dir.</p><p class="small">Lokaler Rollenwechsel. Es wird keine Nachricht verschickt.</p></div></aside></div></section>'
  );
}
function addExample(j) {
  if (s.gifts.find((g) => g.ex === j)) return;
  let g = examples[j];
  s.gifts.push({
    name: g.name,
    role: g.role,
    ex: j,
    a: ["", "", ""],
    sent: false,
    step: 0,
  });
  render();
  invitePreview(s.gifts.length - 1);
}
function customInvite() {
  popup(
    "Wen möchtest du fragen?",
    '<form class="stack" onsubmit="addNew(event)"><label>Vorname oder Kürzel<input required maxlength="28" name="fn" placeholder="Vorname"></label><label>Woher kennt ihr euch?<input name="role" maxlength="65" placeholder="Zum Beispiel aus der Ausbildung"></label><p class="small">Die Beziehung ist nur eine Notiz für dich. Es werden keine Kontaktdaten benötigt.</p>' +
      primary("Einladung ansehen") +
      "</form>",
  );
}
function addNew(e) {
  e.preventDefault();
  let f = e.target.elements,
    n = f.fn.value.trim();
  if (!n) return;
  s.gifts.push({
    name: n,
    role: f.role.value.trim() || "Persönliche Einladung",
    ex: -1,
    a: ["", "", ""],
    sent: false,
    step: 0,
  });
  render();
  invitePreview(s.gifts.length - 1);
}
function inviteText(g) {
  return (
    "Hallo " +
    g.name +
    ",\n\nich will herausfinden, wann andere an mich denken. Du kennst mich aus Momenten, die in keinem Lebenslauf stehen. Würdest du mir drei kurze Fragen beantworten? Ein Beispiel aus unserem Alltag wäre schön.\n\n" +
    guestQ.map((q, j) => j + 1 + ". " + q).join("\n") +
    "\n\nDie Antworten sind für mich persönlich. Bitte antworte mir direkt. Danke dir!\n" +
    s.name
  );
}
function invitePreview(i) {
  let g = s.gifts[i];
  popup(
    "So könntest du fragen",
    whoGift(g) +
      '<textarea id="inviteCopy" rows="7" aria-label="Einladungstext" readonly>' +
      esc(inviteText(g)) +
      '</textarea><div class="actions">' +
      btn(
        "Als " + esc(g.name) + " antworten",
        "enterGuest(" + i + ")",
        "btn",
        "eye",
      ) +
      btn("Text kopieren", "copyField('inviteCopy')", "btn light") +
      '</div><p id="copied" class="small">Du kannst die Gastansicht hier durchspielen oder den Text selbst weitergeben und die Antworten später eintragen. Das Kopieren verschickt nichts.</p>',
  );
}
function removeGuest(i) {
  popup(
    "Eintrag entfernen?",
    "<p>Die Einladung und gegebenenfalls die Antworten von " +
      esc(s.gifts[i].name) +
      ' werden gelöscht. Ein selbst geschriebener Abschlusstext bleibt erhalten.</p><div class="actions">' +
      btn(
        "Entfernen",
        "s.gifts.splice(" + i + ',1);navigate("others")',
        "btn",
      ) +
      btn("Abbrechen", "modal.close()", "link") +
      "</div>",
  );
}
function enterGuest(i) {
  s.visitor = i;
  navigate("guest");
}
function leaveGuest() {
  s.visitor = -1;
  navigate("others");
}
function guestPrompt(j) {
  return [
    "Wann würdest du sofort an " + s.name + " denken?",
    "Was fällt " + s.name + " leicht, das anderen schwerfällt?",
    "Was sollte " + s.name + " einmal ausprobieren?",
  ][j];
}
function reviewText(g) {
  return (
    '<div class="col sep">' +
    g.a
      .map(
        (a, j) =>
          '<div class="tinystack"><b class="mini">' +
          shortQ[j] +
          '</b><p class="textblock">' +
          esc(a) +
          "</p></div>",
      )
      .join("") +
    "</div>"
  );
}
function guest() {
  const g = active(),
    j = g.step,
    n = esc(g.name);
  if (g.sent)
    return (
      '<section class="center smallpage guest"><div class="panel stack">' +
      tag("Antwort in der Demo hinterlegt", "check") +
      '<h1 class="serif">Danke, ' +
      n +
      ".</h1><p>Du hast " +
      personName() +
      " drei Erinnerungen mitgegeben. Vielleicht war etwas dabei, das noch nie jemand so ausgesprochen hat.</p>" +
      btn("Zurück zu " + personName(), "leaveGuest()", "btn", "arrow-left") +
      '<div class="sep stack"><h3>Und wann denkt jemand an dich?</h3><p class="mini">Du kannst für dich selbst anfangen. Dein Beitrag hier verpflichtet dich zu nichts.</p>' +
      btn("Eigenen Anfang ansehen", "ownStart()", "link", "sprout") +
      "</div></div></section>"
    );
  if (j === 0)
    return (
      '<section class="center smallpage guest"><div class="panel stack">' +
      message("Einladung von " + personName(), "mail") +
      '<h1 class="serif">Hallo ' +
      n +
      ", darf ich dich etwas fragen?</h1>" +
      wave() +
      '<p class="quote">„Du kennst mich aus Momenten, die in keinem Lebenslauf stehen. Bei welcher Gelegenheit würdest du an mich denken?“</p><p class="mini">Drei kurze Fragen. Du brauchst kein Konto. ' +
      personName() +
      " sieht deine Antworten mit deinem Namen, sobald du sie freigibst.</p>" +
      next("Ich mache mit", "guestStep(1)") +
      btn("Lieber nicht", "decline()", "link") +
      '<p class="small">Lokale Gastansicht zum Ausprobieren. Kein Versand.</p></div></section>'
    );
  if (j === 4)
    return (
      '<section class="center smallpage guest"><div class="panel stack"><h1 class="serif">So liest es ' +
      personName() +
      ".</h1>" +
      reviewText(g) +
      '<p class="small">Du gibst alle drei Antworten unter deinem Namen frei. In der Demo bleiben sie im selben Tab.</p><div class="actions">' +
      next("Antworten freigeben", "submitGuest()") +
      btn("Bearbeiten", "guestStep(1)", "btn light") +
      "</div></div></section>"
    );
  return (
    '<section class="center smallpage guest"><div class="split">' +
    message("Für " + personName(), "heart-handshake") +
    '<span class="small">Frage ' +
    j +
    " von 3</span></div>" +
    step(j, 3) +
    '<div class="panel col"><h1 class="serif">' +
    esc(guestPrompt(j - 1)) +
    '</h1><p class="mini muted">' +
    [
      "Denk an ein Problem, einen Anlass oder einen Menschen, den du vorstellen würdest.",
      "Erzähl von einer Situation, die du selbst erlebt hast.",
      "Eine kleine Idee genügt. Es darf auch etwas sein, das ihr gemeinsam tun könntet.",
    ][j - 1] +
    '</p><form class="col" onsubmit="guestAnswer(event)"><textarea id="guestText" rows="4" name="a" maxlength="850" required aria-label="Deine Beobachtung" placeholder="Ich erinnere mich …">' +
    esc(g.a[j - 1]) +
    "</textarea>" +
    (g.ex >= 0
      ? edit("Beispielantwort einsetzen", "exampleGuest()", "pen-line")
      : "") +
    '<div class="split">' +
    btn("Zurück", "backGuest()", "link", "arrow-left") +
    primary(j === 3 ? "Antworten prüfen" : "Weiter") +
    "</div></form></div></section>"
  );
}
function ownStart() {
  popup(
    "Dein eigener Anfang",
    '<p>Du kannst in einem eigenen Tab bei null beginnen. Das Gespräch der einladenden Person bleibt in diesem Tab.</p><a class="btn" href="' +
      esc(location.href.split("#")[0]) +
      '" target="_blank" rel="noopener noreferrer">Neues Gespräch öffnen ' +
      ic("arrow-up-right") +
      "</a>" +
      btn("Zurück zur Rückmeldung", "modal.close()", "link"),
  );
}
function decline() {
  popup(
    "Ohne Antwort beenden?",
    '<p>Deine Entwürfe werden gelöscht. Die einladende Person erhält keine Begründung.</p><div class="actions">' +
      btn("Beenden", "active().step=0;active().a=['','',''];leaveGuest()") +
      btn("Zurück", "modal.close()", "link") +
      "</div>",
  );
}
function guestStep(j) {
  active().step = j;
  navigate("guest");
}
function exampleGuest() {
  let g = active();
  $("guestText").value = examples[g.ex].a[g.step - 1];
  $("guestText").focus();
}
function guestAnswer(e) {
  e.preventDefault();
  let g = active(),
    v = $("guestText").value.trim();
  if (!v) return;
  g.a[g.step - 1] = v;
  guestStep(g.step + 1);
}
function backGuest() {
  let g = active();
  g.a[g.step - 1] = $("guestText").value;
  guestStep(g.step - 1);
}
function submitGuest() {
  let g = active();
  if (!g.a.every((v) => v.trim())) return;
  g.sent = true;
  navigate("guest");
}
function fastForward() {
  examples.forEach((g, j) => {
    if (!s.gifts.some((x) => x.ex === j))
      s.gifts.push({ ...g, ex: j, step: 4, a: [...g.a], sent: true });
  });
  navigate("combine");
}
function guestTheme(g) {
  const a = detect(g.a[0]);
  return a === "explore" ? detect(g.a[1]) : a;
}
function insight() {
  const r = replies(),
    self = focusKind();
  let counts = Object.keys(signals)
    .map((k) => ({ k, voices: r.filter((g) => guestTheme(g) === k) }))
    .filter((a) => a.voices.length)
    .sort((a, b) => b.voices.length - a.voices.length);
  const best = counts[0],
    k = best?.k || "explore",
    voices = best?.voices || r.slice(0, 1);
  const names = voices.map((g) => g.name).join(" und "),
    many = voices.length > 1,
    allExamples = voices.every(
      (g) => g.ex >= 0 && g.a.every((v, j) => v === examples[g.ex].a[j]),
    );
  let theme = kinds[k][0],
    desc = many
      ? "Mehrere Antworten erinnern an dasselbe Thema."
      : "Eine persönliche Beobachtung, die du mit deiner eigenen Erfahrung abgleichen kannst.",
    idea = kinds[k][7],
    trial = kinds[k][6],
    button = kinds[k][4];
  const simons =
    answers()
      .slice(0, 2)
      .every((a, i) => a === sample[i]) && !s.correction;
  if (k === "connect" && allExamples && simons) {
    theme = "Wer fehlt noch am Tisch?";
    desc =
      "Du erzählst, wie du eine Prognose kritisch prüfst. " +
      names +
      (many ? " erinnern sich" : " erinnert sich") +
      " daran, wie du die Person findest, die eine entscheidende Frage beantworten kann. Vielleicht gehört beides für dich zusammen.";
    idea =
      "Ich bringe Erfahrung aus der Praxis und einen kritischen Blick auf Daten zusammen. Denk an mich, wenn ihr eine Idee prüfen wollt und noch nicht wisst, wen ihr dafür fragen solltet.";
    trial =
      "Nimm die offene Frage aus deinem Prognoseprojekt mit in zwei getrennte Gespräche. Frage einen Statistiker und eine Person aus der Praxis, welche Annahme sie zuerst prüfen würden. Wo widersprechen sie sich?";
    button =
      "euer Team eine Idee auf den Prüfstand stellen will und noch eine andere Perspektive braucht.";
  } else if (k === "explore") {
    theme = "Was überrascht dich an diesem Satz?";
    desc =
      "Dafür habe ich noch keinen passenden Begriff. Was erkennst du selbst in den Worten von " +
      names +
      "?";
    idea = "Ich möchte herausfinden, was sich daraus machen lässt. " + s.goal;
  } else if (k === self) {
    desc =
      "Dein Beispiel und die Erinnerung" +
      (many ? "en" : "") +
      " von " +
      names +
      " berühren ein ähnliches Thema. Welche konkrete Situation möchtest du als Beispiel behalten?";
    idea = kinds[k][3] + " Denk an mich, wenn " + button;
  } else {
    desc =
      "Du hast deine eigene Geschichte erzählt. " +
      names +
      (many ? " setzen" : " setzt") +
      " einen anderen Schwerpunkt. Würdest du diesen Teil von dir selbst so beschreiben?";
    idea = "Denk an mich, wenn " + button;
  }
  return { theme, desc, idea, trial, voices, k, many };
}
function combine() {
  if (!replies().length)
    return (
      '<div class="center panel stack">' +
      message("Noch keine Rückmeldung", "users") +
      '<h1 class="serif">Wessen Blick fehlt dir?</h1><p>Die erste fremde Perspektive reicht für einen Vergleich. Du kannst die Rückmeldung in der Gastansicht selbst durchspielen.</p>' +
      next("Jemanden fragen", "navigate('others')") +
      "</div>"
    );
  const m = insight(),
    all = replies(),
    n = all.length,
    source = m.voices[0];
  return (
    '<section class="narrow result portrait"><div class="intro">' +
    message(
      "Dein Selbstbild und " +
        n +
        " " +
        (n === 1 ? "Rückmeldung" : "Rückmeldungen"),
      "users",
    ) +
    '<h1 class="serif">Was du vielleicht übersiehst.</h1><p>Entscheide selbst, welche Beobachtung du behalten möchtest.</p></div><div class="grid compare"><div class="box stack"><div class="label">' +
    mark() +
    ' Dein Bild von dir</div><p class="quote">' +
    esc(s.version) +
    "</p>" +
    edit("Mein Bild ändern", "editView()") +
    '</div><div class="box stack">' +
    whoGift(source) +
    '<p class="quote">„' +
    esc(source.a[1]) +
    "“</p>" +
    btn(
      "Ganze Antwort lesen",
      "oneReply(" + s.gifts.indexOf(source) + ")",
      "link",
    ) +
    '</div></div><div class="col" style="margin-top:19px"><div class="panel stack">' +
    message(
      "Ein möglicher Zusammenhang · " +
        m.voices.length +
        " von " +
        n +
        " " +
        (n === 1 ? "Stimme" : "Stimmen"),
      "sparkles",
    ) +
    '<h2 class="ask">' +
    esc(m.theme) +
    '</h2><p class="leadline">' +
    esc(m.desc) +
    '</p><div class="actions">' +
    m.voices
      .map((g) =>
        btn(
          head(g, 28) + esc(g.name),
          "oneReply(" + s.gifts.indexOf(g) + ")",
          "btn light smallbtn",
        ),
      )
      .join("") +
    '</div><details><summary>Wie entsteht diese Deutung?</summary><p class="small" style="margin-top:10px">Die Demo sucht pro Person nach einem Thema in der ersten Antwort. Nur wenn das nicht gelingt, nutzt sie die zweite. Tippe auf einen Namen, um die Quelle zu lesen. Ein einzelner Eindruck ist keine Bestätigung. Beispielantworten sind erfunden. Deine Korrektur hat Vorrang.</p></details></div>' +
    '<div class="grid"><div class="primary stack"><h2>Wann man an dich denken darf</h2><p class="quote">' +
    esc(s.final || m.idea) +
    '</p><p class="small">' +
    (s.final
      ? "Als eigener Text gespeichert. Bleibt privat."
      : "Ein Vorschlag für deinen Kreis. Noch nicht übernommen.") +
    '</p><div class="actions">' +
    btn(
      s.final ? "Text ändern" : "Anpassen und übernehmen",
      "adopt()",
      "btn",
      "pen-line",
    ) +
    (!s.final
      ? btn("Eigener Text", "adopt(true)", "link")
      : btn("Zurück zum Vorschlag", "s.final='';render()", "link")) +
    '</div></div><div class="box stack"><h3>Ein Versuch für diese Woche</h3><p class="mini">' +
    esc(m.trial) +
    "</p>" +
    btn("Meine Notiz herunterladen", "download()", "link", "file-text") +
    "</div></div>" +
    '<div class="panel stack"><h2>Was man dir zutraut</h2><p class="mini muted">Die dritte Frage an deine Gäste war, was du einmal ausprobieren solltest.</p>' +
    all
      .map(
        (g) =>
          '<div class="sep stack">' +
          whoGift(g) +
          '<p class="quote">„' +
          esc(g.a[2]) +
          "“</p>" +
          edit(
            "Als nächsten Schritt festhalten",
            "newGoal(" + s.gifts.indexOf(g) + ")",
            "plus",
          ) +
          "</div>",
      )
      .join("") +
    (s.prior
      ? '<div class="notice note"><b>Das probiere ich aus</b><p>' +
        esc(s.prior) +
        "</p></div>"
      : "") +
    '</div><div class="actions">' +
    link("Zurück zum Fremdbild", "navigate('others')") +
    btn("Mein privates Bild", "navigate('self')", "btn light") +
    "</div></div></section>"
  );
}
function oneReply(i) {
  let g = s.gifts[i];
  popup(
    "Was " + esc(g.name) + " sieht",
    whoGift(g) + reviewText(g) + btn("Zurück", "modal.close()", "btn light"),
  );
}
function adopt(blank = false) {
  popup(
    "Deine Worte",
    '<form class="stack" onsubmit="keepFinal(event)"><label>Bei welcher Gelegenheit soll man an dich denken?<textarea name="v" rows="6" required maxlength="1600">' +
      esc(blank ? "" : s.final || insight().idea) +
      '</textarea></label><p class="small">Du übernimmst nur diesen Satz. Das Gespräch und die Antworten deiner Gäste bleiben privat.</p>' +
      primary("Für mich übernehmen") +
      "</form>",
  );
}
function keepFinal(e) {
  e.preventDefault();
  let v = e.target.elements.v.value.trim();
  if (!v) return;
  s.final = v;
  modal.close();
  render();
  toast("In deiner privaten Notiz gespeichert.");
}
function newGoal(i) {
  popup(
    "Was willst du versuchen?",
    '<form class="stack" onsubmit="event.preventDefault();s.prior=this.elements.t.value.trim();modal.close();render();toast(\'Schritt gespeichert.\')"><label>Dein nächster Schritt<textarea name="t" required maxlength="950">' +
      esc(s.gifts[i].a[2]) +
      "</textarea></label>" +
      primary("Schritt speichern") +
      "</form>",
  );
}
function download() {
  const txt = [
    "Mesh · Meine persönliche Notiz",
    s.name,
    "",
    "Was ich einbringe",
    s.version,
    "",
    "Was ich selbst behalten möchte",
    answers()[2],
    "",
    "Wofür man an mich denken darf",
    s.final || s.goal,
    "",
    "Mein nächster Schritt",
    s.prior || directions()[s.chosen][1],
    ...(!s.prior
      ? [
          "",
          "Entwurf für ein erstes Gespräch",
          s.plan?.[s.chosen] || directions()[s.chosen][2],
        ]
      : []),
    "",
    "Persönlicher Entwurf aus einer lokalen Demo.",
  ].join("\n");
  let a = document.createElement("a"),
    u = URL.createObjectURL(
      new Blob([txt], { type: "text/plain;charset=utf-8" }),
    );
  a.href = u;
  a.download = "Mesh-Meine-Notiz.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
}
render();
