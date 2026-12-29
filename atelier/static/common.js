"use strict";
const $ = (q) => document.querySelector(q),
  main = $("main"),
  dialog = $("dialog");
const esc = (v) =>
  String(v ?? "").replace(
    /[<>"'&]/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const ico = (name) =>
  name
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      icons[name] +
      "</svg>"
    : "";
const button = (text, action, cl = "line", icon = "", suffix = "") =>
  '<button type="button" class="' +
  cl +
  '" data-act="' +
  action +
  '">' +
  ico(icon) +
  text +
  ico(suffix) +
  "</button>";
const primary = (text, act) => button(text, act, "primary", "", "arrow-right");
const back = (text, act) => button(text, act, "plain back", "arrow-left");
const hint = (text, icon = "lock") =>
  '<p class="hint">' + ico(icon) + "<span>" + text + "</span></p>";
const brand = '<img src="/mark.svg" alt="" width="50" height="32">mesh';
const art =
  '<picture class="art"><source media="(max-width:850px)" srcset="/klein.webp"><img alt="" width="1536" height="1024" src="/faden.webp"></picture>';
const date = (t) =>
  new Date(t * 1000).toLocaleDateString("de-DE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const err = '<p class="error" role="alert"></p>';
const random = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(24)), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
const valid = (s) => /^[a-f0-9]{48}$/.test(s);
const persist = (store, k, v) => {
  store.setItem("mesh:" + k, v);
  return v;
};
const recall = (store, k) => store.getItem("mesh:" + k) || "";
const identity = (store, k) => {
  const a = recall(store, k);
  return valid(a) ? a : persist(store, k, random());
};
let toastTimer;
function notify(msg) {
  clearTimeout(toastTimer);
  $(".notice").textContent = msg;
  toastTimer = setTimeout(() => ($(".notice").textContent = ""), 4700);
}
function fail(msg) {
  const ref = dialog.open ? dialog : main;
  let el = ref.querySelector(".error");
  if (!el) {
    el = document.createElement("p");
    el.setAttribute("role", "alert");
    el.className = "error";
    ref.prepend(el);
  }
  el.textContent = msg;
  el.scrollIntoView({ block: "nearest" });
}
function show(html, title, focus = true) {
  dialog.close();
  main.innerHTML = html;
  document.title = "Mesh · " + title;
  window.scrollTo(0, 0);
  const h = $("h1");
  if (focus && h) {
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
  }
}
function popup(title, body) {
  dialog.innerHTML =
    '<h2 id="modal">' +
    title +
    '</h2><button class="close" data-act="dismiss" aria-label="Schließen">' +
    ico("x") +
    "</button>" +
    body +
    err;
  if (!dialog.open) dialog.showModal();
}
function problem(e) {
  return e.name === "QuotaExceededError" || e.name === "SecurityError"
    ? "Dein Browser blockiert die Ablage. Erlaube Website-Daten und lade neu."
    : e.message || "Bitte versuche es noch einmal.";
}
async function request(payload) {
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 6500);
  try {
    const res = await fetch("/api", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const data = await res.json();
    if (!res.ok)
      throw Object.assign(
        new Error(data.error || "Bitte lade die Seite neu."),
        { status: res.status },
      );
    return data;
  } catch (e) {
    if (e.status) throw e;
    throw new Error(
      "Mesh ist gerade nicht erreichbar. Starte den lokalen Dienst und versuche es erneut. Der Stand ist unbestätigt.",
    );
  } finally {
    clearTimeout(timer);
  }
}
function linkField(url) {
  return (
    '<label for="link">Persönlicher Link</label><input id="link" class="linkbox" readonly value="' +
    esc(url) +
    '">' +
    button("Link kopieren", "copy", "plain", "share-2")
  );
}
async function copy(el) {
  try {
    await navigator.clipboard.writeText(el.value);
    notify("In die Zwischenablage kopiert.");
  } catch {
    el.focus();
    el.select();
    fail("Bitte kopiere den markierten Text selbst.");
  }
}
function bind(handler) {
  document.addEventListener("click", async (e) => {
    const target = e.target.closest("button[data-act]");
    if (!target || target.disabled) return;
    const [act, id] = target.dataset.act.split(":");
    if (act === "dismiss") {
      dialog.close();
      return;
    }
    const error = (dialog.open ? dialog : main).querySelector(".error");
    if (error) error.textContent = "";
    target.disabled = true;
    try {
      if (act === "copy") await copy($("#link"));
      else await handler(act, id, target);
    } catch (e) {
      fail(problem(e));
    } finally {
      target.disabled = false;
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.isComposing) return;
    if (
      e.key === "Enter" &&
      (e.metaKey || e.ctrlKey) &&
      e.target.tagName === "TEXTAREA"
    ) {
      let b = (dialog.open ? dialog : main).querySelector("button.primary");
      if (b) {
        e.preventDefault();
        b.click();
      }
    }
  });
}
const topics = [
  "Fahrräder reparieren · Hilfe mit Ersatzteilen",
  "Einen Raum für ein Vorhaben finden",
  "Eine App auf Verständlichkeit prüfen",
  "Einen barrierefreien Weg beurteilen",
  "Eine Prognose fachlich prüfen",
  "Gemeinsam einen Kurs vorbereiten",
  "Über einen Berufswechsel sprechen",
  "Einen Text gegenlesen",
  "Ein Gerät im Alltag testen",
  "Etwas ausprobieren",
  "Erfahrungen austauschen",
  "Fachlich mitdenken",
  "Zusammenarbeiten",
];
function connection(b, active, id = "") {
  if (b.status === "open")
    return (
      "<h3>Ihr habt beide Ja gesagt.</h3><p>So erreichst du die andere Person</p><blockquote>" +
      esc(b.other) +
      "</blockquote>"
    );
  if (b.status === "closed" || !active)
    return "<p>Diese Vorstellung ist beendet. Es wurden keine Kontaktdaten ausgetauscht.</p>";
  return (
    "<h3>" +
    esc(b.topic) +
    "</h3>" +
    (b.status === "accepted"
      ? "<p>Deine Zusage steht. Sobald ihr beide zugestimmt habt, siehst du hier den Kontakt.</p>" +
        button("Zusage zurückziehen", "decline:" + id, "plain")
      : '<p>Möchtest du vorgestellt werden? Ihr seht eure Kontaktdaten erst nach zwei Zusagen.</p><div class="actions">' +
        primary("Ja, Kontakt angeben", "yes:" + id) +
        button("Nein, danke", "decline:" + id, "plain") +
        "</div>")
  );
}
function consent(id) {
  popup(
    "Wie erreicht man dich?",
    '<p>Nur dein Eintrag unten geht an die andere Person, sobald ihr beide zustimmt. Eine weitere Weitergabe lässt sich dann nicht zurückholen.</p><label for="contact">Name und Kontaktweg</label><input id="contact" maxlength="160" placeholder="Vorname, E-Mail oder Messenger"><div class="actions">' +
      primary("Zustimmen", "agree:" + id) +
      button("Zurück", "dismiss", "plain") +
      "</div>",
  );
  $("#contact").focus();
}
function decline(id) {
  popup(
    "Vorstellung beenden?",
    '<p>Es wird kein Grund angezeigt. Die Anfrage lässt sich danach nicht wieder öffnen.</p><div class="actions">' +
      button("Vorstellung beenden", "stop:" + id, "primary") +
      button("Abbrechen", "dismiss", "plain") +
      "</div>",
  );
}
function readField(sel) {
  let el = $(sel);
  if (!el.value.trim()) {
    el.focus();
    throw new Error("Bitte fülle das Feld aus.");
  }
  return el.value.trim();
}
$(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView({block:"start"});
});
