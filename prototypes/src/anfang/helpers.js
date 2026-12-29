const $ = (id) => document.getElementById(id),
  modal = $("dialog");
const esc = (t) =>
  String(t ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const ic = (k) =>
  '<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
  (icons[k] || icons.leaf) +
  "</svg>";
const btn = (label, fn, cls = "btn", icon = "") =>
  "<button " +
  (cls.includes("action last")
    ? 'aria-label="' +
      (cls.includes("on") ? "Nicht mehr folgen" : "Folgen") +
      '" '
    : "") +
  'class="' +
  cls +
  '" type="button" onclick="' +
  esc(fn) +
  '">' +
  (icon ? ic(icon) : "") +
  label +
  "</button>";
const ib = (name, fn, label, cls = "") =>
  '<button type="button" class="bare ' +
  cls +
  '" aria-label="' +
  esc(label) +
  '" title="' +
  esc(label) +
  '" onclick="' +
  esc(fn) +
  '">' +
  ic(name) +
  "</button>";
const link = (t, f) => btn(t + ic("arrow-right"), f, "link");
const tag = (t, i = "lock", c = "") =>
  '<span class="tag ' + c + '">' + ic(i) + t + "</span>";
const people = [
  [
    "Lena Vogt",
    "Produktdesignerin in Hamburg",
    "Ich bastle an Dingen, die im Alltag meiner Eltern funktionieren sollen. Mein Vater ist ein geduldiger Tester. Meine Mutter sagt sofort, was fehlt.",
    "#f8c99e",
    "#f2b188",
    "#78372b",
    "#328672",
  ],
  [
    "Simon Weber",
    "Dein Profil",
    "Ich übersetze Ideen in Prototypen. Gerade interessiert mich, wie aus Daten, zugänglicher Gestaltung und KI hilfreiche Produkte werden.",
    "#d5d4fb",
    "#f4bd97",
    "#452e26",
    "#1f6c55",
  ],
  [
    "Mira Hahn",
    "Leitet eine offene Werkstatt",
    "Mich beschäftigt, warum so viele Menschen zwar bei uns vorbeigehen, aber nicht hereinkommen.",
    "#f2caec",
    "#af6446",
    "#312128",
    "#fa8b56",
  ],
  [
    "Jonas Lenz",
    "Berufsschullehrer",
    "Ich möchte, dass Ideen aus dem Unterricht tatsächlich in unserer Nachbarschaft ankommen.",
    "#bae6f2",
    "#e1a47d",
    "#342923",
    "#474aa6",
  ],
  [
    "Ruth Ebert",
    "Übersetzerin",
    "Ich arbeite seit 19 Jahren zwischen zwei Sprachen. Gerade suche ich nach einer neuen Form für diese Arbeit.",
    "#ffe7a9",
    "#f6bd92",
    "#e9e9ee",
    "#155e57",
  ],
  [
    "Samir Adler",
    "Stadtteilküche",
    "Bei mir treffen sich Menschen, die sonst aneinander vorbeilaufen. Ich sammle ihre Rezepte.",
    "#b6e2d3",
    "#bd7752",
    "#2e2527",
    "#ea7742",
  ],
  [
    "Nora Brandt",
    "Statistikerin",
    "Ich begleite Teams dabei, Versuche zu planen und Vorhersagen kritisch zu prüfen. Am liebsten arbeite ich an einer klar abgegrenzten Frage.",
    "#d1dff6",
    "#d88661",
    "#312838",
    "#7663b9",
  ],
  [
    "Finn Wilhelm",
    "Musikpädagoge",
    "Ich sammle Geräusche aus meinem Viertel. Am liebsten mit anderen.",
    "#fce0a7",
    "#b56b42",
    "#382729",
    "#424686",
  ],
];
const ava = (i, n = 42) =>
  '<span class="ava" style="--a:' +
  n +
  'px">' +
  (i < 0 ? ic("shield-check") : face(i)) +
  "</span>";
function logo() {
  return (
    '<button class="brand" onclick="home()" aria-label="Mesh Startseite"><svg viewBox="0 0 48 42" fill="none" stroke-linecap="round" stroke-width="3.5">' +
    [0, 1, 2]
      .map(
        (n) =>
          '<path d="M3 ' +
          (26 + n * 5) +
          " C12 " +
          (-3 + n * 5) +
          " 18 " +
          (-3 + n * 5) +
          " 25 " +
          (17 + n * 5) +
          " S39 " +
          (37 + n * 5) +
          " 45 " +
          (7 + n * 5) +
          '" stroke="' +
          ["#08735a", "#148971", "#7562b7"][n] +
          '"/>',
      )
      .join("") +
    "</svg><span>mesh</span></button>"
  );
}
function popup(t, body) {
  clearToast();
  modal.innerHTML =
    '<div class="dhead split"><h2 id="modalHeading">' +
    t +
    "</h2>" +
    ib("x", "modal.close()", "Schließen") +
    '</div><div class="inner">' +
    body +
    "</div>";
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
modal.onclick = (e) => {
  if (e.target === modal) {
    let r = modal.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      modal.close();
  }
};
function clearToast() {
  clearTimeout(timer);
  $("toast").innerHTML = "";
}
function toast(t, b = "") {
  clearToast();
  $("toast").innerHTML =
    "<span>" + t + "</span>" + b + ib("x", "clearToast()", "Hinweis schließen");
  timer = setTimeout(clearToast, 6500);
}
