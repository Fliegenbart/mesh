// A voluntary discussion after both people say yes. The team commits first.
// Only explicitly submitted text crosses the simulated role boundary.
const short = (x) =>
  typeof x === "string" && x.trim().length <= 500 ? x.trim() : "";

export function publicRound(raw) {
  const change = short(raw?.change),
    team = short(raw?.team);
  if (!change || !team) return null;
  const answer = short(raw.answer);
  const seen = short(raw.mirror?.seen),
    open = short(raw.mirror?.open);
  return {
    change,
    team,
    answer,
    mirror: answer && seen && open ? { seen, open } : null,
  };
}
export function stepRound(raw, action) {
  const r = publicRound(raw);
  if (!r && action.type === "offer")
    return publicRound({ change: action.change, team: action.team });
  if (r && !r.answer && action.type === "respond")
    return publicRound({ ...r, answer: action.answer });
  if (r?.answer && !r.mirror && action.type === "reflect")
    return publicRound({
      ...r,
      mirror: { seen: action.seen, open: action.open },
    });
  return r;
}
export function roundFor(r, company, reading) {
  const view = publicRound(r);
  if (view && !company && !reading && !view.answer) view.team = "";
  return view;
}
export function takeaway(share, mission) {
  const r = publicRound(share?.round);
  if (!share?.contact || !r?.mirror || share.id !== mission.id) return null;
  return {
    id: share.id + "-" + share.until,
    org: mission.org,
    role: mission.role,
    seen: r.mirror.seen,
    open: r.mirror.open,
  };
}

export const exercises = {
  abendfahrt: {
    change:
      "Der Bahnhof ruft an. Drei Menschen aus der Spätschicht verpassen ihren letzten Zug, wenn der Bus später fährt. Ein zweiter Bus ist zu teuer. Was jetzt?",
    team: "Wir würden den Bus weiter um 22:04 Uhr fahren lassen. Wer sonst nicht mehr nach Hause kommt, hat für uns Vorrang.",
    answer:
      "Ich würde das Theater fragen, ob die Vorstellung freitags früher anfangen kann. Warum ändern wir wie selbstverständlich den Fahrplan und nicht den Spielplan?",
    seen: "Wir hatten nur den Fahrplan vor uns. Du hast den Spielplan danebengelegt.",
    open: "Wie würdest du herausfinden, wer bei einem früheren Beginn nicht mehr ins Theater käme?",
  },
  buehne: {
    change:
      "Kurz vor dem Druck zieht eine Spielerin ihre Zusage zurück. An den Schuhen erkenne sie jeder im Ort. Die anderen wollen unbedingt drucken. Was tust du?",
    team: "Wir würden die Schuhe dieser Spielerin weglassen und die Gruppe um eine neue Entscheidung bitten. Die Kosten für das zweite Foto tragen wir.",
    answer:
      "Ich würde ihr die Kamera geben und sie fragen, wie sie im Bild vorkommen möchte. Vielleicht fotografiert sie den Platz, an dem ihre Schuhe standen.",
    seen: "Wir wollten das Bild ohne sie machen. Du hast sie gefragt, ob sie selbst diejenige sein möchte, die das Bild macht.",
    open: "Wie würdest du ihr die Zeit zum Überlegen verschaffen, wenn die Druckerei schon wartet?",
  },
};
