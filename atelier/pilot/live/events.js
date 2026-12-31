import { name, first, short, topics } from "./base";
export const threadId = (s, m) =>
  m.room
    ? "gruppe/" + m.room
    : "gespraeche/" + (m.sender === s.uid ? m.receiver : m.sender);
export function events(s, seen) {
  let out = [];
  const push = (key, ts, id, title, sub, route, modal, obj) =>
    out.push({
      key,
      ts,
      id,
      title,
      sub,
      route,
      modal,
      obj,
      unread: !seen[key],
    });
  for (const g of s.work?.grants || []) {
    const task = s.work.tasks.find((t) => t.id === g.task);
    if (task && g.reply && g.updated)
      push(
        "work-" + g.id + "-" + g.revision,
        g.updated,
        0,
        task.org +
          (g.alias ? " hat dir geschrieben." : " möchte mit dir sprechen."),
        short(task.title, 60),
        "kontakt/" + g.id,
      );
  }
  for (const r of s.replies) {
    const post = s.posts.find((p) => p.id === r.post);
    if (!post) continue;
    if (post.person === s.uid)
      push(
        "reply" + r.id,
        r.ts,
        r.person,
        first(s, r.person) + " hat dir geantwortet.",
        short(post.body, 52),
        "frage/" + post.id,
      );
    if (r.person === s.uid && r.helpful)
      push(
        "helpful" + r.id,
        r.ts,
        post.person,
        first(s, post.person) + " fand deine Antwort hilfreich.",
        short(post.body, 52),
        "frage/" + post.id,
      );
  }
  for (const p of s.posts) {
    if (p.watching && p.result && p.seen < p.updated)
      push(
        "result" + p.id + "-" + p.updated,
        p.updated,
        p.person,
        "Was daraus wurde",
        short(p.body, 60),
        "frage/" + p.id,
      );
    for (const a of p.support || [])
      push(
        "relate" + p.id + "-" + a.person + "-" + a.ts,
        a.ts,
        a.person,
        first(s, a.person) + " kennt das auch.",
        short(p.body, 52),
        "frage/" + p.id,
      );
  }
  for (const p of s.pairs) {
    if (p.status === "ask")
      push(
        "ask" + p.id,
        p.ts,
        p.via,
        first(s, p.via) + " hat an dich gedacht.",
        topics[p.topic],
        null,
        "pair",
        p.id,
      );
    if (p.status === "open")
      push(
        "open" + p.id,
        p.met || p.ts,
        p.middle ? p.author : p.peer,
        p.middle ? "Die beiden haben zugesagt." : "Ihr habt beide zugesagt.",
        p.middle
          ? first(s, p.author) + " und " + first(s, p.candidate)
          : name(s, p.peer),
        null,
        "pair",
        p.id,
      );
  }
  for (const r of s.mirrors) {
    if (!r.updated && r.witness === s.uid)
      push(
        "mirror" + r.id,
        r.ts,
        r.asker,
        first(s, r.asker) + " bittet dich um ein Fremdbild.",
        "Eine persönliche Frage",
        null,
        "mirror",
        r.id,
      );
    if (r.updated && r.asker === s.uid)
      push(
        "opinion" + r.id,
        r.updated,
        r.witness,
        r.closed
          ? "Die Bitte ist abgeschlossen."
          : first(s, r.witness) + " hat dein Fremdbild ergänzt.",
        r.closed ? "Du kannst eine andere Person fragen." : "Nur für dich",
        null,
        "mirror",
        r.id,
      );
  }
  const per = new Map();
  for (const m of s.messages)
    if (m.sender !== s.uid) per.set(threadId(s, m), m);
  for (const [route, m] of per)
    push(
      "dm" + m.id,
      m.ts,
      m.sender,
      first(s, m.sender) +
        " hat " +
        (m.room ? "euch" : "dir") +
        " geschrieben.",
      m.room ? "Euer Gespräch zu dritt" : "Unter vier Augen",
      route,
    );
  return out.sort((a, b) => Number(b.unread) - Number(a.unread) || b.ts - a.ts);
}
export const introName = (s, p) =>
  p.status === "closed"
    ? "Vorstellung beendet"
    : p.middle
      ? first(s, p.author) + " und " + first(s, p.candidate)
      : p.status === "open"
        ? name(s, p.peer)
        : first(s, p.via) + " möchte dich vorstellen";
export const introHint = (p) =>
  ({
    ask: "Möchtest du die Person kennenlernen?",
    waiting: "Noch offen",
    closed: "Kein Kontakt über diesen Vorschlag",
    open: "Beide haben zugesagt",
  })[p.status];
export function journeys(s) {
  const paths = [];
  for (const p of s.pairs.filter((p) => p.status === "open")) {
    const letters = s.messages.filter((m) => m.room === p.id);
    const title = p.middle
      ? first(s, p.author) + " und " + first(s, p.candidate)
      : "Über " + first(s, p.via) + " zu " + first(s, p.peer);
    const story = letters.length
      ? "Ihr habt aus einer Vorstellung ein Gespräch zu dritt gemacht."
      : p.middle
        ? "Du hast die beiden einander vorgestellt. Sie können sich jetzt direkt schreiben."
        : "Ihr habt beide Ja gesagt. Was ihr miteinander besprecht, entscheidet ihr.";
    paths.push({
      ids: [p.author, p.via, p.candidate],
      title,
      story,
      ts: letters.at(-1)?.ts || p.met || p.ts,
      action: "Zur Vorstellung",
      modal: "pair",
      obj: p.id,
    });
  }
  for (const m of s.mirrors.filter((x) => x.answer)) {
    const mine = m.asker === s.uid;
    paths.push({
      ids: [m.asker, m.witness],
      title: mine
        ? first(s, m.witness) + " sieht etwas in dir"
        : "Deine Rückmeldung an " + first(s, m.asker),
      story:
        "Eine ehrliche Antwort auf eine persönliche Frage. Sie bleibt zwischen euch.",
      ts: m.updated,
      modal: "mirror",
      obj: m.id,
      action: "Rückmeldung lesen",
    });
  }
  for (const p of s.posts) {
    if (p.person === s.uid)
      for (const r of s.replies.filter((r) => r.post === p.id))
        paths.push({
          ids: [s.uid, r.person],
          ts: r.ts,
          title: first(s, r.person) + " hat mitgedacht",
          story: short(p.body, 125),
          route: "frage/" + p.id,
          action: "Zur Antwort",
        });
    else if (s.replies.some((r) => r.post === p.id && r.person === s.uid))
      paths.push({
        ids: [p.person, s.uid],
        title: p.result
          ? "Was daraus wurde"
          : "Du hast " + first(s, p.person) + " geantwortet",
        ts: p.updated || s.replies.find((r) => r.post === p.id)?.ts,
        story: short(p.result || p.body, 125),
        route: "frage/" + p.id,
        action: "Zur Geschichte",
      });
  }
  const seen = new Set();
  return paths
    .sort((a, b) => b.ts - a.ts)
    .filter((x) => {
      const key = [...x.ids].sort().join("/") + x.title;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}
