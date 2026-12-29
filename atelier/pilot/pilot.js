"use strict";
let data,
  mode = "all",
  note = "",
  draft = "",
  tag = "offen",
  version = 0;
const token = location.hash.match(/^#beitritt\/([a-zA-Z0-9_-]+)$/)?.[1];
if (token) history.replaceState(null, "", location.pathname);
interests.offen = ["Offene Frage", /a^/];
const act = (action, body = {}) => request({ action, ...body });
const nameOf = (id) =>
  esc(data.members.find((m) => m.id === id)?.alias || "Mitglied");
const here = () => location.hash.slice(1) || "heute";
const key = () => "kreis-thema-" + data.uid;
const myTag = () => recall(localStorage, key()) || "offen";
const timeOf = (t) =>
  new Date(t * 1000).toLocaleString("de-DE", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
const selectTag = (value) =>
  '<label for="tag">Thema</label><select id="tag">' +
  Object.entries(interests)
    .map(
      ([k, [v]]) =>
        '<option value="' +
        k +
        '" ' +
        (k === value ? "selected" : "") +
        ">" +
        v +
        "</option>",
    )
    .join("") +
  "</select>";
const formButtons = (label, action) =>
  err +
  '<div class="actions">' +
  primary(label, action) +
  button("Abbrechen", "dismiss", "plain") +
  "</div>";
function navigate(hash) {
  if (location.hash === "#" + hash) load();
  else location.hash = hash;
}
function head() {
  const signed = !!data.uid;
  $("header").innerHTML =
    '<a href="#heute" class="brand">' +
    brand +
    "</a>" +
    (signed
      ? '<nav aria-label="Hauptnavigation">' +
        [
          ["heute", "Heute"],
          ["kreis", "Verbindungen"],
          ["ich", "Ich"],
        ]
          .map(
            ([k, v]) =>
              '<a href="#' +
              k +
              '" ' +
              (here() === k ? 'aria-current="page"' : "") +
              ">" +
              v +
              (k === "kreis" && data.pairs.some((r) => r.status === "ask")
                ? '<span class="dot" aria-label="Neue Vorstellung"></span>'
                : "") +
              "</a>",
          )
          .join("") +
        '</nav><div class="end tools">' +
        button("Neue Frage", "new", "primary", "plus") +
        "</div>"
      : '<span class="end tag">' + ico("lock") + " Geschlossener Kreis</span>");
}
function access() {
  if (data.closed) {
    return show(
      '<div class="narrow"><h1>Der Pilot ist beendet.</h1><p>Danke fürs Mitmachen. Die Pilotdaten werden 30 Tage nach Abschluss aus der aktiven Datenbank gelöscht.</p>' +
        contact() +
        "</div>",
      "Pilot beendet",
    );
  }
  const local = data.local
    ? '<p class="hint">Lokaler Probelauf · Nur auf diesem Mac</p>'
    : "";
  show(
    '<div class="hero"><section>' +
      local +
      '<h1>Was liegt bei dir gerade halb fertig herum?</h1><p class="lede">Ein kleiner Kreis für offene Fragen. Du darfst auch einfach erst einmal mitlesen.</p>' +
      (token
        ? '<label for="alias">Vorname oder Kürzel im Kreis</label><input id="alias" maxlength="30" autocomplete="off" placeholder="Wie sollen wir dich nennen?"><p>Alle im Kreis sehen dein Kürzel und die Fragen und Rückblicke, die du teilst. Antworten sehen nur du und dein Gegenüber. Bitte keine vertraulichen Angaben oder fremden Kontaktdaten teilen.</p>' +
          "<details><summary>Was wird im Test gespeichert?</summary>" +
          privacy() +
          '</details><label class="agree"><input id="ok" type="checkbox">Ich möchte teilnehmen und bin mit der beschriebenen Auswertung einverstanden.</label>' +
          err +
          primary("Dem Kreis beitreten", "join") +
          hint("Einmaliger Link. Bleib für den Test in diesem Browser.")
        : "<p>Du brauchst eine persönliche Einladung. Öffne den vollständigen Link im Browser, den du für Mesh verwenden möchtest.</p>" +
          contact()) +
      "</section>" +
      art +
      "</div>",
    "Erster Kreis",
  );
}
function contact() {
  return (
    "<p>Fragen, Meldungen oder neuer Zugang? " +
    esc(data.contact || "Wende dich an die Person, die dich eingeladen hat.") +
    "</p>"
  );
}
function privacy() {
  return (
    "<p>Für den Test speichern wir auf dem Server dein Kürzel, deine Beiträge, wem du folgst, Vorstellungen, Markierungen, deine freiwillige Angabe zum Rückkehrgrund und die Kalendertage, an denen du den Stream öffnest. Die Auswertung zählt Beteiligung und Rückkehr. Die Betreiber haben technisch Zugriff auf die Daten. Es gibt keine öffentliche Suche und keinen automatischen Versand.</p><p>Deine erste Notiz bleibt auf diesem Gerät. Die Anmeldung gilt in diesem Browser bis zu 28 Tage. Unter „Ich“ kannst du deine Beiträge und deinen Zugang während des Piloten löschen. 30 Tage nach Abschluss löschen wir die personenbezogenen Pilotdaten aus der aktiven Datenbank. Bereits gelesene oder kopierte Inhalte können bei anderen bleiben.</p>" +
    '<p><a href="/datenschutz" target="_blank" rel="noopener noreferrer">Datenschutzhinweise und Widerruf</a></p>' +
    contact()
  );
}
function compose() {
  show(
    '<div class="hero"><section><h1>Wo kommst du<br>gerade nicht weiter?</h1><p class="lede">Mach aus einem unfertigen Gedanken eine Frage für deinen Kreis.</p><div class="compose"><textarea id="thought" aria-label="Dein privater Gedanke" rows="4" maxlength="1800" placeholder="Ich arbeite gerade an …">' +
      esc(note) +
      '</textarea><div class="bar">' +
      button("Erst mal lesen", "read", "plain") +
      primary("Frage formen", "form") +
      "</div></div>" +
      hint("Bis du etwas teilst, bleibt es bei dir.") +
      err +
      "</section>" +
      art +
      "</div>",
    "Neue Frage",
  );
  $("#thought").oninput = (e) => (note = e.target.value);
}
function edit() {
  show(
    '<div class="narrow">' +
      back("Zur Notiz", "new") +
      '<h1>So könntest du fragen.</h1><div class="fold"><label for="draft">Nur diesen Text, dein Thema und dein Kürzel sieht der Kreis.</label><textarea rows="6" maxlength="700" id="draft">' +
      esc(draft) +
      "</textarea></div>" +
      selectTag(tag) +
      '<p class="quiet">Ergänze einen Satz dazu, was du schon probiert hast. Lass Namen und vertrauliche Details weg.</p>' +
      err +
      '<div class="actions">' +
      primary("Im Kreis teilen", "ask") +
      button("Nur meinen Stream ansehen", "read", "line") +
      '</div><details><summary>Deine private Notiz</summary><p class="quoted">' +
      esc(note) +
      "</p></details></div>",
    "Frage prüfen",
  );
  $("#draft").oninput = (e) => (draft = e.target.value);
  $("#tag").onchange = (e) => (tag = e.target.value);
}
function pairCard(r) {
  const wording = r.middle
    ? "Du hast zwei Menschen vorgeschlagen."
    : nameOf(r.via) + " möchte dich jemandem vorstellen.";
  const next =
    r.status === "closed"
      ? "Die Vorstellung wurde beendet."
      : r.status === "open"
        ? r.middle
          ? "Beide haben zugestimmt."
          : "Ihr habt beide zugestimmt.<blockquote>" +
            esc(r.contact) +
            "</blockquote>"
        : r.status === "waiting"
          ? "Die Entscheidung steht noch aus."
          : "Du entscheidest selbst. Erst nach zwei Zusagen seht ihr die angegebenen Kontaktwege.";
  return (
    '<section class="story pair"><div class="small-head">' +
    ico("users") +
    " " +
    interests[r.topic][0] +
    "</div><h2>" +
    wording +
    "</h2><p>" +
    next +
    "</p>" +
    (!r.middle && ["ask", "waiting"].includes(r.status)
      ? (r.status === "ask"
          ? button("Ja, Kontakt angeben", "yes:" + r.id, "primary")
          : "") +
        button(
          r.status === "ask" ? "Nein, danke" : "Zusage zurückziehen",
          "no:" + r.id,
          "plain",
        )
      : "") +
    "</section>"
  );
}
function repliesFor(p) {
  return data.replies.filter((r) => r.post === p.id);
}
function isNew(p) {
  return p.watching && p.updated > p.seen;
}
function card(p) {
  const mine = p.person === data.uid;
  const replies = repliesFor(p);
  const reason = mine
    ? "Deine Frage"
    : isNew(p)
      ? "Neu für dich"
      : p.topic === myTag() && p.topic !== "offen"
        ? "Passt zu deinem Thema"
        : interests[p.topic][0];
  const answer = replies
    .map(
      (r) =>
        '<div class="answer"><div class="small-head">' +
        ico("lock") +
        " " +
        (mine ? nameOf(r.person) + " an dich" : "Du an " + nameOf(p.person)) +
        " · " +
        timeOf(r.ts) +
        '</div><p class="quoted">' +
        esc(r.body) +
        "</p>" +
        (r.helpful
          ? "<strong>" + ico("sprout") + " Das hat geholfen</strong>"
          : mine
            ? button("Das hat geholfen", "helpful:" + r.id, "line", "sprout")
            : "") +
        "</div>",
    )
    .join("");
  const update = p.result
    ? '<div class="result"><div class="small-head">' +
      ico("sprout") +
      " Was daraus wurde · " +
      timeOf(p.updated) +
      '</div><p class="quoted">' +
      esc(p.result) +
      "</p>" +
      (isNew(p)
        ? button("Gelesen", "seen:" + p.id, "plain", "bookmark-check")
        : "") +
      "</div>"
    : "";
  return (
    '<article class="story" id="post-' +
    p.id +
    '"><div class="byline"><div class="author"><div class="initial">' +
    esc(
      Array.from(
        data.members.find((m) => m.id === p.person).alias,
      )[0].toUpperCase(),
    ) +
    "</div><div><strong>" +
    nameOf(p.person) +
    "</strong><span>" +
    timeOf(p.ts) +
    " · " +
    interests[p.topic][0] +
    '</span></div></div><span class="return-label">' +
    reason +
    '</span></div><h2 class="quoted">' +
    esc(p.body) +
    "</h2>" +
    update +
    answer +
    '<div class="react">' +
    (mine
      ? button(
          p.result ? "Rückblick ändern" : "Was daraus wurde",
          "result:" + p.id,
          "plain",
          "sprout",
        ) + button("Löschen", "remove:" + p.id, "plain danger", "trash-2")
      : button("Mitdenken", "reply:" + p.id, "plain", "message-circle") +
        button("Ich kenne jemanden", "intro:" + p.id, "plain", "users") +
        button(
          p.watching ? "Folge ich" : "Weiterverfolgen",
          (p.watching ? "unfollow:" : "follow:") + p.id,
          "plain" + (p.watching ? " chosen" : ""),
          p.watching ? "bookmark-check" : "bookmark",
        )) +
    "</div>" +
    (!mine
      ? "<details><summary>Weitere Optionen</summary>" +
        button("Melden und ausblenden", "flag:" + p.id, "plain danger") +
        "</details>"
      : "") +
    "</article>"
  );
}
function pulse() {
  if (!data.pulse.length || recall(localStorage, key() + "-skip")) return "";
  return (
    '<section class="possibility"><h3>Was hat dich heute zurückgebracht?</h3><p>Eine freiwillige Frage zum Test. Deine Auswahl wird deinem Zugang zugeordnet und nur als Teil der Auswertung gezählt.</p><div class="actions">' +
    data.pulse
      .map((reason, i) => button(esc(reason), "pulse:" + i, "line"))
      .join("") +
    button("Überspringen", "skip", "plain") +
    "</div></section>"
  );
}
function feed(connections = false) {
  const mine = (p) => p.person === data.uid;
  const pool = data.posts.filter((p) =>
    connections
      ? mine(p) || p.watching || repliesFor(p).length
      : mode === "all" ||
        (mode === "follow" && p.watching) ||
        (mode === "news" && p.result),
  );
  function priority(p) {
    if (isNew(p)) return 5;
    if (mine(p) && repliesFor(p).length && !p.result) return 4;
    if (mine(p)) return 3;
    if (p.watching) return 2;
    return p.topic !== "offen" && p.topic === myTag() ? 1 : 0;
  }
  pool.sort(
    (a, b) =>
      priority(b) - priority(a) ||
      Math.max(b.ts, b.updated) - Math.max(a.ts, a.updated),
  );
  const outside = pool.findIndex((p, i) => i > 1 && !priority(p));
  if (!connections && mode === "all" && outside > 1 && priority(pool[1]) === 1)
    pool.splice(1, 0, ...pool.splice(outside, 1));
  const pairs = data.pairs.filter(
    (r) => connections || (!r.middle && r.status === "ask"),
  );
  const current = myTag();
  const tabs = [
    ["all", "Für dich"],
    ["follow", "Folge ich"],
    ["news", "Was daraus wurde"],
  ]
    .map(
      ([k, v]) =>
        '<button aria-pressed="' +
        (mode === k) +
        '" data-act="mode:' +
        k +
        '">' +
        v +
        "</button>",
    )
    .join("");
  const empty = connections
    ? "Wenn du jemandem antwortest oder eine Frage stellst, findest du sie hier wieder."
    : mode === "follow"
      ? "Folge einer Frage, die dich neugierig macht."
      : mode === "news"
        ? "Hier erscheinen die ersten Rückblicke aus dem Kreis."
        : "Du kannst die erste Frage stellen. Sie darf ganz klein sein.";
  show(
    '<div class="journal"><div class="journal-title"><div><h1>' +
      (connections ? "Verbindungen" : "Heute") +
      "</h1><p>" +
      new Date().toLocaleDateString("de-DE", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }) +
      " · " +
      data.members.length +
      " im Kreis" +
      (data.local ? " · Lokaler Test" : "") +
      "</p></div>" +
      button("Neu laden", "refresh", "line", "rotate-ccw") +
      '</div><div class="columns"><div class="left">' +
      (connections ? "" : '<div class="switches">' + tabs + "</div>") +
      pairs.map(pairCard).join("") +
      (pool
        .map(
          (p, i) =>
            card(p) +
            (i === 0 && !connections && mode === "all" ? pulse() : ""),
        )
        .join("") ||
        '<section class="blank"><h2>' +
          (!data.posts.length
            ? "Hier ist noch Platz."
            : "Noch ganz ruhig hier.") +
          "</h2><p>" +
          empty +
          "</p>" +
          (mode === "all" && !connections
            ? button("Eine Frage stellen", "new", "primary")
            : button("Zum Stream", "all", "line")) +
          "</section>") +
      (pool.length
        ? '<footer class="done">' +
          ico("leaf") +
          " Das ist für heute alles.</footer>"
        : "") +
      '</div><aside class="right"><section><h2>Dein Blickwinkel</h2><p>' +
      (current === "offen" ? "Alle Themen" : interests[current][0]) +
      "</p>" +
      button("Thema ändern", "tune", "plain", "settings-2") +
      (draft ? button("Zum Entwurf", "edit", "plain", "pen-line") : "") +
      '</section><section class="curious"><h3>Woran tüftelst du?</h3><p>Teile auch die Stelle, an der du feststeckst. Ein einziger hilfreicher Gedanke reicht.</p>' +
      button("Neue Frage", "new", "plain", "", "arrow-right") +
      '</section><section class="footnote"><p>' +
      ico("lock") +
      " Nur im ersten Kreis. Antworten sind für euch beide. Einen Rückblick sieht der ganze Kreis.</p></section></aside></div></div>",
    connections ? "Verbindungen" : "Heute",
  );
  if (!connections && !document.hidden) act("visit").catch(() => {});
}
function profile() {
  const items = data.replies.filter((r) => r.person === data.uid && r.helpful);
  show(
    '<div class="narrow"><h1>' +
      nameOf(data.uid) +
      "</h1><h2>Womit du geholfen hast</h2><p>Nur für dich. Hier sammelst du Antworten, die jemand als hilfreich markiert hat.</p>" +
      items
        .map((r) => "<blockquote>" + esc(r.body) + "</blockquote>")
        .join("") +
      "<h2>Deine Daten</h2>" +
      privacy() +
      button("Kreis verlassen und Daten löschen", "leave", "line danger") +
      "</div>",
    "Ich",
  );
}
async function load() {
  const seq = ++version;
  try {
    const state = await act("view");
    if (seq !== version) return;
    data = state;
    head();
    if (!data.uid) return access();
    if (here() === "neu") return compose();
    if (here() === "entwurf" && draft) return edit();
    if (here() === "ich") return profile();
    if (here() === "kreis") return feed(true);
    feed();
  } catch (e) {
    show(
      '<div class="narrow"><h1>Kurze Unterbrechung</h1><p>' +
        esc(problem(e)) +
        "</p>" +
        button("Neu laden", "refresh") +
        "</div>",
      "Unterbrechung",
    );
  }
}
bind(async (action, id) => {
  const pid = Number(id),
    p = data.posts?.find((p) => p.id === pid);
  const send = async (a, body = {}) => {
    await act(a, { id: pid, ...body });
    if (a === "yes" || a === "no") return navigate("kreis");
    await load();
    const target = $("#post-" + pid);
    if (
      target &&
      window.scrollY === 0 &&
      target.getBoundingClientRect().top > innerHeight * 0.65
    )
      target.scrollIntoView({ block: "start" });
  };
  if (action === "pulse" || action === "skip") {
    if (action === "pulse") await act("pulse", { reason: data.pulse[pid] });
    else persist(localStorage, key() + "-skip", "1");
    data.pulse = [];
    $(".possibility")?.remove();
    return;
  }
  if (action === "join") {
    await act("join", {
      token,
      alias: readField("#alias"),
      accepted: $("#ok").checked,
    });
    return navigate("neu");
  }
  if (action === "new") return navigate("neu");
  if (action === "edit") return navigate("entwurf");
  if (action === "refresh") return load();
  if (action === "all") {
    mode = "all";
    return navigate("heute");
  }
  if (action === "form") {
    const raw = readField("#thought");
    const g = guides.find(([r]) => r.test(raw));
    tag =
      ["daten", "handwerk", "kultur", ...Object.keys(interests)].find((k) =>
        interests[k][1].test(raw),
      ) || "offen";
    draft = g
      ? g[2]
      : "Was würdest du als Erstes ausprobieren, wenn du an meiner Stelle wärst?";
    return navigate("entwurf");
  }
  if (action === "read" || action === "ask") {
    if (action === "ask") {
      await act("ask", { topic: tag, body: readField("#draft") });
      draft = "";
      note = "";
    }
    if (here() === "entwurf") persist(localStorage, key(), tag);
    mode = "all";
    return navigate("heute");
  }
  if (action === "mode") {
    mode = id;
    return feed();
  }
  if (action === "tune")
    return popup(
      "Was beschäftigt dich?",
      selectTag(myTag()) + formButtons("Übernehmen", "apply"),
    );
  if (action === "apply") {
    persist(localStorage, key(), $("#tag").value);
    mode = "all";
    return load();
  }
  if (action === "reply" || action === "result") {
    const result = action === "result";
    return popup(
      result ? "Was daraus wurde" : "Mit " + nameOf(p.person) + " mitdenken",
      '<p class="quoted">' +
        esc(p.body) +
        '</p><label for="body">' +
        (result
          ? "Diesen Rückblick sieht der ganze Kreis. Bitte zitiere keine privaten Antworten."
          : "Nur ihr beide seht die Antwort. Du folgst der Frage anschließend.") +
        '</label><textarea id="body" rows="5" maxlength="' +
        (result ? 700 : 800) +
        '">' +
        (result ? esc(p.result) : "") +
        "</textarea>" +
        formButtons(
          result ? "Im Kreis teilen" : "Privat antworten",
          action + "Now:" + pid,
        ),
    );
  }
  if (action === "resultNow" || action === "replyNow")
    return send(action.slice(0, -3), { body: readField("#body") });
  if (action === "helpful") {
    const r = data.replies.find((r) => r.id === pid);
    await act("helpful", { id: r.post, reply: pid });
    return load();
  }
  if (action === "intro") {
    const others = data.members.filter(
      (m) => m.id !== p.person && m.id !== data.uid,
    );
    return popup(
      "An wen denkst du?",
      others.length
        ? "<p>Beide erhalten eine Anfrage mit deinem Kürzel und dem Thema „" +
            interests[p.topic][0] +
            '“. Erst nach zwei Zusagen werden die angegebenen Kontaktwege sichtbar.</p><label for="other">Person aus dem Kreis</label><select id="other"><option value="">Bitte wählen</option>' +
            others
              .map(
                (m) =>
                  '<option value="' + m.id + '">' + esc(m.alias) + "</option>",
              )
              .join("") +
            "</select>" +
            formButtons("Beide einzeln fragen", "connect:" + pid)
        : "<p>Sobald eine dritte Person im Kreis ist, kannst du sie hier vorstellen.</p>",
    );
  }
  if (action === "connect") {
    await send("introduce", { other: Number(readField("#other")) });
    return notify("Zwei getrennte Anfragen sind im Kreis angekommen.");
  }
  if (action === "yes") return consent(id);
  if (action === "agree")
    return send("yes", { contact: readField("#contact") });
  if (action === "no") return decline(id);
  if (action === "stop") return send("no");
  if (["remove", "leave", "flag"].includes(action))
    return popup(
      action === "flag"
        ? "Frage melden?"
        : action === "leave"
          ? "Diesen Kreis verlassen?"
          : "Diese Frage löschen?",
      "<p>" +
        (action === "flag"
          ? "Du blendest die Frage für dich aus. Die Pilotleitung sieht die Nummer der gemeldeten Frage."
          : action === "leave"
            ? "Dein Zugang, deine Beiträge und deine laufenden Vorstellungen werden gelöscht. Das lässt sich nicht rückgängig machen."
            : "Auch die zugehörigen Antworten und Vorstellungen werden entfernt. Das lässt sich nicht rückgängig machen.") +
        "</p>" +
        formButtons(
          action === "flag" ? "Melden" : "Dauerhaft löschen",
          "confirm:" + action + "-" + (pid || 0),
        ),
    );
  if (action === "confirm") {
    const [a, n] = id.split("-");
    await act(a, { id: +n });
    if (a === "leave") {
      localStorage.removeItem("mesh:" + key());
      localStorage.removeItem("mesh:" + key() + "-skip");
      location.replace("/");
      return;
    }
    return load();
  }
  if (["follow", "unfollow", "seen"].includes(action)) return send(action);
});
window.addEventListener("hashchange", load);
window.addEventListener("pageshow", (e) => {
  if (e.persisted) load();
});
document.addEventListener("visibilitychange", () => {
  if (
    !document.hidden &&
    !dialog.open &&
    data?.uid &&
    ["heute", "kreis"].includes(here())
  )
    load();
});
load();
document.addEventListener("click", (event) => {
  const link = event.target.closest("header a");
  if (link && link.hash === location.hash) {
    event.preventDefault();
    load();
  }
});
