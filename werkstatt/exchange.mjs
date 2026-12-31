// This is an in-memory simulation of one permission for one role.
// The employer view receives a copy with explicitly allowed fields, never app state.
import { publicRound, stepRound, exercises } from "./change.mjs";
export const day = 86400 * 1000;
const clean = (value) => String(value ?? "").trim();
export const sampleMission = {
  id: "abendfahrt",
  org: "Stadtlinie",
  person: "Nora",
  role: "Angebotsplaner:in",
  place: "Bremen · 32–40 Std. · hybrid",
  salary: "58.000–69.000 € brutto pro Jahr bei Vollzeit",
  title: "Würdest du den letzten Bus streichen?",
  scene:
    "Linie 48 fährt abends um 22:04 Uhr am Theater ab. Meist sitzen zwei Leute drin. Für den neuen Fahrplan sollen wir eine Fahrt einsparen. Was würdest du wissen wollen, bevor du entscheidest?",
  decision:
    "Wir wollten die Fahrt streichen. Dann zeigte uns die Bühnenmeisterin ihren Dienstplan. Der Vorhang fällt um 22:10 Uhr. Die Leute, um die es geht, konnten gar nicht einsteigen.",
  follow:
    "Vier Wochen lang fahren wir um 22:25 Uhr. Dafür wird der Anschluss am Bahnhof knapp. Der Fahrdienst kann den Versuch stoppen. Die Auswertung steht noch aus.",
  goal: "In den ersten 90 Tagen entscheidest du mit Fahrdienst und Fahrgästen, ob die letzte Fahrt bleibt, später fährt oder entfällt. Ein zusätzlicher Bus ist nicht drin.",
  criteria: [
    "Erkennen, wen unsere Zahlen übersehen",
    "Einen bezahlbaren Versuch entwerfen",
    "Unterschiedliche Interessen im Fahrdienst klären",
  ],
};
export const bake = {
  experience:
    "In unserer Backstube blieb weniger Brot übrig. Nach Feierabend standen aber Menschen vor dem leeren Regal.",
  choice:
    "Ich habe die späte Backrunde wieder eingeführt und zähle jetzt auch die Leute, die kein Brot mehr bekommen.",
  ai: "Die KI hat aus den Verkäufen die Backmenge geschätzt. Wer leer ausging, fehlte in der Rechnung.",
  question:
    "Könnte ich mit den Leuten sprechen, die heute gar nicht erst zur Haltestelle kommen?",
};
export const labels = {
  experience: "Was war los?",
  choice: "Was hast du selbst entschieden?",
  ai: "Was hat die KI übernommen?",
  question: "Was möchtest du vom Team wissen?",
  idea: "Welchen Gedanken möchtest du dem Team mitgeben?",
};
export const teamLabels = {
  experience: "Die Situation",
  choice: "Meine Entscheidung",
  ai: "Der Anteil der KI",
  question: "Meine Frage an euch",
  idea: "Mein Gedanke zu eurer Frage",
};
export const fieldsFor = (kind) =>
  kind === "experience"
    ? ["experience", "choice", "ai", "question"]
    : ["idea", "question"];
export const emptyDraft = () => ({
  experience: "",
  choice: "",
  ai: "",
  question: "",
  idea: "",
  ideaQuestion: "",
});
export function selection(kind, draft) {
  if (!["experience", "idea"].includes(kind))
    throw Error("Unbekannte Freigabe");
  const fields = {};
  for (const k of fieldsFor(kind)) {
    const value = clean(draft[k]);
    if (value) fields[k] = value;
  }
  return { kind, fields };
}
export function ready(card) {
  const required =
    card.kind === "experience" ? ["experience", "choice"] : ["idea"];
  return (
    required.every((k) => clean(card.fields[k])) &&
    Object.values(card.fields).every((v) => v.length <= 500)
  );
}
export function allow(mission, value, now) {
  const card = selection(value.kind, value.fields);
  if (!ready(card)) throw Error("Unvollständige Freigabe");
  return {
    id: mission.id,
    until: now + 7 * day,
    card,
    reply: null,
    contact: null,
    messages: [],
    round: null,
  };
}
export function visible(share, mission, now) {
  if (!share || share.id !== mission.id || share.until <= now) return null;
  const { id, until } = share;
  const out = {
    id,
    until,
    card: selection(share.card.kind, share.card.fields),
    reply: null,
    contact: null,
    messages: [],
    round: null,
  };
  if (share.reply) {
    out.reply = {
      basis: share.reply.basis,
      criterion: share.reply.criterion,
      text: share.reply.text,
    };
    if (share.contact) {
      out.contact = share.contact;
      out.round = publicRound(share.round);
      out.messages = share.messages.map(({ by, text }) => ({ by, text }));
    }
  }
  return out;
}
export function advance(share, mission, action, now) {
  const s = visible(share, mission, now);
  if (!s) return null;
  if (action.type === "withdraw" || action.type === "decline") return null;
  if (action.type === "invite" && !s.reply) {
    const { basis, criterion } = action;
    const text = clean(action.text);
    if (
      !Object.hasOwn(s.card.fields, basis) ||
      basis === "question" ||
      !mission.criteria.includes(criterion) ||
      !text ||
      text.length > 500
    )
      return s;
    s.reply = { basis, criterion, text };
  } else if (action.type === "accept" && s.reply && !s.contact) {
    const a = clean(action.alias);
    if (a && a.length <= 30) s.contact = a;
  } else if (action.type === "cancelInvite" && !s.contact) {
    s.reply = null;
  } else if (
    action.type === "say" &&
    s.reply &&
    s.contact &&
    ["ich", "team"].includes(action.by)
  ) {
    const text = clean(action.text);
    if (text && text.length <= 500) s.messages.push({ by: action.by, text });
  }
  if (s.contact) s.round = stepRound(s.round, action);
  return s;
}
export function validMission(m) {
  return (
    [
      "org",
      "person",
      "role",
      "place",
      "salary",
      "title",
      "scene",
      "decision",
      "follow",
      "goal",
    ].every((k) => clean(m[k])) &&
    m.criteria?.length === 3 &&
    m.criteria.every((x) => clean(x)) &&
    new Set(m.criteria.map((x) => clean(x).toLowerCase())).size === 3
  );
}
export const isExample = (m) => m.id === sampleMission.id;
export function publicTip(m) {
  return [
    m.title,
    m.scene,
    m.org + " sucht " + m.role + " · " + m.place + " · " + m.salary,
    "Hast du eine Geschichte dazu? Bevor ich euch vorstelle, frage ich euch beide einzeln.",
  ].join("\n\n");
}
export const stageMission = {
  id: "buehne",
  org: "Bühne West",
  person: "Kim",
  role: "Art Director:in",
  place: "Köln · 30–38 Std. · hybrid",
  salary: "52.000–62.000 € brutto pro Jahr bei Vollzeit",
  title: "Alle mögen das Plakat. Nur die Menschen darauf nicht.",
  scene:
    "Wir haben für ein Stück über das Älterwerden zwölf Entwürfe mit KI gemacht. Das Publikum hat einen Favoriten. Die Spielerinnen sagen, genau dieses Bild mache sie unsichtbar. Morgen ist Drucktermin. Was würdest du jetzt tun?",
  decision:
    "Wir haben den Druck gestoppt. Eine Spielerin hat uns die Schuhe gezeigt, in denen sie seit 40 Jahren auftritt. Wir haben die getragenen Schuhe der ganzen Gruppe fotografiert. Über die Auswahl entschied die Gruppe mit.",
  follow:
    "Der Druck wurde teurer. Ob das neue Bild das Publikum erreicht, wissen wir noch nicht. Als Nächstes klären wir, wer einen Entwurf künftig stoppen darf.",
  goal: "Du betreust die nächste Premiere. Entwickle mit Ensemble und Grafik einen Weg, Entwürfe zu prüfen, bevor das Geld für den Druck gebunden ist.",
  criteria: [
    "Ein fremdes Bild vom eigenen unterscheiden",
    "Einen Entwurf im Gespräch überprüfen",
    "Eine unpopuläre Entscheidung im Zeitplan vertreten",
  ],
};
export const artWork = {
  experience:
    "Eine Kundin verwarf jeden Entwurf. Auf dem Bildschirm sah alles so aus, wie wir es besprochen hatten.",
  choice:
    "Ich habe die nächste Runde abgesagt und gefragt, was sie auf keinen Fall zeigen möchte. Wir haben zuerst über die Grenze gesprochen und dann über ein Motiv.",
  ai: "Die KI hatte die Bildvarianten geliefert. Das klärende Gespräch habe ich geführt.",
  question:
    "Wer bei euch darf den Druck stoppen, wenn sich eine dargestellte Person unwohl fühlt?",
};
export const topics = [
  ["kreis", "Heute nur Fragen aus dem Kreis"],
  [sampleMission.id, "Wen die Zahlen übersehen"],
  [stageMission.id, "Wofür es mich trotz KI braucht"],
];
export const missionFor = (id) =>
  [sampleMission, stageMission].find((x) => x.id === id);
export const sampleTopic = (key) =>
  ({ backstube: "abendfahrt", bild: "buehne", eis: "abendfahrt" })[key] ||
  "kreis";
export const isStage = (m) => m.id === stageMission.id;

// These two entry links start a fresh fictional scene. Never manufacture consent
// from the contents of an open tab, a member account or a URL payload.
export const sampleReply =
  "Ja, du könntest direkt mit dem Theaterteam sprechen. Ich bringe unseren Schichtplan mit. Mich interessiert, wie du entscheiden würdest, ob die spätere Fahrt den verpassten Anschluss wert ist. Hast du 20 Minuten für ein Gespräch?";
export function scene(hash, now) {
  if (!["#stadtlinie", "#spielplan"].includes(hash)) return null;
  const m = sampleMission;
  const share = allow(m, selection("experience", bake), now);
  if (hash === "#stadtlinie") return share;
  return [
    {
      type: "invite",
      criterion: m.criteria[0],
      basis: "choice",
      text: sampleReply,
    },
    { type: "accept", alias: "Elisa" },
    {
      type: "offer",
      change: exercises.abendfahrt.change,
      team: exercises.abendfahrt.team,
    },
  ].reduce((s, a) => advance(s, m, a, now), share);
}
