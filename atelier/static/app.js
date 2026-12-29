"use strict";
let owner,
  state,
  current,
  kind = "help",
  routeVersion = 0,
  mode = 0,
  draftId = "",
  draftText = "",
  original = "",
  profileRev = 0,
  first = true;
const api = (action, data = {}) => request({ ...data, action, owner });
const go = (v) => {
  if (location.hash === "#" + v) route();
  else location.hash = v;
};
const example =
  "Ich habe für meinen Vater ein Radio gebaut, auf dem er Sprachnachrichten hören kann. Ich bin unsicher, ob er es ohne mich bedienen könnte.";
const heading = {
  help: "Eine zweite Meinung",
  portrait: "Wie siehst du mich?",
  intro: "Wen kennst du?",
};
const row = (icon, title, sub, act) =>
  button(
    ico(icon) +
      "<span><strong>" +
      esc(title) +
      "</strong><small>" +
      esc(sub) +
      "</small></span>" +
      ico("arrow-up-right"),
    act,
    "row",
  );
const get = (k) => recall(sessionStorage, k),
  set = (k, v) => persist(sessionStorage, k, v);
const seenCount = (id) =>
  Number(recall(localStorage, owner + ":seen:" + id) || get("seen" + id));
function nav(active) {
  $("header").innerHTML =
    '<a href="#fragen" class="brand" aria-label="Mesh, neue Frage">' +
    brand +
    '</a><nav aria-label="Hauptnavigation">' +
    [
      ["heute", "Heute"],
      ["post", "Verbindungen"],
      ["chancen", "Möglichkeiten"],
      ["profil", "Ich"],
    ]
      .map(
        ([k, t]) =>
          '<a href="#' +
          k +
          '" ' +
          (active === k ? 'aria-current="page"' : "") +
          ">" +
          t +
          (k === "post" &&
          state?.threads.some((i) => !i.archived && i.count > seenCount(i.id))
            ? '<span class="dot" aria-label="Neue Antwort"></span>'
            : "") +
          "</a>",
      )
      .join("") +
    '</nav><div class="end tools">' +
    (active !== "fragen"
      ? '<button class="primary newQuestion" data-act="home" aria-label="Neue Frage">' +
        ico("plus") +
        "<span>Neue Frage</span></button>"
      : "") +
    '<button class="end" data-act="settings" aria-label="Einstellungen">' +
    ico("settings-2") +
    "</button></div>";
}
function home() {
  nav("fragen");
  const saved = get("thought");
  show(
    '<div class="hero"><section><h1>Wo kommst du<br>gerade nicht weiter?</h1><p class="lede">Mach aus einem unfertigen Gedanken eine Frage für jemanden, dem du vertraust.</p><div class="compose"><textarea id="thought" aria-label="Dein privater Gedanke" rows="3" maxlength="1800" placeholder="Ich arbeite gerade an …">' +
      esc(saved) +
      '</textarea><div class="bar">' +
      button(
        saved ? "Leeren" : "Beispiel einsetzen",
        "example",
        "line",
        saved ? "x" : "feather",
      ) +
      primary("Frage formen", "form") +
      "</div></div>" +
      hint("Bis du etwas teilst, bleibt es bei dir.") +
      "</section>" +
      art +
      '</div><section class="other"><h2>Eine andere Frage stellen</h2>' +
      row(
        "user-round",
        "Wie siehst du mich?",
        "Frag jemanden, wann er oder sie sofort an dich denken würde.",
        "portrait",
      ) +
      row(
        "users",
        "Wen kennst du?",
        "Bitte um eine Vorstellung. Kontakte gibt es erst, wenn beide Ja sagen.",
        "intro",
      ) +
      "</section>",
    "Fragen",
    !first,
  );
  $("#thought").oninput = (e) => {
    set("thought", e.target.value);
    $(".hero .hint").innerHTML =
      ico("lock") + "Bis du etwas teilst, bleibt es bei dir.";
    const b = $("[data-act=example]");
    b.innerHTML = e.target.value
      ? ico("x") + "Leeren"
      : ico("feather") + "Beispiel einsetzen";
  };
}
function prompts() {
  if (kind === "portrait")
    return [
      [
        "Eine Stärke",
        "Wann würdest du mich als Erstes anrufen? Erzähl mir von einem Moment, in dem ich dir damit geholfen habe.",
      ],
      [
        "Etwas Unerwartetes",
        "Was fällt mir so leicht, dass ich selbst gar nicht merke, wie wertvoll es ist?",
      ],
      [
        "Ein nächster Schritt",
        "Welche Aufgabe würdest du mir zutrauen, an die ich selbst noch nicht denke?",
      ],
    ];
  if (kind === "intro")
    return [
      [
        "Erfahrung",
        "Kennst du jemanden, der vor einer ähnlichen Entscheidung stand und mir davon erzählen würde?",
      ],
      [
        "Mitmachen",
        "Kennst du jemanden, der Lust hätte, mit mir eine erste Version auszuprobieren?",
      ],
      [
        "Fachlicher Blick",
        "Wer könnte mir sagen, welchen Fehler ich gerade übersehe?",
      ],
    ];
  const t = get("thought");
  const g = guides.find(([r]) => r.test(t));
  const base = g ? g[1] + ". " : "";
  return [
    [
      "Vorschlag",
      g
        ? g[2]
        : "Ich brauche einen zweiten Blick auf eine unfertige Idee. Hättest du zehn Minuten, um mit mir den nächsten Schritt zu finden?",
    ],
    [
      "Kritik",
      base +
        "Was würdest du unbedingt prüfen, bevor du mit so einer Idee weitermachst?",
    ],
    [
      "Kontakt",
      base +
        "Kennst du jemanden mit praktischer Erfahrung, der kurz mit mir sprechen würde?",
    ],
  ];
}
function parts() {
  const t = get("thought").trim();
  return (
    t
      .match(/[^.!?\n]+[.!?]?/g)
      ?.map((s) => s.trim())
      .filter(Boolean) || []
  );
}
function suggestion() {
  return prompts()[mode][1];
}
function picks() {
  const qs = parts().filter((s) => s.endsWith("?") && s.length <= 600);
  if (kind !== "help" || !qs.length) return "";
  return (
    '<div class="pick"><strong>Du hast schon eine Frage formuliert.</strong>' +
    qs
      .map(
        (q, i) =>
          '<button data-act="pick:' +
          i +
          '">' +
          esc(q) +
          ico("arrow-right") +
          "</button>",
      )
      .join("") +
    "<small>Antippen, um den Wortlaut zu übernehmen.</small></div>"
  );
}
function start(k) {
  kind = k;
  mode = 0;
  draftId = random();
  draftText = original = suggestion();
  saveDraft();
  go("entwurf");
}
function saveDraft() {
  set("proposal", JSON.stringify({ kind, mode, draftId, draftText, original }));
}
function autosize(el) {
  el.rows = 2;
  el.style.height = "auto";
  el.style.height = el.scrollHeight + 3 + "px";
}
function contextButton() {
  const first = parts()[0];
  if (kind !== "help" || !first || first.endsWith("?") || first.length > 380)
    return "";
  return (
    '<details class="context"><summary>Kontext aus der Notiz ergänzen</summary><p>' +
    esc(first) +
    "</p>" +
    button("Diesen Satz voranstellen", "prefix", "line", "plus") +
    "</details>"
  );
}
function draft() {
  const d = JSON.parse(get("proposal") || "null");
  if (!d) return go("fragen");
  ({ kind, mode, draftId, draftText, original } = d);
  nav("fragen");
  const raw = kind === "help" ? get("thought") : "";
  show(
    '<div class="split draft-layout"><section>' +
      back("Zurück", "home") +
      "<h1>" +
      (kind === "help" ? "So könntest du fragen." : heading[kind]) +
      "</h1><p>Was möchtest du erfahren?</p>" +
      picks() +
      '<div class="options">' +
      prompts()
        .map(
          ([s], i) =>
            '<button data-act="mode:' +
            i +
            '" aria-pressed="' +
            (mode === i) +
            '">' +
            s +
            "</button>",
        )
        .join("") +
      '</div><div class="fold"><label for="draft">' +
      ico("eye") +
      ' Nur dieser Text ist für deinen Gast sichtbar</label><textarea rows="5" maxlength="600" id="draft">' +
      esc(draftText) +
      "</textarea></div>" +
      contextButton() +
      "</section>" +
      streamEntry(raw || draftText, kind) +
      '<section class="guest-actions">' +
      err +
      '<div class="bar">' +
      button("Gastvorschau", "preview", "plain", "eye") +
      button("Einladung erstellen", "create", "line") +
      '</div><div class="direct">' +
      primary("Gerät weitergeben", "pass") +
      "</div>" +
      hint(
        "Nur an Vertraute weitergeben. Dein Browser bleibt entsperrt. Für mehr Privatsphäre nutze eine Einladung in einem anderen Browser.",
      ) +
      "</section><aside>" +
      art +
      (raw
        ? '<h2>Deine private Notiz</h2><p class="quoted">' +
          esc(raw) +
          "</p><details><summary>Wie entsteht der Vorschlag?</summary>Mesh wählt lokal anhand einzelner Wörter eine Frage aus. Nur Sätze, die du selbst auswählst oder eintippst, werden wörtlich übernommen. Prüfe den Entwurf vor dem Teilen.</details>"
        : "<h2>Eine Person genügt.</h2><p>Gib das Gerät gleich weiter oder bereite eine Einladung vor. Dein Gegenüber braucht kein Konto.</p>") +
      "</aside></div>",
    "Entwurf",
  );
  autosize($("#draft"));
  $("#draft").oninput = (e) => {
    draftText = e.target.value;
    saveDraft();
    autosize(e.target);
  };
}
const short = (q) => (q.length > 94 ? q.slice(0, 93) + "…" : q);
function inbox(archived = false) {
  nav("post");
  let rows = state.threads.filter((t) => t.archived === archived);
  show(
    '<div class="narrow">' +
      (archived ? back("Rückmeldungen", "inbox") : "") +
      '<div class="bar"><h1>' +
      (archived ? "Ablage" : "Verbindungen") +
      "</h1>" +
      "</div>" +
      (archived ? "" : myConnections()) +
      (rows.length
        ? "<p>Deine Fragen, Antworten und Vorstellungen.</p>" +
          (rows.length >= 6
            ? '<input id="find" type="search" aria-label="Fragen durchsuchen" placeholder="Fragen durchsuchen">'
            : "") +
          '<div id="rows"></div>'
        : '<section class="empty">' +
          (archived
            ? "Keine abgelegten Fragen."
            : "<h2>Wer kennt dich gut?</h2><p>Frag einen vertrauten Menschen, wann er dich anrufen würde. Seine Antwort erscheint hier.</p>" +
              primary("Um ein Fremdbild bitten", "portrait")) +
          "</section>") +
      (archived
        ? ""
        : '<div class="actions">' +
          button("Aktualisieren", "refresh", "plain", "rotate-ccw") +
          button("Ablage", "archiveList", "plain", "layers") +
          "</div>") +
      "</div>",
    "Rückmeldungen",
  );
  if (!rows.length) return;
  let limit = 20;
  function list() {
    const term = $("#find")?.value?.trim().toLowerCase() || "";
    let matches = rows.filter((t) => t.question.toLowerCase().includes(term));
    $("#rows").innerHTML =
      matches
        .slice(0, limit)
        .map((t) =>
          row(
            t.active ? "message-circle" : "lock",
            short(t.question),
            (t.count > seenCount(t.id) ? "Neu · " : "") +
              date(t.created) +
              " · " +
              t.count +
              (t.count === 1 ? " Antwort" : " Antworten") +
              (t.connected
                ? " · Kontakt freigegeben"
                : t.pending && t.active
                  ? " · Vorstellung offen"
                  : "") +
              (t.outcome ? " · Rückblick geteilt" : "") +
              (t.active ? "" : " · Geschlossen"),
            "detail:" + t.id,
          ),
        )
        .join("") || "<p>Keine passende Frage.</p>";
    if (matches.length > limit) {
      $("#rows").insertAdjacentHTML(
        "beforeend",
        button("Mehr anzeigen", "more"),
      );
      $("[data-act=more]").onclick = () => {
        limit += 20;
        list();
      };
    }
  }
  list();
  if ($("#find"))
    $("#find").oninput = () => {
      limit = 20;
      list();
    };
}
function invite(t) {
  let url = state.guest + "#f/" + t.id;
  return (
    "<h2>" +
    (t.notes.length ? "Eine weitere Stimme?" : "Jetzt weitergeben") +
    "</h2><p>" +
    (state.lan
      ? "Im selben WLAN kann dein Gast den Link auf seinem Gerät öffnen. Die Verbindung ist unverschlüsselt."
      : "Der Link funktioniert nur auf diesem Mac. Gib dein Gerät nur Vertrauten. Dein Browser bleibt entsperrt.") +
    '</p><a class="btn primary" target="_blank" rel="noopener noreferrer" href="' +
    esc(url) +
    '">' +
    ico("user-round") +
    "Gastansicht öffnen" +
    ico("arrow-up-right") +
    "</a>" +
    (state.lan ? '<div id="qr"></div>' : "") +
    "<details " +
    (state.lan ? "open" : "") +
    "><summary>" +
    (state.lan ? "Link teilen" : "Link für diesen Mac") +
    "</summary>" +
    linkField(url) +
    '</details><p class="quiet">Bis ' +
    date(t.expires) +
    " kann jeder mit dem Link die Frage lesen und antworten.</p>" +
    button("Einladung schließen", "close", "plain", "lock")
  );
}
function note(n, i, t) {
  return (
    '<article><div class="bar"><h3>' +
    esc(n.author || "Ohne Namen") +
    "</h3><time>" +
    date(n.posted) +
    "</time></div>" +
    (n.note
      ? "<blockquote>" +
        esc(n.note) +
        "</blockquote>" +
        (t.kind === "portrait" || offer(n.note)
          ? button("Für mein Profil prüfen", "take:" + i, "line", "user-round")
          : button("Rückblick schreiben", "respond", "plain", "pen-line"))
      : "") +
    (n.bridge
      ? '<section class="soft"><p>Vorschlag für eine Vorstellung</p>' +
        connection(n.bridge, t.active, n.id) +
        "</section>"
      : "") +
    "</article>"
  );
}
function detail(t) {
  current = t;
  persist(localStorage, owner + ":seen:" + t.id, t.notes.length);
  nav("post");
  let archived = t.archived;
  show(
    '<div class="split thread ' +
      (!t.notes.length && t.active ? "fresh" : "") +
      '"><section>' +
      back(
        archived ? "Zur Ablage" : "Alle Rückmeldungen",
        archived ? "archiveList" : "inbox",
      ) +
      '<h1 class="quoted">' +
      esc(t.question) +
      "</h1>" +
      echo(t) +
      streamDoor(t) +
      '<div class="stack"><div class="bar"><h2>' +
      (t.notes.length
        ? t.notes.length + (t.notes.length === 1 ? " Antwort" : " Antworten")
        : "Rückmeldungen") +
      "</h2>" +
      button("Aktualisieren", "refresh", "plain", "rotate-ccw") +
      "</div>" +
      (t.notes.length
        ? t.notes.map((n, i) => note(n, i, t)).join("")
        : "<p>" +
          (t.active
            ? "Noch keine Antwort. Lass diese Seite offen, während dein Gast antwortet."
            : "Keine Rückmeldungen.") +
          "</p>") +
      "</div></section><aside>" +
      (archived
        ? "<h2>Abgelegt</h2><p>Die Einladung bleibt auch nach dem Wiederherstellen geschlossen.</p>" +
          button("Wiederherstellen", "restore") +
          button("Endgültig löschen", "purge", "plain danger")
        : (t.active
            ? invite(t)
            : "<h2>Einladung geschlossen</h2><p>Keine neuen Antworten möglich.</p>" +
              button("Noch einmal fragen", "again")) +
          (t.notes.length
            ? '<section class="rule"><h2>Was daraus wurde</h2><p>Dein Rückblick ist für alle sichtbar, die geantwortet und ihren Rücklink behalten haben.</p><label for="outcome">Ein kurzes Update</label><textarea id="outcome" maxlength="600" rows="4" placeholder="Dein Hinweis hat mir geholfen, …">' +
              esc(get("update" + t.id) || t.outcome) +
              "</textarea>" +
              button(
                t.outcome ? "Update ändern" : "Rückblick teilen",
                "outcome",
                "line",
              ) +
              "</section>"
            : "") +
          '<div class="rule">' +
          button("In die Ablage", "archive", "plain", "layers") +
          "</div>") +
      "</aside></div>",
    "Deine Frage",
  );
  if ($("#outcome"))
    $("#outcome").oninput = (e) => set("update" + t.id, e.target.value);
  if ($("#qr")) qr(t.id);
}
async function qr(id) {
  try {
    let r = await api("qr", { id });
    if ($("#qr") && current.id === id && r.img)
      $("#qr").innerHTML =
        '<img width="198" height="198" alt="QR-Code zum Gastzugang" src="' +
        esc(r.img) +
        '">';
  } catch {}
}
function conflict() {
  popup(
    "Zwei Fassungen",
    "<p>Auf diesem Mac gespeichert</p><blockquote>" +
      esc(state.profile.bio || "Leer") +
      "</blockquote><p>In diesem Tab</p><blockquote>" +
      esc(get("bio") || "Leer") +
      '</blockquote><p>Welche Fassung möchtest du weiterbearbeiten? Erst Speichern ändert das Profil.</p><div class="actions">' +
      button("Gespeicherte nehmen", "resolve:saved") +
      button("Meinen Entwurf behalten", "resolve:mine") +
      "</div>",
  );
}
function profile() {
  nav("profil");
  profileRev = state.profile.rev;
  if (get("bioRev") && get("bio").trim() === state.profile.bio) {
    set("bioRev", "");
    set("bio", "");
  }
  let saved = get("bioRev") !== "";
  let text = saved ? get("bio") : state.profile.bio;
  if (saved) profileRev = Number(get("bioRev"));
  const sources = state.threads.filter((t) => !t.archived && t.count);
  show(
    '<div class="narrow"><h1>Mein Profil</h1><p class="lede">Wofür darf man dich anrufen?</p>' +
      hint(
        "Privat. Nur den Text, den du selbst exportierst, kannst du weitergeben.",
      ) +
      '<label for="bio">So möchte ich vorgestellt werden</label><textarea id="bio" class="profile" rows="5" maxlength="1200" placeholder="Frag mich, wenn …">' +
      esc(text) +
      '</textarea><p class="quiet" id="saveState">' +
      (saved
        ? "Ungesicherter Entwurf in diesem Tab"
        : profileRev
          ? "Gespeichert auf diesem Mac"
          : "Noch kein Eintrag") +
      "</p>" +
      err +
      '<div class="actions">' +
      button("Profil speichern", "save", "primary", "check") +
      button("Karte gestalten", "card", "line", "pen-line") +
      button("Export prüfen", "export", "plain", "file-text") +
      "</div>" +
      profileSignals() +
      '<section class="rule"><h2>Was andere in dir sehen</h2><p>Wähle eine Rückmeldung als Ausgangspunkt für deine eigenen Worte.</p>' +
      sources
        .map((t) =>
          row(
            "quote",
            short(t.question),
            t.count + (t.count === 1 ? " Antwort" : " Antworten"),
            "detail:" + t.id,
          ),
        )
        .join("") +
      button("Um ein Fremdbild bitten", "portrait", "line", "user-round") +
      "</section></div>",
    "Mein Profil",
  );
  $("#bio").oninput = (e) => {
    set("bioRev", String(profileRev));
    set("bio", e.target.value);
    $("#saveState").textContent = "Ungesicherter Entwurf in diesem Tab";
  };
  if (saved && profileRev !== state.profile.rev) conflict();
}
async function route() {
  const id = ++routeVersion;
  const [k, v] = location.hash.slice(1).split("/");
  try {
    if (!owner) owner = identity(localStorage, "owner");
    if (k === "fragen" || (!k && !hasStream())) {
      home();
      first = false;
    }
    const data = await api("list");
    if (id !== routeVersion) return;
    state = data;
    if (
      k === "heute" ||
      k === "morgen" ||
      (!k && (hasStream() || data.threads.some((t) => !t.archived)))
    )
      return stream(k === "morgen");
    if (k === "chancen") return opportunities();
    if (!k || k === "fragen") {
      if (!$("header :focus")) nav("fragen");
      return;
    }
    if (k === "entwurf") return draft();
    if (k === "post" || k === "ablage") return inbox(k === "ablage");
    if (k === "profil") return profile();
    if (k === "frage" && valid(v)) {
      const t = await api("detail", { id: v });
      if (id === routeVersion) detail(t);
      return;
    }
    go("fragen");
  } catch (e) {
    if (id !== routeVersion) return;
    nav("");
    show(
      '<div class="narrow"><h1>Kurze Unterbrechung</h1><p>' +
        esc(problem(e)) +
        "</p>" +
        button("Erneut versuchen", "refresh") +
        button("Zu den Fragen", "home", "plain") +
        "</div>",
      "Unterbrechung",
    );
  }
}
function change(action) {
  return api(action, { id: current.id, rev: current.rev });
}
function askConfirm(title, body, act, cta) {
  popup(
    title,
    "<p>" +
      body +
      '</p><div class="actions">' +
      button(cta, act, "primary") +
      button("Abbrechen", "dismiss", "plain") +
      "</div>",
  );
}
bind(async (act, id, target) => {
  if (act.startsWith("s-")) return socialAction(act.slice(2), id, target);
  switch (act) {
    case "home":
      go("fragen");
      break;
    case "inbox":
      go("post");
      break;
    case "settings":
      popup(
        "Deine Daten",
        "<p>Fragen, Antworten und Profil liegen in einer lokalen Datenbank auf diesem Mac. Den Zugang speichert dieser Browser. Wer ihn benutzt, kann deine Inhalte öffnen. Löschen der Browserdaten trennt den Zugang.</p><p>Deine Rohnotiz bleibt im aktuellen Tab. Die Frage entsteht durch lokale Textregeln, ohne externe KI. Es gibt keinen automatischen Versand. Themen, Beiträge zu Beispielgeschichten und gemerkte Projekte bleiben in diesem Browser. Du kannst sie im Stream unter „So entsteht dein Stream“ zurücksetzen.</p><p>Im Gastmodus bleibt ein Wechsel zu anderen Tabs möglich. Gib das Gerät nur einer vertrauten Person.</p>" +
          button("Private Notiz verwerfen", "clear", "line", "trash-2") +
          button("Ablage öffnen", "archiveList", "plain"),
      );
      break;
    case "clear":
      set("old", "");
      set("thought", "");
      set("proposal", "");
      dialog.close();
      go("fragen");
      break;
    case "example": {
      const el = $("#thought");
      if (el.value) set("old", el.value);
      el.value = el.value ? "" : example;
      el.dispatchEvent(new Event("input"));
      el.focus();
      if (!el.value) {
        $(".hint").innerHTML = button(
          "Leeren rückgängig machen",
          "undo",
          "plain",
          "rotate-ccw",
        );
      }
      break;
    }
    case "undo":
      set("thought", get("old"));
      set("old", "");
      home();
      break;
    case "form":
      if (!$("#thought").value.trim()) {
        $("#thought").focus();
        $(".hero .hint").innerHTML =
          "Schreib einen Gedanken auf oder nutze das Beispiel.";
        return;
      }
      start("help");
      break;
    case "portrait":
    case "intro":
      start(act);
      break;
    case "pick": {
      const q = parts().filter((s) => s.endsWith("?") && s.length <= 600)[+id];
      if (draftText !== original) {
        askConfirm(
          "Text ersetzen?",
          "Deine Bearbeitung wird durch die ausgewählte Frage ersetzt.",
          "usePick:" + id,
          "Frage einsetzen",
        );
        break;
      }
      draftText = original = q;
      mode = -1;
      saveDraft();
      draft();
      $("#draft").focus();
      break;
    }
    case "usePick":
      draftText = original = parts().filter(
        (s) => s.endsWith("?") && s.length <= 600,
      )[+id];
      mode = -1;
      saveDraft();
      draft();
      $("#draft").focus();
      break;
    case "prefix": {
      const line = parts()[0];
      if (draftText.startsWith(line)) {
        notify("Dieser Satz steht bereits im Entwurf.");
        break;
      }
      const next = line + " " + draftText;
      if (next.length > 600)
        throw Error(
          "Das ergibt mehr als 600 Zeichen. Bitte kürze deinen Entwurf.",
        );
      draftText = next;
      saveDraft();
      draft();
      $("#draft").focus();
      break;
    }
    case "mode":
      if (+id === mode) break;
      if (draftText !== original) {
        askConfirm(
          "Text ersetzen?",
          "Deine Bearbeitung wird durch den neuen Vorschlag ersetzt.",
          "replace:" + id,
          "Vorschlag wechseln",
        );
        break;
      }
    case "replace":
      mode = +id;
      draftText = original = suggestion();
      saveDraft();
      draft();
      break;
    case "preview":
      popup(
        "So sieht dein Gast die Frage",
        "<blockquote>" +
          esc(readField("#draft")) +
          "</blockquote><p>Dein Gast kann antworten oder jemanden vorschlagen. Nur deine Frage ist sichtbar.</p>" +
          button("Zurück zum Entwurf", "dismiss"),
      );
      break;
    case "pass":
    case "create": {
      let q = readField("#draft");
      if (window.inFlight) return;
      window.inFlight = true;
      let t;
      try {
        t = await api("create", { id: draftId, kind, question: q });
      } finally {
        window.inFlight = false;
      }
      seedFromQuestion({
        ...t,
        question: kind === "help" ? get("thought") || q : q,
      });
      set("proposal", "");
      if (kind === "help") {
        set("thought", "");
        set("old", "");
      }
      if (act === "pass") {
        history.replaceState(null, "", "#frage/" + t.id);
        location.assign(state.guest + "#f/" + t.id + "/hand");
      } else go("frage/" + t.id);
      break;
    }
    case "refresh":
      await route();
      break;
    case "detail":
      go("frage/" + id);
      break;
    case "archiveList":
      go("ablage");
      break;
    case "again":
      kind = current.kind;
      draftId = random();
      mode = 0;
      draftText = original = current.question;
      saveDraft();
      go("entwurf");
      break;
    case "close":
    case "archive":
      askConfirm(
        act === "archive" ? "Frage ablegen?" : "Einladung schließen?",
        "Der Link und offene Vorstellungen werden endgültig geschlossen. Deine bisherigen Antworten bleiben erhalten.",
        "confirmed:" + act,
        act === "archive" ? "Ablegen" : "Link schließen",
      );
      break;
    case "purge":
      askConfirm(
        "Endgültig löschen?",
        "Frage, Antworten und Vorstellungen werden unwiderruflich entfernt. Dein eigener Profiltext bleibt erhalten.",
        "confirmed:purge",
        "Endgültig löschen",
      );
      break;
    case "confirmed":
      await change(id);
      dialog.close();
      if (id === "purge") go("ablage");
      else if (id === "archive") {
        go("ablage");
      } else await route();
      break;
    case "restore":
      await change("restore");
      await route();
      break;
    case "outcome": {
      const value = $("#outcome").value.trim();
      if (!current.outcome && !value) readField("#outcome");
      current = {
        ...current,
        ...(await api("outcome", {
          id: current.id,
          rev: current.rev,
          outcome: value,
        })),
      };
      set("update" + current.id, "");
      notify(
        value ? "Rückblick für deine Gäste verfügbar." : "Rückblick entfernt.",
      );
      break;
    }
    case "respond":
      $("#outcome")?.focus();
      break;
    case "take": {
      const n = current.notes[+id];
      popup(
        "Was davon passt zu dir?",
        "<p>" +
          esc(n.author || "Ein Gast") +
          " hat geschrieben</p><blockquote>" +
          esc(n.note) +
          '</blockquote><label for="mine">Wem hilfst du in welcher Situation? Was ist danach geklärt?</label><textarea id="mine" rows="4" maxlength="600" placeholder="Frag mich, wenn …">' +
          esc(offer(n.note)) +
          "</textarea>" +
          (offer(n.note)
            ? hint(
                "Ein Formulierungsvorschlag zum Zitat. Prüfe, ob er zu dir passt.",
                "feather",
              )
            : "") +
          '<p class="quiet">Das Zitat und der Name bleiben außerhalb deines Profils.</p>' +
          primary("In den Profilentwurf", "add"),
      );
      break;
    }
    case "add": {
      let text = [
        get("bioRev") ? get("bio") : state.profile.bio,
        readField("#mine"),
      ]
        .filter(Boolean)
        .join("\n\n");
      if (text.length > 1200)
        throw Error(
          "Das Profil hat Platz für 1.200 Zeichen. Bitte kürze deinen Satz.",
        );
      if (!get("bioRev")) set("bioRev", String(state.profile.rev));
      set("bio", text);
      go("profil");
      break;
    }
    case "resolve":
      if (id === "saved") {
        set("bio", "");
        set("bioRev", "");
      } else {
        set("bioRev", String(state.profile.rev));
      }
      profile();
      break;
    case "save": {
      const userBio = $("#bio").value.trim();
      let result;
      try {
        result = await api("profile", { bio: userBio, rev: profileRev });
      } catch (e) {
        if (e.status !== 409) throw e;
        state = await api("list");
        conflict();
        break;
      }
      state.profile = result;
      profileRev = result.rev;
      set("bio", "");
      set("bioRev", "");
      $("#saveState").textContent = "Gespeichert auf diesem Mac";
      notify("Privates Profil gespeichert.");
      break;
    }
    case "card":
      await card();
      break;
    case "another": {
      const last = state.threads.find(
        (t) => !t.archived && t.kind === "portrait" && t.active,
      );
      if (!last) {
        start("portrait");
        break;
      }
      dialog.close();
      go("frage/" + last.id);
      break;
    }
    case "png":
      await imageFile();
      break;
    case "export":
      popup(
        "Das steht in der Textdatei",
        '<blockquote id="exported">' +
          esc(readField("#bio")) +
          "</blockquote>" +
          primary("Textdatei laden", "download"),
      );
      break;
    case "download": {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([$("#exported").textContent], {
          type: "text/plain;charset=utf-8",
        }),
      );
      a.download = "Mein-Mesh-Profil.txt";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      dialog.close();
      break;
    }
    case "yes":
      consent(id);
      break;
    case "decline":
      decline(id);
      break;
    case "agree":
    case "stop":
      await api("decide", {
        id: current.id,
        noteId: id,
        yes: act === "agree",
        contact: act === "agree" ? readField("#contact") : "",
      });
      await route();
      break;
  }
});
window.addEventListener("hashchange", route);
window.addEventListener("pageshow", (e) => {
  if (e.persisted) route();
});
async function update() {
  if (document.hidden || dialog.open || !owner || !state) return;
  const hash = location.hash;
  try {
    const data = await api("list");
    if (hash !== location.hash || dialog.open) return;
    if ($("#stream-page")) {
      streamChanges(data);
      return;
    }
    const t = data.threads.find((t) => hash === "#frage/" + t.id);
    if (
      t &&
      t.rev !== current?.rev &&
      !$("#outcome")?.matches(":focus") &&
      !get("update" + t.id)
    ) {
      await route();
      return;
    }
    if (
      hash === "#post" &&
      !$("#find") &&
      JSON.stringify(state.threads) !== JSON.stringify(data.threads)
    ) {
      await route();
      return;
    }
    if (!hash || hash === "#fragen") {
      const changed =
        JSON.stringify(state.threads) !== JSON.stringify(data.threads);
      state = data;
      if (changed && !$("header :focus")) nav("fragen");
    }
  } catch {}
}
window.addEventListener("focus", update);
document.addEventListener("visibilitychange", update);
setInterval(() => {
  if (
    $("#stream-page") ||
    location.hash.startsWith("#frage/") ||
    location.hash === "#post"
  )
    update();
}, 7000);
route();
