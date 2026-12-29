// Templates use only categories. Never interpolate private input into a question.
const guides = [
  [
    /(?=.*(?:raum|räumlich))(?=.*(?:fahrr|radwerk))/is,
    "Werkstattraum",
    "Kennst du einen Raum im Viertel, in dem wir Fahrräder reparieren könnten?",
  ],
  [
    /raum|räumlich|lokalität/i,
    "Einen Raum finden",
    "Wo könnte ich im Viertel einen Raum für ein erstes Treffen finden?",
  ],
  [
    /ersatzteil|fahrr|räder|radwerk/i,
    "Fahrräder und Reparatur",
    "Kennst du eine Werkstatt, die gebrauchte Fahrradteile abgibt?",
  ],
  [
    /rollstuhl|route\b|strecke|wegeplan/i,
    "Barrierefreie Wege",
    "Woran würdest du vor Ort erkennen, ob eine Route wirklich barrierefrei ist?",
  ],
  [
    /prognose|forecast|vorhersag/i,
    "Prognosen",
    "Womit würdest du eine Prognose vergleichen, bevor du dich darauf verlässt?",
  ],
  [
    /radio|sprachnachricht/i,
    "Radio und Bedienung",
    "Kannst du fünf Minuten lang ein selbst gebautes Radio ausprobieren? Ich möchte sehen, wo du ohne Anleitung hängen bleibst.",
  ],
  [
    /prototyp|\bapp\b|software|anwendung/i,
    "Eine neue Anwendung",
    "Magst du eine frühe Version einer App ausprobieren und mir zeigen, wo du ins Stocken gerätst?",
  ],
  [
    /buch|text|schreib|brief/i,
    "Einen Text prüfen",
    "Magst du eine Seite lesen und mir sagen, wo du den Faden verlierst?",
  ],
  [
    /job|beruf|arbeitssuche|bewerb/i,
    "Berufliche Veränderung",
    "Welche Aufgabe würdest du mir zutrauen, an die ich selbst noch nicht gedacht habe?",
  ],
  [
    /schule|kurs|unterricht/i,
    "Lernen",
    "Welchen Teil eines neuen Kurses würdest du zuerst mit einer kleinen Gruppe testen?",
  ],
  [
    /musik|band\b|song|singen/i,
    "Musik",
    "Kann ich dir etwas vorspielen? Mich interessiert, was dir danach im Ohr bleibt.",
  ],
];
const skills = [
  [
    /erklär\w*|erläuter\w*|verständlich\w*|vermittelst/i,
    "Frag mich, wenn ein kompliziertes Thema für andere verständlich werden soll.",
  ],
  [
    /zuhör\w*|zugehört|hörst .*zu/i,
    "Frag mich, wenn du in Ruhe etwas durchdenken möchtest. Ich höre zu.",
  ],
  [
    /verbindest|vernetzt|zusammengebracht|vorgestellt/i,
    "Frag mich, wenn du Menschen mit unterschiedlichen Erfahrungen zusammenbringen möchtest.",
  ],
  [
    /testest|getestet|ausprobiert|testkonzept/i,
    "Frag mich, wenn du herausfinden willst, wo Menschen bei einem ersten Versuch hängen bleiben.",
  ],
  [
    /organisiert|organisierst|koordiniert|sortierst|struktur\w*/i,
    "Frag mich, wenn aus vielen losen Ideen ein umsetzbarer Ablauf werden soll.",
  ],
  [
    /reparierst|repariert/i,
    "Frag mich, wenn du etwas reparieren willst und einen zweiten Blick brauchst.",
  ],
];
function offer(text) {
  if (
    !/\b(du|dir|dein\w*)\b/i.test(text) ||
    /\b(kein\w*|nicht|nie|leider|ohne|kaum|wenig|niemand|weder)\b|\?/i.test(
      text,
    )
  )
    return "";
  return skills.find(([r]) => r.test(text))?.[1] || "";
}
function shared(notes) {
  const matches = new Map();
  for (const n of notes) {
    const words = n.note.match(/\p{L}{6,}/gu) || [];
    for (const word of words) {
      const k = word.toLowerCase();
      if (
        /^(könnt\w*|würde\w*|sollt\w*|einfach|wirklich|jemand\w*|anrufen|immer|wieder|deine\w*|meine\w*|etwas|eigentlich|letzte\w*|andere\w*|machst|gesagt|geholfen|gefragt|kannst|vielleicht|damals|mensch\w*|direkt|besonders|sofort|ziemlich|denken|finde\w*|konnte\w*)$/.test(
          k,
        )
      )
        continue;
      if (!matches.has(k)) matches.set(k, { word, items: new Set() });
      matches.get(k).items.add(n);
    }
  }
  return [...matches.values()]
    .filter((m) => m.items.size > 1)
    .sort(
      (a, b) => b.items.size - a.items.size || b.word.length - a.word.length,
    )[0];
}
function echo(t) {
  if (t.notes.length < 2) return "";
  const m = shared(t.notes);
  if (!m) return "";
  return (
    '<div class="echo"><span>' +
    ico("quote") +
    " In " +
    m.items.size +
    " Antworten steht dasselbe Wort</span><h2>„" +
    esc(m.word) +
    "“</h2><details><summary>Die Stellen nebeneinander lesen</summary>" +
    [...m.items]
      .map(
        (n) =>
          '<p class="quoted">' +
          esc(n.note).replace(
            new RegExp(m.word, "gi"),
            (w) => "<mark>" + w + "</mark>",
          ) +
          "</p>",
      )
      .join("") +
    "</details></div>"
  );
}
