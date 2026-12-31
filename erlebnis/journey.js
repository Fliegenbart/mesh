import { first } from "./data";

// The rehearsal is a consequence of two people agreeing, then inviting David.
export const isRehearsal = (p) =>
  [p.a, p.b].sort().join("/") === "hanna/michael";
export const rehearsal = [
  {
    question: "An welcher Stelle waren Sie kurz woanders?",
    reply:
      "Als der Vater das Foto in der Küche gesehen hat. Da habe ich mich gefragt, ob bei uns eigentlich noch eins hängt.",
    change:
      "Wir wollten genau diese Pause rausschneiden. Die bleibt jetzt drin.",
    source:
      "Wir haben uns seit drei Wochen über den Schnitt gestritten. Du hast eine Frau gefragt, wann sie abgeschweift ist. Jetzt wissen wir, warum wir die Pause brauchen.",
    title: "Du merkst, wann sich Zuhören lohnt.",
    draft:
      "Ich beobachte mit Kreativteams, wann ihr Publikum gedanklich abbiegt. Daraus entwickeln wir den nächsten Entwurf.",
  },
  {
    question: "Welchen Satz erzählen Sie heute Abend weiter?",
    reply:
      "Keinen. Ich erzähle, dass der Mann seiner Tochter die Birne schält. Mein Vater hat das auch gemacht, in einer einzigen langen Spirale.",
    change:
      "In allen zwölf Fassungen hatten wir an der Überschrift gefeilt. Morgen drehen wir die Hände noch einmal.",
    source:
      "Du wolltest einen Satz hören und hast eine Birne gekriegt. Und dann hast du keine zweite Frage mehr gestellt. Das hätte ich gern gekonnt.",
    title: "Du lässt dich von einer Antwort überraschen.",
    draft:
      "Ich erprobe mit Teams, welche Bilder und Worte bei ihrem Publikum bleiben und was wir noch einmal anders machen sollten.",
  },
  {
    question: "Wem glauben Sie da oben kein Wort?",
    reply:
      "Dem Sohn. So redet doch keiner mit seinem Vater. Ich rufe bei meinem an und frage nur, ob er das Spiel gesehen hat.",
    change:
      "Der Schauspieler hat seinen Text zugeklappt und es genau so versucht. Plötzlich war der Vater da.",
    source:
      "Du hast uns gefragt, wo die Szene unglaubwürdig wird. Das konnte die Frau in der letzten Reihe in zehn Sekunden beantworten. Wir wären allein nie draufgekommen.",
    title: "Du holst die richtige Stimme in die Probe.",
    draft:
      "Ich bringe Entwürfe früh vor ein Publikum und übersetze seine Einwände mit dem Team in spielbare Alternativen.",
  },
];
export const openToProjects = (s) =>
  !["Gerade keine Anfragen", "Einfach mitdenken"].includes(s.availability);
export const showHamburg = (s) =>
  Boolean(s.offer || (!s.hidden.includes("work") && openToProjects(s)));

export function deliverRehearsal(d, p) {
  const part = rehearsal[p.question];
  if (!isRehearsal(p) || p.closed || !p.join || !p.news || !part || p.performed)
    return;
  p.performed = true;
  p.invited = openToProjects(d);
  const id = "stage-" + p.id;
  d.notes[id] = {
    person: "michael",
    external: true,
    ask: "Nach der Probe in Wien · „" + part.question + "“",
    source: part.source,
    title: part.title,
    draft: part.draft,
    detail:
      "Michael hat dir nach der Probe geschrieben. Welche Rolle möchtest du beim nächsten Mal spielen?",
  };
  d.evidence = [id, ...d.evidence.filter((x) => x !== id)];
}
export function showProject(s, p) {
  return p.invited && !p.declined && !p.interested && openToProjects(s);
}

// A path is visible on David's own map only after the people concerned have acted.
export function paths(s) {
  const result = [];
  for (const p of s.pairs) {
    if (!p.aYes || !p.bYes || p.closed) continue;
    const names = first(p.a) + " und " + first(p.b);
    result.push({
      key: p.id,
      ids: [p.a, "david", p.b],
      short: names,
      title: p.performed
        ? "Von deiner Idee auf die Bühne"
        : p.join
          ? "Jetzt seid ihr zu dritt"
          : names,
      body: p.performed
        ? p.interested
          ? "Nach der Probe in Wien möchtest du mit Michael über einen gemeinsamen Arbeitstag sprechen."
          : showProject(s, p)
            ? "Du hast zwei Menschen zusammengebracht. Nach deiner Frage in Wien möchte Michael dich für einen Tag dazuholen."
            : "Erst hast du die beiden einander vorgestellt. Dann hat deine Frage die Probe verändert."
        : p.join
          ? "Du hast " +
            names +
            " vorgestellt. Beim nächsten Treffen möchten die beiden dich dabeihaben."
          : p.news && !p.passed
            ? "Deine Vorstellung hat etwas in Gang gesetzt. Jetzt laden die beiden dich ein."
            : "Du hast die beiden einander vorgestellt. Beide haben zugesagt. Wie es weitergeht, entscheiden sie selbst.",
      action: p.performed
        ? "Nach der Probe"
        : p.join
          ? "Zum Treffen"
          : p.news && !p.passed
            ? "Zur Einladung"
            : "Zur Vorstellung",
      open: p.news && !p.passed ? "together" : "pair",
      id: p.id,
    });
  }
  if (s.incoming === "met")
    result.push({
      key: "jan",
      ids: ["david", "katja", "jan"],
      short: "Über Katja zu Jan",
      title: "Zwei Kurven und ein Kontakt",
      body: "Als Katja von deiner Frage hörte, dachte sie an Jan in Utrecht. Jetzt könnt ihr eure Ideen zusammen prüfen.",
      action: "Mit Jan sprechen",
      go: "gespraeche",
      id: "jan",
    });
  if (s.offer)
    result.push({
      key: "work",
      ids: ["lea", "david", "juri"],
      short: "Von Lea zu Juri",
      title: "Von der Schule nach Hamburg",
      body:
        "Wie du Lea mit einer Frage weitergeholfen hast, war ein Grund für ihre Empfehlung. " +
        (s.offer.answer
          ? "Juri möchte dich kennenlernen."
          : "Jetzt hast du seinem Team ein Gespräch angeboten."),
      action: s.offer.answer ? "Antwort von Juri" : "Deine Anfrage",
      open: "work",
    });
  for (const r of s.requests.filter((x) => x.answered))
    result.push({
      key: "note" + r.id,
      ids: [r.who, "david"],
      short: "Dein Fremdbild",
      title: first(r.who) + " sieht dich von außen",
      body: "Du hast nach einem ehrlichen Eindruck gefragt. Die Antwort gehört dir. Du entscheidest, was du daraus machst.",
      action: "Rückmeldung lesen",
      open: "feedback",
      id: r.id,
    });
  for (const p of s.posts.filter((x) => x.feedback && x.audience !== "private"))
    result.push({
      key: "post" + p.id,
      ids: ["david", p.feedback.by],
      short: "Deine Frage",
      title: "Jemand hat mitgedacht",
      body:
        first(p.feedback.by) +
        " hat auf deine Frage geantwortet. Ihr könnt unter vier Augen weiterreden.",
      action: "Zum Beitrag",
      go: "post",
      id: p.id,
    });
  return result;
}
