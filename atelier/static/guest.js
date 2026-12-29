"use strict";
document.body.classList.add("guest");
$("header").innerHTML =
  '<span class="brand">' +
  brand +
  '</span><span class="end tag">' +
  ico("lock") +
  "Gastansicht</span>";
const [view, id, receipt, returnMode] = location.hash.slice(1).split("/");
let noteId,
  receiver,
  intro = false,
  busy = false;
const get = (k) => recall(sessionStorage, k + id),
  set = (k, v) => persist(sessionStorage, k + id, v);
const call = (action, args = {}) => request({ action, id, ...args });
const join = (action, args = {}) =>
  request({ action, ticket: id, receiver, ...args });
const page = (html, title = "Eine Frage für dich") =>
  show('<div class="narrow">' + html + err + "</div>", title);
const introFields = () =>
  '<div class="soft"><h3>Eine Brücke bauen</h3><p>Du erhältst einen zweiten Link zum Weitergeben. Er enthält nur einen Anlass. Frage die Person vorher, ob sie den Link möchte.</p><label for="topic">Was könnte die beiden verbinden?</label><select id="topic">' +
  topics.map((v) => "<option>" + v + "</option>").join("") +
  '</select><p class="quiet">Keine Namen oder Kontaktdaten anderer eintragen. Du erhältst keinen Einblick in die Entscheidungen.</p>' +
  button("Ohne Vorstellung weiter", "cancelIntro", "plain") +
  "</div>";
function form(t) {
  page(
    '<h1 class="quoted">' +
      esc(t.question) +
      '</h1><p class="lede">Ein paar ehrliche Worte genügen. Nur die Person, die dich gefragt hat, sieht deine Antwort.</p><label for="reply">Deine Antwort</label><textarea id="reply" rows="4" maxlength="800" placeholder="' +
      (t.kind === "portrait"
        ? "Ich würde dich anrufen, wenn …"
        : "Mein erster Gedanke ist …") +
      '">' +
      esc(get("reply")) +
      '</textarea><label for="author">Dein Vorname (freiwillig)</label><input id="author" autocomplete="off" maxlength="48" value="' +
      esc(get("author")) +
      '"><div class="actions">' +
      primary("Antwort prüfen", "check") +
      '</div><div id="intro"></div>' +
      hint("Kein Konto nötig. Entwürfe bleiben in diesem Tab."),
  );
  for (const k of ["reply", "author"])
    $("#" + k).oninput = (e) => set(k, e.target.value);
  setIntro(!!get("topic"));
  if (receipt === "hand")
    main
      .querySelector(".narrow")
      .insertAdjacentHTML(
        "beforeend",
        button("Ohne Antwort zurückgeben", "return", "plain"),
      );
}
function setIntro(v) {
  intro = v;
  $("#intro").innerHTML = v
    ? introFields()
    : '<div class="actions">' +
      button("Ich kenne jemanden", "introduce", "line", "users") +
      "</div>";
  if (v) {
    $("#topic").value =
      get("topic") || topics.find((t) => t === "Erfahrungen austauschen");
    $("#topic").onchange = (e) => set("topic", e.target.value);
    set("topic", $("#topic").value);
  } else set("topic", "");
}
async function thank() {
  const r = await call("receipt", { noteId: receipt });
  const handoff = r.ticket
    ? '<div class="soft"><h2>Dein zweiter Link</h2><p>' +
      (location.hostname === "127.0.0.1"
        ? "Dieser Link funktioniert nur auf diesem Mac. Öffne ihn für die dritte Person, wenn sie bei dir ist."
        : "Gib ihn nur der Person, an die du gedacht hast.") +
      " Wer zuerst annimmt, erhält den Platz. Diese Person sieht nur den Anlass und entscheidet selbst.</p>" +
      linkField(location.origin + "/#b/" + r.ticket) +
      '<a href="#b/' +
      r.ticket +
      '" target="_blank" rel="noopener" class="btn line">Einladung öffnen ' +
      ico("arrow-up-right") +
      "</a></div>"
    : r.introduced
      ? "<p>Für die Vorstellung ist kein neuer Link verfügbar.</p>"
      : "";
  page(
    '<div class="center">' +
      art +
      "<h1>Deine Antwort ist da.</h1><p>" +
      (r.ticket
        ? "Gib zuerst die zweite Einladung weiter."
        : "Du kannst das Gerät jetzt zurückgeben.") +
      "</p>" +
      (returnMode === "hand" && !r.ticket
        ? primary("Zurück zur eigenen Frage", "return")
        : "") +
      "</div>" +
      handoff +
      (returnMode === "hand" && r.ticket
        ? button("Zurück zur eigenen Frage", "return")
        : "") +
      '<div class="rule"><h2>Was daraus wurde</h2>' +
      (r.outcome
        ? "<blockquote>" + esc(r.outcome) + "</blockquote>"
        : "<p>" +
          (location.hostname === "127.0.0.1"
            ? "Der Rückblick ist auf diesem Mac über diese Seite abrufbar. Auf einem geliehenen Gerät kannst du die Person auch später direkt fragen."
            : "Speichere diese Seite als Lesezeichen. Hier siehst du später, was dein Hinweis bewirkt hat.") +
          "</p>") +
      button("Nachsehen", "refresh", "plain", "rotate-ccw") +
      "</div>",
    "Antwort eingegangen",
  );
}
async function bridgeView() {
  const r = await join("status");
  page(
    '<h1>Jemand hat an dich gedacht.</h1><p>Eine vertraute Person würde dich gern vorstellen. Vor dem beidseitigen Ja bleibt es bei diesem Anlass.</p><div class="soft">' +
      (!r.claimed && r.bridge.status !== "closed"
        ? "<h2>" +
          esc(r.bridge.topic) +
          "</h2><p>Öffne die Anfrage nur, wenn der Link für dich bestimmt ist. Danach gehört sie zu diesem Browser. Das ist noch keine Zusage.</p>" +
          primary("Anfrage öffnen", "join")
        : connection(r.bridge, r.active)) +
      "</div>" +
      button("Aktualisieren", "refresh", "plain", "rotate-ccw") +
      hint("Bewahre diesen Link auf und öffne ihn im selben Browser wieder."),
  );
}
async function render() {
  try {
    if (!valid(id))
      throw Error("Bitte öffne den vollständigen Link, den du erhalten hast.");
    if (view === "f") {
      noteId = identity(sessionStorage, "note" + id);
      if (get("sent") === noteId) {
        location.replace(
          "#r/" + id + "/" + noteId + (receipt === "hand" ? "/hand" : ""),
        );
        return;
      }
      form(await call("read"));
    } else if (view === "r" && valid(receipt)) await thank();
    else if (view === "b") {
      receiver = identity(localStorage, "receiver" + id);
      await bridgeView();
    } else throw Error("Bitte öffne eine gültige Einladung.");
  } catch (e) {
    page(
      "<h1>Frage nicht verfügbar</h1><p>" +
        esc(problem(e)) +
        "</p>" +
        button("Erneut versuchen", "refresh"),
    );
  }
}
bind(async (act) => {
  switch (act) {
    case "return":
      location.replace(
        "http://127.0.0.1:" + (Number(location.port) - 1) + "/#frage/" + id,
      );
      break;
    case "refresh":
      await render();
      break;
    case "introduce":
      setIntro(true);
      $("#topic").focus();
      break;
    case "cancelIntro":
      setIntro(false);
      $("[data-act=introduce]").focus();
      break;
    case "check": {
      const note = intro ? $("#reply").value.trim() : readField("#reply");
      popup(
        "Das geht zurück",
        "<p>Von " +
          esc($("#author").value.trim() || "dir, ohne Namen") +
          "</p><blockquote>" +
          esc(note) +
          "</blockquote>" +
          (intro
            ? "<p>Vorschlag für eine Vorstellung · " +
              esc($("#topic").value) +
              "</p>"
            : "") +
          '<p>Nach der Freigabe kannst du diese Antwort nicht mehr ändern.</p><div class="actions">' +
          primary("Antwort freigeben", "send") +
          button("Bearbeiten", "dismiss", "plain") +
          "</div>",
      );
      break;
    }
    case "send":
      if (!busy) {
        busy = true;
        try {
          await call("reply", {
            noteId,
            author: $("#author").value,
            note: $("#reply").value,
            topic: intro ? $("#topic").value : "",
          });
          for (const k of ["reply", "author", "topic"]) set(k, "");
          set("sent", noteId);
          location.replace(
            "#r/" + id + "/" + noteId + (receipt === "hand" ? "/hand" : ""),
          );
        } finally {
          busy = false;
        }
      }
      break;
    case "join":
      await join("join");
      await bridgeView();
      break;
    case "yes":
      consent("");
      break;
    case "decline":
      decline("");
      break;
    case "agree":
    case "stop":
      await join("decide", {
        yes: act === "agree",
        contact: act === "agree" ? readField("#contact") : "",
      });
      await bridgeView();
      break;
  }
});
window.addEventListener("hashchange", () => location.reload());
render();
