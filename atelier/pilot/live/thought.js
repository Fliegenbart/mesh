// A small on-device text matcher. No model downloads, uploads or inference about the member.
const bank = __QUESTIONS__;
export const angles = {
  trust: [
    "Einen zweiten Blick bekommen",
    "daten",
    "Ich habe etwas ausprobiert und suche jemanden, der es kritisch prüft. Wer würde sich mit mir einen einfachen Gegencheck überlegen?",
  ],
  loss: [
    "Was von meiner Arbeit bleibt",
    "wege",
    "Ein Teil meiner Arbeit verändert sich gerade sehr. Wer kennt das und würde mir erzählen, was für ihn geblieben ist?",
  ],
  fear: [
    "Etwas Unfertiges zeigen",
    "offen",
    "Ich würde jemandem gern einen unfertigen Gedanken zeigen. Wer hört erst einmal nur zu?",
  ],
  audience: [
    "Die ersten Menschen erreichen",
    "bauen",
    "Ich möchte verstehen, wem meine Idee wirklich hilft. Wer hätte Lust, sie einmal ohne Erklärung auszuprobieren?",
  ],
  money: [
    "Eine bezahlte Arbeit finden",
    "wege",
    "Ich möchte aus einer Idee einen ersten kleinen Auftrag machen. Wer hat das schon einmal gemacht und erzählt mir vom Anfang?",
  ],
  stuck: [
    "Wieder ins Tun kommen",
    "offen",
    "Ich stecke fest und wünsche mir eine gute Frage. Wer hat zehn Minuten, um mit mir zu sortieren?",
  ],
  company: [
    "Etwas gemeinsam anfangen",
    "menschen",
    "Ich würde gern mit anderen etwas auf die Beine stellen. Wer kommt für eine halbe Stunde mit an den Tisch?",
  ],
  creative: [
    "An einer Idee arbeiten",
    "kultur",
    "Ich brauche einen frischen Blick auf einen Entwurf. Wer sagt mir, welcher Moment hängen bleibt?",
  ],
  direction: [
    "Beruflich neu anfangen",
    "wege",
    "Ich würde gern eine andere Art zu arbeiten kennenlernen. Wem darf ich einmal über die Schulter schauen?",
  ],
  decision: [
    "Eine Entscheidung treffen",
    "offen",
    "Ich schwanke zwischen zwei Wegen. Wer würde mit mir überlegen, was ich vor der Entscheidung ausprobieren kann?",
  ],
  build: [
    "Etwas bauen und ausprobieren",
    "bauen",
    "Ich habe eine erste Idee und brauche jemanden, der sie mit mir auf einen kleinen Versuch herunterbricht. Wer mag?",
  ],
  other: [
    "Einen Gedanken sortieren",
    "offen",
    "Mich beschäftigt etwas, das ich noch schwer in Worte fassen kann. Wer würde mir beim Sortieren helfen?",
  ],
};
export function prompt(kind, n) {
  return bank[kind][0][n];
}
const common = new Set(
  "ich mir das dem deine der den die eine einen für bei was von du ist ein und mit uns wie oder kann noch als nicht hier wir möchte schon wer aber haben dass mal sind auf meine habe auch sein sich mich jetzt meinem meinen".split(
    " ",
  ),
);
function grams(input) {
  const set = new Set();
  for (const w of input.toLocaleLowerCase("de").match(/[a-zäöüß]{2,}/g) || []) {
    if (common.has(w)) continue;
    set.add(w);
    if (w.length < 5) continue;
    for (let i = 0; i + 4 <= w.length; i++) set.add("#" + w.slice(i, i + 4));
  }
  return [...set];
}
const samples = Object.keys(angles).map((k) => [
  k,
  grams([...bank[k][1], angles[k][0]].join(" ")),
]);
const counts = new Map();
for (const [, terms] of samples)
  for (const t of terms) counts.set(t, (counts.get(t) || 0) + 1);
function vector(terms) {
  const weights = terms.map((t) => [
    t,
    Math.log((1 + samples.length) / (1 + (counts.get(t) || 0))) *
      (t.startsWith("#") ? 0.68 : 1),
  ]);
  const length = Math.hypot(...weights.map(([, w]) => w)) || 1;
  return new Map(weights.map(([t, w]) => [t, w / length]));
}
const corpus = samples.map(([k, t]) => [k, vector(t)]);
export function closest(text) {
  const q = vector(grams(text));
  let pick = "other",
    best = 0.048;
  for (const [k, v] of corpus) {
    let score = 0;
    for (const [term, w] of q) score += (v.get(term) || 0) * w;
    if (score > best) {
      best = score;
      pick = k;
    }
  }
  return pick;
}

// Interpretations are optional writing prompts, never published or used for ranking.
export const reflection = {
  trust:
    "Ich frage lieber nach einem Gegenbeispiel, bevor ich einem guten Ergebnis traue.",
  loss: "Ich möchte herausfinden, was an meiner Arbeit für andere unersetzlich war.",
  fear: "Ich brauche einen vertrauten Menschen, bevor ich etwas Unfertiges zeigen kann.",
  audience:
    "Ich möchte erst beobachten, wie jemand heute zurechtkommt, bevor ich eine Lösung anbiete.",
  money:
    "Ich möchte meinen Beitrag an einer echten Entscheidung messen, für die mich jemand bezahlt.",
  stuck: "Ein ganz konkreter Moment hilft mir oft mehr als ein großer Plan.",
  company:
    "Mir fällt auf, welche Menschen zusammen an einem Tisch etwas anfangen könnten.",
  creative: "Ich merke oft an einer einzigen Reaktion, ob eine Idee trägt.",
  direction:
    "Ich bin neugierig, welche Fähigkeiten andere an mir sehen, die nie zu meiner Stelle gehört haben.",
  decision:
    "Ich probiere eine Entscheidung gern im Kleinen aus, bevor ich mich festlege.",
  build:
    "Ich bringe eine Idee gern so weit, dass jemand sie anfassen und ausprobieren kann.",
  other: "Es hilft mir, erst einmal laut zu denken, bevor ich mich festlege.",
};
