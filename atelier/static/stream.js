"use strict";
// An owner has a separate local reading history. No private text is sent to the story selector.
const streamKey = () => "today-v1-" + owner;
const dayNumber = () => {
  const d = new Date();
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
};
let displayedIds = [],
  renderedOn,
  filterMode = "all",
  previewDay = false,
  visibleStories = 4;
function historyState() {
  const empty = { themes: [], events: {}, saved: [], start: dayNumber() };
  try {
    return {
      ...empty,
      ...JSON.parse(recall(localStorage, streamKey()) || "{}"),
    };
  } catch {
    return empty;
  }
}
function record(fn) {
  const h = historyState();
  fn(h);
  h.opened = true;
  persist(localStorage, streamKey(), JSON.stringify(h));
  return h;
}
function hasStream() {
  return !!historyState().opened;
}
function todayIndex(h) {
  return Math.max(0, dayNumber() - h.start);
}
function day(h) {
  return todayIndex(h) + (previewDay ? 1 : 0);
}
function onPage() {
  return !!$("#stream-page");
}
function suggestTags(q, kind) {
  if (kind === "portrait") return ["wege", "menschen"];
  if (kind === "intro") return ["menschen"];
  const matches = Object.keys(interests).filter((k) => interests[k][1].test(q));
  return matches
    .sort(
      (a, b) =>
        Number(["daten", "kultur", "handwerk"].includes(b)) -
        Number(["daten", "kultur", "handwerk"].includes(a)),
    )
    .slice(0, 3);
}
function seedFromQuestion(t) {
  const tags = suggestTags(t.question, t.kind);
  record((h) => {
    if (tags.length) {
      h.themes = [...new Set([...tags, ...h.themes])].slice(0, 4);
      h.source = "question";
    }
  });
}
const sb = (text, key, style = "plain", icon = "", suffix = "") =>
  button(text, "s-" + key, style, icon, suffix);
const titleTags = (tags) => tags.map((k) => interests[k][0]).join(" · ");
function streamEntry(raw, k) {
  const tags = suggestTags(raw, k);
  return (
    '<div class="stream-entry"><h2>Wer denkt gerade über etwas Ähnliches nach?</h2><p>' +
    (tags.length
      ? "Dein Stream beginnt mit <strong>" + titleTags(tags) + "</strong>."
      : "Schau, woran andere Menschen gerade arbeiten.") +
    " Deine Frage wird dabei nicht geteilt.</p>" +
    sb("Meinen Stream ansehen", "seed", "primary", "layers", "arrow-right") +
    "</div>"
  );
}
function streamDoor(t) {
  if (t.archived) return "";
  const mine = state.threads.find((i) => i.id === t.id);
  return (
    '<div class="door">' +
    sb("Dein Stream", "now", "line", "layers", "arrow-right") +
    (t.active
      ? sb(
          mine?.alias ? "Im Kreis sichtbar" : "Im Kreis teilen",
          mine?.alias ? "unshare" : "share",
          "plain",
          mine?.alias ? "eye" : "users",
        )
      : "") +
    "</div>"
  );
}
function eventFor(id, fn) {
  return record((h) => {
    const e = h.events[id] || {};
    fn(e, h);
    h.events[id] = e;
  });
}
function followed(e) {
  return !!(e?.watch || e?.second || e?.reply || e?.intro != null);
}
function updates(h) {
  return Object.entries(h.events)
    .filter(([id, e]) => storyById[id] && followed(e) && e.since < day(h))
    .sort((a, b) => b[1].when - a[1].when)
    .map(([id]) => storyById[id]);
}
const sun =
  '<svg class="morning" aria-hidden="true" viewBox="0 0 54 42"><g stroke="#c34e21" stroke-width="2.3" stroke-linecap="round" fill="none"><path fill="#ffc354" stroke="none" d="M10 32a17 17 0 0 1 34 0"/><path d="M3 32h48M13 38h28M27 3v6M12 7l4 5M42 7l-4 5M3 18l5 3M51 18l-5 3"/></g></svg>';
function storyImage(st) {
  return st.art === undefined
    ? ""
    : '<div class="panorama art-' +
        st.art +
        '" role="img" aria-label="' +
        [
          "Ein orangefarbenes Radio mit einem Knopf vor der Hamburger Skyline",
          "Ein Mann stimmt eine Orgel",
          "Eine Frau arbeitet an einem Fahrrad",
          "Eine Frau prüft eine Kurve auf Papier",
        ][st.art] +
        '"></div>';
}
function person(i, meta = "") {
  return (
    '<div class="author">' +
    face(i) +
    "<div><strong>" +
    people[i][0] +
    "</strong><span>" +
    people[i][1] +
    " · " +
    people[i][2] +
    (meta ? " · " + meta : "") +
    "</span></div></div>"
  );
}
function rank(h) {
  const weights = {};
  h.themes.forEach((k, i) => (weights[k] = [10, 5, 3, 2][i]));
  for (const [id, e] of Object.entries(h.events))
    if (storyById[id] && followed(e))
      for (const tag of storyById[id].tags)
        weights[tag] = (weights[tag] || 0) + 1.2;
  const pool = stories;
  const score = (s) =>
    s.tags.reduce(
      (sum, k, i) => sum + (weights[k] || 0) * (i === 0 ? 1.5 : 0.6),
      0,
    );
  const d = day(h),
    ordered = [...pool].sort(
      (a, b) =>
        score(b) - score(a) ||
        ((stories.indexOf(a) - (d % stories.length) + stories.length) %
          stories.length) -
          ((stories.indexOf(b) - (d % stories.length) + stories.length) %
            stories.length),
    );
  // Offer one unfamiliar perspective early, without discarding the user's choices.
  if (ordered.length > 2) {
    const outside = ordered.find(
      (s, i) =>
        i > 0 &&
        s.tags[0] !== ordered[0].tags[0] &&
        !h.themes.includes(s.tags[0]) &&
        s.id !== "wechsel",
    );
    if (outside) {
      ordered.splice(ordered.indexOf(outside), 1);
      ordered.splice(1, 0, outside);
    }
  }
  return ordered;
}
function reason(s, h) {
  const matched = h.themes.find((k) => s.tags.includes(k));
  const related = stories.find(
    (r) =>
      s.id !== r.id &&
      followed(h.events[r.id]) &&
      r.tags.some((t) => s.tags.includes(t)),
  );
  return matched
    ? "Passt zu „" + interests[matched][0] + "“"
    : related
      ? "Anknüpfend an " + people[related.who][0]
      : "Ein Blick über den Tellerrand";
}
function story(s, h, continuation = false) {
  const e = h.events[s.id] || {},
    name = people[s.who][0],
    saved = !!e.watch,
    hasIntro = e.intro !== undefined && e.intro !== null,
    hasUpdate = updates(h).includes(s),
    due = hasIntro && day(h) > e.introDay;
  const bridge = due
    ? e.intro === s.bridge[0]
      ? name +
        " und " +
        people[e.intro][0] +
        " haben beide Ja gesagt. " +
        s.result
      : "Die Vorstellung kam nicht zustande. Die Einzelentscheidungen bleiben privat."
    : "";
  const label = continuation
    ? due
      ? "Deine Vorstellung"
      : e.reply
        ? "Du hast mitgedacht"
        : "Was daraus wurde"
    : reason(s, h);
  return (
    '<article class="story" id="story-' +
    s.id +
    '"><div class="byline">' +
    person(s.who, "Beispiel") +
    (continuation
      ? '<span class="return-label">' + ico("sprout") + label + "</span>"
      : sb(label, "why:" + s.id, "reason", "", "circle-help")) +
    "</div><h2>" +
    esc(continuation ? s.next : s.title) +
    "</h2>" +
    (continuation && e.reply
      ? '<details class="own yesterday"><summary>Dein erster Gedanke · „' +
        esc(short(e.reply)) +
        "“</summary>" +
        (short(e.reply) !== e.reply
          ? '<p class="quoted">' + esc(e.reply) + "</p>"
          : "") +
        sb("Bearbeiten", "edit:" + s.id) +
        sb("Entfernen", "forget:" + s.id, "plain danger") +
        "</details>"
      : "") +
    (continuation
      ? "<p>" +
        esc(s.news) +
        "</p>" +
        (bridge ? '<p class="insight">' + esc(bridge) + "</p>" : "") +
        "<details><summary>Der Anfang der Geschichte</summary><p>" +
        esc(s.body) +
        "</p>" +
        storyImage(s) +
        "</details>"
      : "<p>" + esc(s.body) + "</p>" + storyImage(s)) +
    '<p class="ask">' +
    (continuation ? s.again : s.ask) +
    "</p>" +
    (!continuation && e.reply
      ? '<details class="own"><summary>Dein erster Gedanke</summary><p class="quoted">' +
        esc(e.reply) +
        "</p>" +
        sb("Bearbeiten", "edit:" + s.id) +
        sb("Entfernen", "forget:" + s.id, "plain danger") +
        "</details>"
      : "") +
    (continuation && e.second
      ? '<details class="own"><summary>Deine Antwort auf die neue Frage</summary><p class="quoted">' +
        esc(e.second) +
        "</p>" +
        sb("Entfernen", "removeSecond:" + s.id, "plain danger") +
        "</details>"
      : "") +
    (hasIntro && !due
      ? '<p class="pending">' +
        ico("clock-3") +
        " Vorstellung mit " +
        people[e.intro][0] +
        " angefragt · Antworten in der Morgenvorschau</p>"
      : "") +
    '<div class="react">' +
    sb(
      (continuation ? e.second : e.reply) ? "Dein Gedanke" : "Mitdenken",
      "reply:" + s.id,
      "plain",
      "message-circle",
    ) +
    sb(
      hasIntro ? "Vorstellung" : "Ich kenne jemanden",
      "intro:" + s.id,
      "plain",
      "users",
    ) +
    sb(
      saved ? "Folge ich" : "Weiterverfolgen",
      "watch:" + s.id,
      "plain watch " + (saved ? "chosen" : ""),
      saved ? "bookmark-check" : "bookmark",
    ) +
    "</div>" +
    (followed(e) && !hasUpdate && !previewDay
      ? '<div class="follow-up">' +
        sb(
          "Was passiert morgen?",
          "tomorrow",
          "plain",
          "sprout",
          "arrow-right",
        ) +
        "</div>"
      : "") +
    "</article>"
  );
}
function storyControls(h) {
  const count = Object.values(h.events).filter(followed).length;
  return (
    '<div class="switches">' +
    [
      ["all", "Für dich"],
      ["follow", "Folge ich" + (count ? " · " + count : "")],
      ["news", "Was daraus wurde"],
    ]
      .map(
        ([m, t]) =>
          '<button data-act="s-filter:' +
          m +
          '" aria-pressed="' +
          (filterMode === m) +
          '">' +
          t +
          "</button>",
      )
      .join("") +
    "</div>"
  );
}
function communityCard(t) {
  const url = state.guest + "#f/" + t.id;
  return (
    '<article class="story local"><div class="byline"><span class="tag">' +
    ico("users") +
    " " +
    esc(t.alias) +
    " · Lokaler Kreis</span><small>" +
    date(t.shared) +
    "</small></div><h2>" +
    esc(t.question) +
    '</h2><p>Deine Rückmeldung geht direkt an die fragende Person.</p><a class="btn line" rel="noopener noreferrer" target="_blank" href="' +
    esc(url) +
    '">Mitdenken oder jemanden vorstellen ' +
    ico("arrow-up-right") +
    "</a></article>"
  );
}
function ownThread(h) {
  const ts = state.threads.filter((t) => !t.archived);
  if (!ts.length) return "";
  let item = ts.find((t) => t.count > seenCount(t.id)) || ts[0];
  return (
    '<section class="mine"><div class="small-head">' +
    ico(item.alias ? "users" : "lock") +
    (item.alias ? "Im Kreis" : "Deine Frage") +
    "</div><p>" +
    esc(short(item.question)) +
    "</p>" +
    button(
      item.count
        ? item.count +
            (item.count === 1 ? " Antwort" : " Antworten") +
            " ansehen"
        : "Einladung öffnen",
      "detail:" + item.id,
      "plain",
      "",
      "arrow-right",
    ) +
    "</section>"
  );
}
function side(h) {
  const options = rank(h).filter(
    (s) => !h.themes.includes(s.tags[0]) && !followed(h.events[s.id]),
  );
  const hidden = options.filter((s) => !displayedIds.includes(s.id));
  const pool = hidden.length ? hidden : options;
  const choice = pool[day(h) % pool.length];
  return (
    '<aside class="right">' +
    ownThread(h) +
    '<section class="topics"><div class="bar"><h2>Deine Themen</h2>' +
    sb("Ändern", "tune", "plain", "settings-2") +
    "</div>" +
    (h.themes.length
      ? '<p class="topic-list">' +
        h.themes.map((t) => "<span>" + interests[t][0] + "</span>").join("") +
        "</p>"
      : "<p>Was beschäftigt dich gerade?</p>") +
    '<p class="quiet">' +
    (h.source === "question"
      ? "Aus deiner Frage abgeleitet. Für die Auswahl zählen nur die Themen."
      : h.source === "manual"
        ? "Von dir gewählt. Du kannst jederzeit andere Themen ausprobieren."
        : "Wähle Themen aus oder folge einer Geschichte.") +
    "</p>" +
    (get("proposal")
      ? sb("Zurück zum Entwurf", "draft", "plain", "pen-line")
      : button("Neue Frage stellen", "home", "plain", "plus")) +
    "</section>" +
    (choice
      ? '<section class="curious"><div class="small-head">' +
        ico("compass") +
        " Zufallsfund</div>" +
        person(choice.who) +
        "<h3>" +
        choice.title +
        "</h3>" +
        sb(
          "Geschichte lesen",
          "open:" + choice.id,
          "plain",
          "",
          "arrow-right",
        ) +
        sb("Andere entdecken", "shuffle", "plain", "rotate-ccw") +
        "</section>"
      : "") +
    '<section class="footnote"><p>Die Geschichten und Reaktionen im Beispielkreis sind erfunden. Echte Beiträge sind mit „Lokaler Kreis“ gekennzeichnet.</p>' +
    sb("So entsteht dein Stream", "about", "plain", "info") +
    "</section></aside>"
  );
}
function nextStep(s, h) {
  const saved = h.saved.includes(s.id);
  return (
    '<section class="possibility"><div class="small-head">' +
    ico("briefcase-business") +
    " Passend zu deiner Hilfe · Beispiel</div><h3>" +
    s.role +
    "</h3><p>" +
    s.match +
    '</p><div class="actions">' +
    sb(
      saved ? "Gemerkt" : "Projekt merken",
      "mark:" + s.id,
      "line",
      saved ? "bookmark-check" : "bookmark",
    ) +
    sb("Für mein Profil prüfen", "signal:" + s.id, "plain", "", "arrow-right") +
    "</div></section>"
  );
}
function feedContents(h) {
  const storiesRanked = rank(h),
    news = updates(h);
  const currentNews = news.filter((s) => {
    const e = h.events[s.id];
    return e.since === day(h) - 1 || e.introDay === day(h) - 1;
  });
  const rest = storiesRanked.filter((s) => !news.includes(s));
  if (day(h) > 0 && rest.length > 1) {
    const n = day(h) % rest.length;
    rest.push(...rest.splice(0, n));
  }
  const pool =
    filterMode === "news"
      ? news
      : filterMode === "follow"
        ? storiesRanked.filter((s) => followed(h.events[s.id]))
        : [
            ...currentNews,
            ...rest,
            ...news.filter((s) => !currentNews.includes(s)),
          ];
  const actual = filterMode === "all" ? state.circle || [] : [];
  const fresh = state.threads.filter(
    (t) => !t.archived && t.count > seenCount(t.id),
  );
  const notice =
    filterMode === "all" && fresh.length
      ? '<div class="arrived">' +
        row(
          "inbox",
          "Neue Antwort auf deine Frage",
          short(fresh[0].question),
          "detail:" + fresh[0].id,
        ) +
        "</div>"
      : "";
  displayedIds = pool.slice(0, visibleStories).map((s) => s.id);
  const suggestion =
    filterMode === "all" &&
    currentNews.find((s) => contributions(h).includes(s));
  let output =
    notice +
    actual.map(communityCard).join("") +
    pool
      .slice(0, visibleStories)
      .map(
        (s) =>
          story(s, h, news.includes(s)) +
          (suggestion === s ? nextStep(s, h) : ""),
      )
      .join("");
  if (!output)
    output =
      '<div class="blank"><h2>' +
      (filterMode === "news"
        ? "Jede Geschichte hat einen Anfang."
        : "Was möchtest du weiterverfolgen?") +
      "</h2><p>Folge heute einer Frage. In der Morgenvorschau siehst du, wie es damit weitergeht.</p>" +
      sb("Zu den Geschichten", "filter:all", "line") +
      "</div>";
  if (pool.length > visibleStories)
    output += sb(
      "Weitere Geschichten",
      "more",
      "line expand",
      "",
      "chevron-down",
    );
  else if (pool.length)
    output +=
      '<footer class="done">' +
      ico("leaf") +
      " Für heute bist du auf dem Laufenden.</footer>";
  return output;
}
function stream(tomorrow = false) {
  if (
    tomorrow &&
    history.state?.previewDate &&
    history.state.previewDate !== dayNumber()
  ) {
    history.replaceState(null, "", "#heute");
    tomorrow = false;
  }
  if (tomorrow) history.replaceState({ previewDate: dayNumber() }, "");
  if (!onPage() || previewDay !== tomorrow) {
    filterMode = "all";
    visibleStories = 4;
  }
  renderedOn = dayNumber();
  previewDay = tomorrow;
  nav("heute");
  const h = hasStream()
    ? historyState()
    : record((h) => {
        const t = state.threads.find((t) => !t.archived);
        const raw = get("thought");
        h.themes = raw
          ? suggestTags(raw, "help")
          : t
            ? suggestTags(t.question, t.kind)
            : [];
        if (h.themes.length) h.source = "question";
      });
  const d = new Date();
  if (tomorrow) d.setDate(d.getDate() + 1);
  const news = updates(h);
  const desc = tomorrow
    ? news.length
      ? "So gehen deine Geschichten weiter."
      : "Ein neuer Blick auf deinen Kreis."
    : news.length
      ? "Hier geht es weiter, wo du aufgehört hast."
      : "";
  show(
    '<div id="stream-page" class="journal"><div class="journal-title"><div><h1>' +
      sun +
      (tomorrow ? "Morgen" : "Heute") +
      "</h1><p>" +
      d.toLocaleDateString("de-DE", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }) +
      (desc ? " · " + desc : "") +
      '</p></div><div class="jump"><span>' +
      (tomorrow ? "Vorschau · Beispielkreis" : "Beispielkreis") +
      "</span>" +
      sb(
        tomorrow ? "Zurück zu heute" : "Morgen erleben",
        tomorrow ? "now" : "tomorrow",
        "line",
        tomorrow ? "arrow-left" : "clock-3",
        tomorrow ? "" : "arrow-right",
      ) +
      '</div></div><div class="mobile-topics">' +
      sb(
        h.themes.length ? titleTags(h.themes) : "Themen wählen",
        "tune",
        "plain",
        "settings-2",
      ) +
      (get("proposal") ? sb("Entwurf", "draft", "plain", "pen-line") : "") +
      '</div><div class="columns"><div class="left">' +
      storyControls(h) +
      '<div id="circle-alert"></div><div id="entries">' +
      feedContents(h) +
      "</div></div>" +
      side(h) +
      "</div></div>",
    tomorrow ? "Morgen · Vorschau" : "Heute",
  );
}
function streamChanges(data) {
  if (renderedOn !== dayNumber()) {
    state = data;
    if (previewDay) return go("heute");
    return stream(false);
  }
  if (
    JSON.stringify(data.circle) !== JSON.stringify(state.circle) ||
    JSON.stringify(data.threads) !== JSON.stringify(state.threads)
  ) {
    const target = $("#circle-alert");
    if (target && !target.children.length)
      target.innerHTML = sb(
        "Neuigkeiten laden",
        "refresh",
        "line",
        "rotate-ccw",
      );
  }
}
function redraw(id, focusId) {
  const h = historyState();
  const el = $("#story-" + id);
  const pos = el?.getBoundingClientRect().top;
  if (!onPage()) {
    route();
    return;
  }
  $(".switches").outerHTML = storyControls(h);
  $("#entries").innerHTML = feedContents(h);
  if (el && filterMode === "all" && !$("#story-" + id)) {
    visibleStories = stories.length;
    $("#entries").innerHTML = feedContents(h);
  }
  $(".right").outerHTML = side(h);
  const next = $("#story-" + id);
  if (next && pos !== undefined) {
    window.scrollBy(0, next.getBoundingClientRect().top - pos);
    if (focusId)
      next
        .querySelector('[data-act="' + focusId + '"]')
        ?.focus({ preventScroll: true });
  }
}
function myConnections() {
  const h = historyState();
  const list = stories.filter((s) => followed(h.events[s.id]));
  if (!list.length) return "";
  return (
    '<h2 class="section-title">Deine Geschichten</h2>' +
    list
      .map((s) => {
        const e = h.events[s.id];
        return row(
          e.intro != null ? "users" : "bookmark",
          s.title,
          people[s.who][0] +
            " · " +
            (e.intro != null
              ? "Vorstellung mit " + people[e.intro][0]
              : e.reply
                ? "Mitgedacht"
                : "Folge ich") +
            " · Beispiel",
          "s-open:" + s.id,
        );
      })
      .join("") +
    '<h2 class="section-title">Deine Fragen</h2>'
  );
}
function contributions(h) {
  return stories.filter(
    (s) =>
      h.events[s.id]?.second ||
      h.events[s.id]?.reply ||
      h.events[s.id]?.intro != null,
  );
}
function profileSignals() {
  const h = historyState(),
    list = contributions(h);
  return list.length
    ? '<section class="rule"><h2>Aus deinem Stream</h2><p>Nur für dich. Prüfe, was du aus diesen Beispielsituationen wirklich anbieten möchtest.</p>' +
        list
          .map((s) =>
            row(
              "feather",
              s.role,
              people[s.who][0] + " · " + s.title,
              "s-signal:" + s.id,
            ),
          )
          .join("") +
        "</section>"
    : "";
}
function opportunities() {
  nav("chancen");
  const h = historyState(),
    all = rank(h);
  const ordered = [
    ...new Set([
      ...contributions(h),
      ...all.filter((s) => followed(h.events[s.id])),
      ...all,
    ]),
  ];
  ordered.sort(
    (a, b) => Number(h.saved.includes(b.id)) - Number(h.saved.includes(a.id)),
  );
  show(
    '<div class="narrow chances"><h1>Möglichkeiten</h1><p class="lede">Wobei könntest du mitmachen?</p>' +
      hint("Beispielprojekte · Dein Interesse bleibt privat.", "info") +
      ordered
        .slice(0, Math.max(3, h.saved.length + 1))
        .map(
          (s) =>
            '<article><div class="small-head">' +
            ico("briefcase-business") +
            interests[s.tags[0]][0] +
            "</div><h2>" +
            s.role +
            "</h2><p>" +
            s.match +
            '</p><p class="quiet">' +
            (followed(h.events[s.id])
              ? "Aus deiner Begegnung mit " + people[s.who][0]
              : reason(s, h)) +
            '</p><div class="actions">' +
            sb(
              h.saved.includes(s.id) ? "Gemerkt" : "Merken",
              "save:" + s.id,
              "line",
              h.saved.includes(s.id) ? "bookmark-check" : "bookmark",
            ) +
            sb(
              "Zur Geschichte",
              "open:" + s.id,
              "plain",
              "",
              "arrow-up-right",
            ) +
            "</div></article>",
        )
        .join("") +
      "</div>",
    "Möglichkeiten",
  );
}
function chooseTopics() {
  const h = historyState();
  popup(
    "Was interessiert dich?",
    '<p>Wähle bis zu vier Themen. Das erste zählt am stärksten. Ein Platz bleibt für Überraschungen.</p><div class="options">' +
      Object.entries(interests)
        .map(
          ([k, [name]]) =>
            '<button data-act="s-topic:' +
            k +
            '" aria-pressed="' +
            h.themes.includes(k) +
            '">' +
            name +
            "</button>",
        )
        .join("") +
      '</div><div class="actions">' +
      sb("Stream anpassen", "apply", "primary") +
      button("Abbrechen", "dismiss", "plain") +
      "</div>",
  );
  dialog.dataset.selection = h.themes.join(",");
}
function watch(e, h) {
  e.when = Date.now();
  if (e.since === undefined) e.since = todayIndex(h);
}
function introStory(s, h) {
  const name = people[s.who][0];
  const e = h.events[s.id] || {};
  if (e.intro != null) {
    const due = e.introDay < day(h);
    popup(
      "Deine Vorstellung",
      '<div class="duet">' +
        face(s.who) +
        ico("users") +
        face(e.intro) +
        "</div><h3>" +
        name +
        " und " +
        people[e.intro][0] +
        "</h3><p>" +
        (due
          ? e.intro === s.bridge[0]
            ? "Beide haben Ja gesagt. " + s.result
            : "Die Vorstellung kam nicht zustande. Die einzelnen Entscheidungen sind vertraulich."
          : "Die beiden entscheiden getrennt. Erst wenn beide Ja sagen, können sie Kontakt aufnehmen.") +
        "</p>" +
        hint("Beispiel · Niemand wurde kontaktiert.", "info") +
        '<div class="actions">' +
        (!due && !previewDay
          ? sb("Morgen erleben", "tomorrow", "primary")
          : "") +
        (!due
          ? sb("Vorschlag zurückziehen", "cancel:" + s.id)
          : button("Schließen", "dismiss")) +
        "</div>",
    );
    return;
  }
  popup(
    "An wen denkst du?",
    "<p>Wen würdest du mit " +
      name +
      " bekannt machen?</p>" +
      s.bridge
        .map((i, j) =>
          sb(
            face(i) +
              "<span><strong>" +
              people[i][0] +
              "</strong><small>" +
              people[i][2] +
              " · " +
              people[i][1] +
              "</small></span>" +
              ico("arrow-right"),
            "pair:" + s.id + "-" + i,
            "row candidate",
          ),
        )
        .join("") +
      hint(
        "Zwei Beispielkontakte. Die echte Vorstellung findest du in der Gastansicht einer geteilten Frage.",
        "info",
      ),
  );
}
function reviewSignal(s, e) {
  const proof =
    e.second || e.reply
      ? "<blockquote>" + esc(e.second || e.reply) + "</blockquote>"
      : "<p>Du hast eine Vorstellung zwischen " +
        people[s.who][0] +
        " und " +
        people[e.intro][0] +
        " angestoßen.</p>";
  popup(
    "Wofür darf man dich fragen?",
    "<p>Deine Reaktion auf „" +
      s.title +
      "“ im Beispielkreis</p>" +
      proof +
      '<label for="mine">Was davon möchtest du wirklich anbieten?</label><textarea rows="4" id="mine" maxlength="600" placeholder="Frag mich, wenn …"></textarea><p class="quiet">Nur deine Formulierung kommt in den privaten Entwurf. Deine Reaktion ist kein Nachweis einer beruflichen Fähigkeit.</p>' +
      primary("In den Profilentwurf", "add"),
  );
}
async function socialAction(act, id, target) {
  const h = historyState(),
    s = storyById[id],
    e = h.events[id] || {};
  const refresh = (key) => {
    dialog.close();
    redraw(id, key);
  };
  switch (act) {
    case "seed": {
      const tags = suggestTags(
        kind === "help" ? get("thought") || draftText : draftText,
        kind,
      );
      record((x) => {
        x.themes = tags;
        x.source = tags.length ? "question" : "";
      });
      go("heute");
      break;
    }
    case "draft":
      go("entwurf");
      break;
    case "now":
      notify("");
      filterMode = "all";
      go("heute");
      break;
    case "tomorrow":
      notify("");
      filterMode = "all";
      go("morgen");
      break;
    case "refresh":
      await route();
      break;
    case "filter":
      filterMode = id;
      visibleStories = 4;
      redraw();
      $('[data-act="s-filter:' + id + '"]')?.focus({ preventScroll: true });
      break;
    case "more": {
      const last = visibleStories;
      visibleStories += 4;
      redraw();
      const next = $("#entries").querySelectorAll("article:not(.local)")[last];
      if (next) {
        next.tabIndex = -1;
        next.focus({ preventScroll: true });
        next.scrollIntoView({ block: "start" });
      }
      break;
    }
    case "tune":
      chooseTopics();
      break;
    case "topic": {
      const sel = new Set(dialog.dataset.selection.split(",").filter(Boolean));
      if (sel.has(id)) sel.delete(id);
      else if (sel.size < 4) sel.add(id);
      else return fail("Wähle erst ein Thema ab.");
      dialog.dataset.selection = [...sel].join(",");
      target.setAttribute("aria-pressed", String(sel.has(id)));
      break;
    }
    case "apply":
      record((x) => {
        x.source = "manual";
        x.themes = dialog.dataset.selection.split(",").filter(Boolean);
      });
      filterMode = "all";
      stream(previewDay);
      break;
    case "about":
      popup(
        "Warum diese Auswahl?",
        '<p>Mesh sucht in deiner Frage nach Themen. Nur die Themen und deine Reaktionen auf die Beispielgeschichten werden für diesen Stream im Browser gespeichert.</p><p>Die Auswahl verändert sich, wenn du mitdenkst oder einer Geschichte folgst. Ein fremdes Fachgebiet bleibt absichtlich dabei.</p><p>„Morgen erleben“ zeigt mögliche Fortsetzungen. Das Datum deiner echten Fragen und die Freigaben ändern sich dabei nicht.</p><div class="actions">' +
          sb("Themen ändern", "tune", "line") +
          sb("Beispielkreis zurücksetzen", "reset", "plain") +
          "</div>",
      );
      break;
    case "reset":
      askConfirm(
        "Beispielkreis zurücksetzen?",
        "Deine Reaktionen, Themen und gemerkten Beispielprojekte werden gelöscht. Echte Fragen, Rückmeldungen und Profil bleiben erhalten.",
        "s-erase",
        "Zurücksetzen",
      );
      break;
    case "erase":
      for (const story of stories) {
        set("reply-" + story.id, "");
        set("second-" + story.id, "");
      }
      localStorage.removeItem("mesh:" + streamKey());
      filterMode = "all";
      go("fragen");
      break;
    case "why":
      popup(
        "Warum diese Geschichte?",
        "<p>" +
          esc(reason(s, h)) +
          ". " +
          s.why +
          '</p><p class="quiet">' +
          titleTags(s.tags) +
          '</p><div class="actions">' +
          sb("Themen ändern", "tune", "line") +
          button("Schließen", "dismiss", "plain") +
          "</div>",
      );
      break;
    case "shuffle": {
      const candidates = rank(h).filter((r) => !followed(h.events[r.id]));
      const cur = $(".curious h3").textContent;
      const next =
        candidates[
          (candidates.findIndex((a) => a.title === cur) + 1) % candidates.length
        ];
      if (!next || next.title === cur)
        return notify("Du kennst schon alle Geschichten.");
      $(".curious").innerHTML =
        '<div class="small-head">' +
        ico("compass") +
        " Zufallsfund</div>" +
        person(next.who) +
        "<h3>" +
        next.title +
        "</h3>" +
        sb("Geschichte lesen", "open:" + next.id, "plain", "", "arrow-right") +
        sb("Andere entdecken", "shuffle", "plain", "rotate-ccw");
      break;
    }
    case "open": {
      filterMode = "all";
      if (!onPage()) {
        history.pushState(null, "", "#heute");
        stream(false);
      }
      visibleStories = stories.length;
      redraw();
      const item = $("#story-" + id);
      if (item) {
        item.scrollIntoView({ block: "start" });
        item.tabIndex = -1;
        item.focus({ preventScroll: true });
      }
      break;
    }
    case "watch":
      eventFor(id, (v, x) => {
        v.watch = !v.watch;
        if (v.watch) watch(v, x);
        else if (!followed(v)) delete v.since;
      });
      refresh("s-watch:" + id);
      notify(
        e.watch
          ? "Nicht mehr gemerkt."
          : "Die Fortsetzung erscheint in deinem Stream.",
      );
      break;
    case "edit":
    case "reply": {
      const next = act === "reply" && updates(h).includes(s);
      const field = next ? "second" : "reply";
      const response = get(field + "-" + s.id) || e[field] || "";
      popup(
        "Mit " + people[s.who][0] + " mitdenken",
        "<p>" +
          (next ? s.again : s.ask) +
          '</p><label for="thoughtReply">Dein Gedanke</label><textarea rows="5" maxlength="800" id="thoughtReply" placeholder="Ich würde als Erstes …">' +
          esc(response) +
          '</textarea><div class="actions">' +
          sb(
            "Gedanken festhalten",
            (next ? "answer:" : "send:") + id,
            "primary",
          ) +
          (next
            ? ""
            : sb("Beispiel einsetzen", "fill:" + id, "plain", "feather")) +
          "</div>" +
          hint(
            "Beispielgeschichte · Dein Beitrag bleibt in diesem Browser.",
            "lock",
          ),
      );
      $("#thoughtReply").oninput = (evt) =>
        set(field + "-" + id, evt.target.value);
      $("#thoughtReply").focus();
      break;
    }
    case "fill":
      $("#thoughtReply").value = s.idea;
      set("reply-" + id, s.idea);
      $("#thoughtReply").focus();
      break;
    case "answer":
    case "send": {
      const field = act === "answer" ? "second" : "reply";
      const txt = readField("#thoughtReply");
      eventFor(id, (v, x) => {
        v[field] = txt;
        watch(v, x);
      });
      set(field + "-" + id, "");
      refresh("s-reply:" + id);
      notify("Gespeichert. Du findest deinen Gedanken unter Verbindungen.");
      break;
    }
    case "removeSecond":
      eventFor(id, (v) => {
        delete v.second;
        if (!followed(v)) delete v.since;
      });
      set("second-" + id, "");
      refresh();
      break;
    case "forget":
      eventFor(id, (v) => {
        delete v.reply;
        if (!followed(v)) delete v.since;
      });
      set("reply-" + id, "");
      refresh();
      break;
    case "intro":
      introStory(s, h);
      break;
    case "pair": {
      const [ref, ix] = id.split("-"),
        a = storyById[ref];
      popup(
        "Zwei getrennte Einladungen",
        '<div class="duet">' +
          face(a.who) +
          ico("users") +
          face(+ix) +
          "</div><h3>" +
          people[a.who][0] +
          " und " +
          people[+ix][0] +
          "</h3><p>Beide sehen zuerst nur den Anlass „" +
          interests[a.tags[0]][0] +
          "“. Erst nach zwei Zusagen sehen sie, wer die andere Person ist.</p>" +
          hint("Simulation · Es wird keine Nachricht verschickt.", "info") +
          '<div class="actions">' +
          sb("Beide einzeln fragen", "connect:" + id, "primary") +
          sb("Zurück", "intro:" + ref) +
          "</div>",
      );
      break;
    }
    case "connect": {
      const [ref, ix] = id.split("-");
      eventFor(ref, (v, x) => {
        v.intro = +ix;
        v.introDay = todayIndex(x);
        watch(v, x);
      });
      dialog.close();
      redraw(ref);
      introStory(storyById[ref], historyState());
      break;
    }
    case "cancel":
      eventFor(id, (v) => {
        delete v.intro;
        delete v.introDay;
        if (!followed(v)) delete v.since;
      });
      refresh();
      break;
    case "signal":
      reviewSignal(s, e);
      break;
    case "mark":
    case "save":
      record((v) => {
        v.saved = v.saved.includes(id)
          ? v.saved.filter((k) => k !== id)
          : [...v.saved, id];
      });
      if (act === "save") opportunities();
      else redraw(id);
      break;
    case "share":
      popup(
        "Im lokalen Kreis teilen?",
        "<p>Alle, die diesen Mesh-Dienst als eigene Person auf diesem Mac nutzen, sehen deinen Anzeigenamen und diese Frage. Sie können den Gastlink weitergeben.</p><blockquote>" +
          esc(current.question) +
          '</blockquote><label for="alias">Anzeigename oder Kürzel</label><input id="alias" maxlength="36" placeholder="z. B. Kim"><p class="quiet">Deine Notiz, dein Profil und die Antworten bleiben außerhalb des Streams.</p><div class="actions">' +
          sb("Jetzt teilen", "publish", "primary") +
          button("Abbrechen", "dismiss", "plain") +
          "</div>",
      );
      break;
    case "publish":
      await api("share", {
        id: current.id,
        rev: current.rev,
        alias: readField("#alias"),
      });
      await route();
      notify("Im lokalen Kreis sichtbar.");
      break;
    case "unshare":
      askConfirm(
        "Aus dem Kreis nehmen?",
        "Die Frage verschwindet aus dem lokalen Stream. Bereits weitergegebene Gastlinks funktionieren bis du die Einladung schließt.",
        "s-withdraw",
        "Aus dem Kreis nehmen",
      );
      break;
    case "withdraw":
      await change("unshare");
      await route();
      notify("Aus dem Kreis genommen.");
      break;
  }
}
