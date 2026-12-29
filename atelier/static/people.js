"use strict";
const people = [
  [
    "Jana",
    "Hamburg",
    "Produktgestaltung",
    "#f3c79c",
    "#ffca98",
    "#532e24",
    "#16664a",
  ],
  ["Kurt", "Lübeck", "Orgelbau", "#c2daca", "#edb78a", "#fcf0cf", "#185d52"],
  ["Leila", "Köln", "Datenanalyse", "#f7d99d", "#d49362", "#282526", "#a93920"],
  ["Finn", "Bremen", "Schulradio", "#c9dee1", "#e7b488", "#6a402b", "#a74126"],
  [
    "Nora",
    "Leipzig",
    "Offene Werkstatt",
    "#e6dec6",
    "#f4bd8c",
    "#834828",
    "#225945",
  ],
  ["Ben", "Wien", "Berufswechsel", "#f2d6c6", "#a86343", "#3b2724", "#29455a"],
  ["Mira", "Kiel", "Ergotherapie", "#f9d79c", "#e4a77b", "#6f402a", "#0d5c4a"],
  [
    "Malik",
    "Berlin",
    "Stadtplanung",
    "#c0daca",
    "#975437",
    "#27221f",
    "#943717",
  ],
  [
    "Tessa",
    "Hannover",
    "Redaktion",
    "#ffe0c4",
    "#f0b887",
    "#9d512d",
    "#205448",
  ],
];
function face(ix) {
  let i = ix % 6;
  const [, , , bg, skin, hair, shirt] = people[ix],
    glasses = [1, 4, 5].includes(i),
    long = [0, 2, 4].includes(i);
  const cut = [
    "M23 38Q22 10 43 15Q61 17 58 38Q47 31 44 24Q39 34 23 38",
    "M23 36Q19 27 23 21L19 18Q27 18 33 12L33 16Q49 8 56 21Q61 25 57 38L51 27Q35 33 29 28Z",
    "M22 38Q16 16 40 14Q65 15 57 38L54 28Q46 32 41 25Q36 33 26 31Z",
    "M23 39Q14 19 35 15Q55 9 58 30L55 37L52 26L26 30Z",
    "M23 40Q16 27 21 21Q29 8 48 13Q63 16 57 37L48 25Q36 35 26 32Z",
    "M23 39Q15 11 42 13Q66 15 57 40L53 28Q32 26 25 30Z",
  ][i];
  return (
    '<svg class="headshot" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="40" fill="' +
    bg +
    '"/>' +
    (long
      ? '<path fill="' +
        hair +
        '" d="M15 61Q14 39 19 25Q28 4 50 14Q64 17 64 42L68 62Z"/>'
      : "") +
    (i === 0 ? '<circle cx="50" cy="14" r="11" fill="' + hair + '"/>' : "") +
    (i === 2
      ? '<path fill="' +
        hair +
        '" d="M16 52Q1 40 15 29Q9 13 27 14Q36 -1 49 12Q66 7 65 24Q80 37 64 48V58H16Z"/>'
      : "") +
    '<path d="M7 84Q10 59 39 59Q69 59 73 84" fill="' +
    shirt +
    '"/><path fill="' +
    skin +
    '" d="M34 50H46V63Q40 72 34 63Z"/><g fill="' +
    skin +
    '"><circle cx="24" cy="41" r="5"/><circle cx="56" cy="41" r="5"/><rect x="23" y="19" width="34" height="40" rx="17"/></g><path fill="' +
    hair +
    '" d="' +
    cut +
    '"/>' +
    (i === 5
      ? '<path d="M24 42Q28 50 41 49Q52 49 56 42Q54 61 40 61Q25 59 24 42" fill="' +
        hair +
        '"/>'
      : "") +
    '<g stroke="#3b2927" fill="none" stroke-linecap="round" stroke-width="1.4"><path d="M30 35q2-1 5 0M45 35q2-1 5 0M39 40l-1 5h2"/><path stroke-width="2.6" d="M33 40v1M47 40v1"/><path stroke="' +
    (i === 5 ? "white" : "#613128") +
    '" d="M36 50q4 4 8-1"/>' +
    (glasses
      ? '<circle cx="32.5" cy="40" r="6"/><circle cx="47.5" cy="40" r="6"/><path d="M38.5 39h3"/>'
      : "") +
    "</g></svg>"
  );
}
