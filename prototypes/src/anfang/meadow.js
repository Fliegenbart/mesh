function meadow(level = 0) {
  let seed = 732,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const line = (d, c, w = 1, o = 1) =>
    '<path d="' +
    d +
    '" stroke="' +
    c +
    '" stroke-width="' +
    w +
    '" opacity="' +
    o +
    '" fill="none" stroke-linecap="round"/>';
  function tree(x, y, h, c) {
    let res = '<path d="M-1 0L0 -100L1 0Z" fill="' + c + '"/>';
    for (let i = 0; i < 32; i++) {
      let n = rand() * 6,
        l = 5 + i * 2.35,
        w = (2 + i * 0.45) * (0.55 + rand() * 0.65);
      res +=
        '<path d="M0 ' +
        (-100 + l - 4) +
        "l" +
        w +
        " " +
        (5 + n) +
        " -" +
        w * 0.68 +
        " -2 1 4 -" +
        w * 0.4 +
        " -3 -" +
        w * 0.97 +
        ' 1 3 -3 -5 1Z" fill="' +
        c +
        '"/>';
    }
    return (
      '<g transform="translate(' +
      x +
      " " +
      y +
      ") scale(" +
      h / 100 +
      ')">' +
      res +
      "</g>"
    );
  }
  let forest = "",
    stalks = "",
    sky = "",
    paths = "",
    birds = "";
  for (let i = 0; i < 78; i++) {
    const x = rand() * 640,
      y = 425 + 36 * Math.sin((x - 180) / 89);
    forest += tree(x, y, 18 + rand() * 53, "#426e66");
  }
  for (let i = 0; i < 19; i++) {
    const x = i < 10 ? rand() * 145 : 493 + rand() * 154;
    forest += tree(x, 501 + rand() * 32, 48 + rand() * 140, "#26594e");
  }
  for (let i = 0; i < 290; i++) {
    let x = rand() * 650,
      y = 612 + rand() * 136 - 60 * Math.pow((x - 310) / 310, 2),
      h = 10 + rand() * 39,
      xx = x + rand() * 28 - 14;
    stalks += line(
      "M" +
        x +
        " " +
        y +
        "Q" +
        x +
        " " +
        (y - h / 2) +
        " " +
        xx +
        " " +
        (y - h),
      ["#386c53", "#082e2a", "#608453"][i % 3],
      1 + rand() * 2,
    );
    if (i % 4 === 0)
      stalks +=
        '<ellipse cx="' +
        xx +
        '" cy="' +
        (y - h) +
        '" rx="3" ry="' +
        (2 + rand() * 3) +
        '" fill="' +
        ["#f5da99", "#f7a359", "#b0c48a"][i % 3] +
        '"/>';
  }
  for (let j = 0; j < 20; j++) {
    let y = 175 + j * 3;
    sky += line(
      "M-25 " +
        y +
        " Q98 " +
        (146 + 2 * j) +
        " 229 " +
        (192 - j * 0.3) +
        "T550 " +
        (188 + 1.6 * j) +
        "T740 145",
      "#fffcec",
      1.25,
      0.25,
    );
  }
  for (let i = 0; i < 4; i++) {
    let x = [293, 344, 321, 242][i],
      y = [142, 106, 119, 164][i],
      d = [10, 7, 5, 4][i];
    birds += line(
      "M" +
        (x - d) +
        " " +
        (y - d * 0.48) +
        "Q" +
        x +
        " " +
        (y - 2) +
        " " +
        x +
        " " +
        (y + 2) +
        " Q" +
        (x + d * 0.4) +
        " " +
        (y - d * 0.55) +
        " " +
        (x + d) +
        " " +
        (y - d * 0.3),
      "#27463c",
      2,
    );
  }
  for (let i = 0; i < 31; i++) {
    let j = i / 30;
    paths += line(
      "M-30 " +
        (181 + 98 * j) +
        " C119 " +
        (87 + 151 * j) +
        " 229 " +
        (378 - 172 * j) +
        " 336 " +
        (271 - 30 * j) +
        " S565 " +
        (178 + 162 * j) +
        " 684 " +
        (219 - 103 * j),
      i % 4 === 0 ? "#fcfae4" : i % 3 === 0 ? "#ae7149" : "#567e73",
      1.15,
      0.72,
    );
  }
  const extra = Array.from({ length: Math.min(level, 3) }, (_, n) =>
    Array.from({ length: 8 }, (_, j) =>
      line(
        "M-12 " +
          (210 + 10 * j + n * 18) +
          " Q100 " +
          (138 + j * 6) +
          " 315 " +
          (263 - j * 4) +
          " T668 " +
          (201 + n * 46 + j * 4),
        ["#725ca4", "#f39b45", "#125e5a"][n],
        1.6,
        0.68,
      ),
    ).join(""),
  ).join("");
  return `<svg class="land" viewBox="0 0 640 720" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Ein Mensch blickt über ein weites Tal. Feine Linien verweben sich über den Bergen."><defs>
<linearGradient id="sky" x2="0.12" y2="1"><stop stop-color="#b6d8cd"/><stop offset=".47" stop-color="#fcf0cf"/><stop offset=".85" stop-color="#eec079"/></linearGradient>
<linearGradient id="sun" x2=".2" y2=".88"><stop stop-color="#fba344"/><stop offset="1" stop-color="#ffce76"/></linearGradient>
<filter id="paper"><feTurbulence baseFrequency=".6" numOctaves="3" stitchTiles="stitch" type="fractalNoise"/></filter></defs>
<path fill="url(#sky)" d="M0 0h640v720H0z"/><circle cx="445" cy="170" r="95" fill="url(#sun)"/>${sky + birds}
<path fill="#f3e7c7" d="M0 115Q116 101 201 131Q80 125 0 133M277 192Q440 173 510 192Q419 186 277 199M488 107Q582 99 640 56V95Z" opacity=".66"/>
<path fill="#b3c5a6" d="M0 355L90 279L121 293L172 268L240 321L326 282L377 318L434 270L465 278L578 227L647 264V440H0Z"/>
${paths + extra}
<path fill="#779e89" d="M0 265L97 315L134 305L222 368L286 340L383 376L493 301L525 308L576 293L640 319V501H0Z"/>
<path fill="#56867b" d="M640 271Q531 322 494 350T375 393Q290 400 170 370L0 313V536H640Z"/>
<path fill="#ffd994" d="M534 367Q397 380 367 396T480 420Q613 445 292 495L292 535L565 484Q625 432 485 413T534 367"/>
<path d="M0 370Q88 358 172 404T408 423L640 377V571H0Z" fill="#426e66"/>${forest}
<path fill="#204f42" d="M0 419Q79 481 171 466T367 491T640 413V720H0Z"/>
<path fill="#96ac6d" d="M0 531Q131 488 310 524T640 474V720H0Z"/>
<path fill="#507f52" d="M0 584Q135 535 276 552T640 502V720H0Z"/>
<path fill="#eac88a" d="M284 537Q149 543 219 586T255 720H447Q472 636 288 589T284 537Z"/>
<path fill="#123d34" d="M0 506Q136 590 212 608T271 720H0M640 517Q501 562 397 622L333 720H640Z"/>
${tree(29, 560, 328, "#123e34") + tree(592, 550, 180, "#123e34") + tree(643, 545, 280, "#0e382d") + tree(112, 565, 125, "#153f36")}
<g transform="translate(296 539)"><ellipse cx="-7" cy="5" rx="44" ry="5" fill="#30503c" opacity=".4"/>
<path fill="#1a3534" d="M-16 -57L-19 -5L-24 2H-9L1 -39L10 -2L23 2L22 -3L17 -8L14 -56Z"/>
<path fill="#ca5830" d="M-13 -94Q-26 -91 -27 -74L-30 -42L-24 -40L-18 -62L-18 -43Q-3 -38 19 -43L18 -64L25 -40L30 -42L26 -73Q25 -89 11 -95Z"/>
<path fill="#f89947" d="M-16 -90Q-13 -103 5 -96L13 -92L18 -49L4 -48L-7 -74Z"/>
<path fill="#172f2b" d="M-9 -92Q-19 -112 -4 -115Q12 -119 11 -103L6 -92Z"/>
<path fill="#dd6b37" d="M-14 -108Q-12 -123 0 -122Q12 -122 13 -109L-14 -106Z"/><path fill="#ffd17a" d="M-15 -109L13 -111V-105L-15 -103Z"/>
<rect x="-20" y="-89" width="31" height="43" rx="10" fill="#213f3a"/><rect x="-18" y="-73" width="26" height="22" rx="4" fill="#376356"/><path stroke="#fff1ba" d="M-15 -69H3M-16 -84H7"/></g>${stalks}
<path filter="url(#paper)" opacity=".29" style="mix-blend-mode:multiply" d="M0 0h640v720H0Z"/></svg>`;
}
function wave() {
  let p = "";
  for (let i = 0; i < 21; i++) p += lineW(i);
  return (
    '<svg class="wave" viewBox="0 0 270 58" preserveAspectRatio="none" aria-hidden="true">' +
    p +
    "</svg>"
  );
}
function lineW(i) {
  return (
    '<path d="M-10 ' +
    (32 + i) +
    "C68 " +
    (9 - i) +
    " 74 " +
    (90 - i * 3) +
    " 135 30S221 " +
    (24 + i * 3) +
    " 281 " +
    (11 + i) +
    '" fill="none" stroke="' +
    (i % 4 === 0 ? "#725aaf" : "#358267") +
    '" opacity=".65" stroke-width=".89"/>'
  );
}
