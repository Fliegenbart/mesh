function threads(id) {
  let parts = "";
  for (let j = 0; j < 35; j++) {
    const t = j / 34;
    parts +=
      '<path d="M-20 ' +
      (36 + 75 * t) +
      "C68 " +
      (73 - 96 * t) +
      " 90 " +
      (-86 + 208 * t) +
      " 172 " +
      (29 + 70 * t) +
      " S270 " +
      (153 - 194 * t) +
      " 371 " +
      (14 + 32 * t) +
      '" stroke="' +
      (j % 3 ? "#3a8b71" : "#88ae51") +
      '" stroke-opacity=".67" fill="none" stroke-width=".92"/>';
  }
  return (
    '<svg class="threads" viewBox="0 0 340 96" preserveAspectRatio="none" aria-hidden="true"><rect width="340" height="96" fill="#d6eddb"/>' +
    parts +
    "</svg>"
  );
}
function art(i) {
  const grain =
    '<filter id="grain' +
    i +
    '"><feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="3" stitchTiles="stitch"/></filter>';
  const tint =
    '<rect width="900" height="350" opacity=".23" filter="url(#grain' +
    i +
    ')" style="mix-blend-mode:multiply"/>';
  let art = "";
  if (i === 0) {
    let holes = "",
      speaker = "",
      leaves = "",
      rays = "";
    for (let y = -7; y <= 7; y++)
      for (let x = -7; x <= 7; x++) {
        let u = x * 9 + (y % 2) * 4.5,
          v = y * 8;
        if (u * u + v * v < 3440)
          holes += '<circle cx="' + u + '" cy="' + v + '" r="2.65"/>';
      }
    for (let j = 0; j < 8; j++)
      speaker +=
        '<path d="M100 ' +
        (145 + j * 5) +
        "q60 " +
        (-68 + j * 7) +
        " 133 " +
        (-45 + j * 6) +
        '" fill="none" stroke="#fcf5c5" stroke-width="1.5"/>';
    for (let j = 0; j < 3; j++)
      rays +=
        '<path d="M' +
        (606 + j * 19) +
        " " +
        (115 - j * 13) +
        " q" +
        (24 + 13 * j) +
        " " +
        (20 + 14 * j) +
        " 0 " +
        (43 + j * 29) +
        '" fill="none" stroke="#15493b" stroke-width="5" stroke-linecap="round"/>';
    art = `<defs><pattern id="wood" height="16" width="370" patternUnits="userSpaceOnUse"><path d="M0 5q47-5 96 0t78 0t74 0t122 0M0 13q80 6 174 0t196 0" fill="none" stroke="#c06022" stroke-width="1.25" opacity=".38"/></pattern><linearGradient id="box" x2="0.76" y2="1"><stop stop-color="#ffd46c"/><stop offset="1" stop-color="#f39a3c"/></linearGradient><linearGradient id="sky" x2=".95" y2=".6"><stop stop-color="#9abdb7"/><stop offset=".6" stop-color="#c5dbca"/><stop offset="1" stop-color="#f6e1ab"/></linearGradient></defs>
<rect width="900" height="350" fill="url(#sky)"/>
<circle cx="727" cy="68" r="118" fill="#fee498"/>
<path fill="#749e94" d="M0 118Q99 43 198 95T376 118Q476 15 552 64Q645 143 758 108T900 69V274H0Z"/>
<path fill="#427e73" d="M0 140Q105 80 268 165T578 160T900 134V250H0Z"/>
<path fill="#1d5e54" d="M0 198Q136 138 311 211Q499 257 686 189T900 189V260H0Z"/>
<path fill="#ffe0a2" d="M0 232L900 222V350H0Z"/>
<path fill="#eab177" d="M0 277L531 263L762 318L252 350H0Z"/>
<path fill="#113e37" opacity=".35" d="M79 317L321 267L619 276L536 313Z"/>
<g fill="#155344"><path d="M50 239Q-10 115 56 48Q103 127 50 239M50 200Q81 106 174 113Q155 184 50 200M66 123Q41 44 131 15Q136 88 66 123M50 168Q-13 117 -50 125V201Q-16 205 50 168M52 231Q110 178 198 196Q135 247 52 231"/></g>
<g stroke="#c9dd92" fill="none" stroke-width="2.2"><path d="M48 248Q55 98 116 36M48 201Q96 156 152 125M48 234Q100 206 173 201M45 235Q26 120 54 68"/></g>
<path fill="#cd6342" d="M-34 229H108L85 339H-14Z"/><path fill="#944031" d="M-34 229H38L63 339H-14Z"/><path d="M-23 222h141v18H-23Z" fill="#eb8352"/>
<g transform="rotate(-3 427 188)"><path d="M336 89V62Q336 37 364 37H497Q522 37 522 63V90" fill="none" stroke="#163830" stroke-width="15"/>
<path d="M306 272v30h38v-30M530 270v31h38v-31" fill="#17382e"/>
<rect x="258" y="77" width="337" height="213" rx="26" fill="#ac4a20" stroke="#612f21" stroke-width="3"/><rect x="256" y="72" width="328" height="213" rx="24" fill="url(#box)" stroke="#794219" stroke-width="3"/>
<rect x="259" y="74" width="321" height="207" rx="21" fill="url(#wood)"/>
<rect x="268" y="84" width="302" height="188" rx="18" fill="none" stroke="#fbe296" stroke-width="3"/>
<g transform="translate(363 177)"><circle r="77" fill="#ad541c"/><circle cy="-3" r="75" fill="#173731"/><circle cy="-3" r="69" fill="#e5b870" stroke="#fbdf9c" stroke-width="4"/><g transform="translate(0 -3)" fill="#523b20">${holes}</g></g>
<circle cx="506" cy="190" r="48" fill="#aa592e"/><circle cx="506" cy="185" r="49" fill="#ffdd8f"/><circle cx="506" cy="185" r="44" fill="#0c382f"/><circle cx="506" cy="178" r="41" fill="#1d705b"/><path d="M496 161L522 178L496 195Z" fill="#fff7d8"/><circle cx="505" cy="113" r="7" fill="#a94517"/><circle cx="505" cy="111" r="4" fill="#fffdc0"/></g>
${rays}
<path d="M687 256l159-24 82 66-188 20Z" fill="#975232"/><path d="M685 246l155-20 83 63-185 20Z" fill="#f3f0ce" stroke="#15372f" stroke-width="2"/><path d="M683 245l155-22 81 58-178 19Z" fill="#326657"/><path d="M761 270v-84h85v84q-49 14-85 0" fill="#f7e8c9"/><path d="M761 270v-84h27l12 90q-19 0-39-6" fill="#dbb79a"/><path d="M843 201q48-7 32 27q-10 16-31 16" stroke="#f7e8c9" stroke-width="11" fill="none"/><ellipse cx="803.5" cy="186" rx="43" ry="9" fill="#fff6d8"/><ellipse cx="804" cy="187" rx="37" ry="6" fill="#72361e"/>
<path d="M786 161c-22-20 19-28 0-54M810 147c-23-20 20-26 0-56" fill="none" stroke="#fffae6" stroke-width="4" stroke-linecap="round"/>
<path d="M679 311l150 30" stroke="#d56d33" stroke-width="9"/><path d="M679 306l-18 1 17 8Z" fill="#414b36"/>`;
  } else {
    art =
      '<rect width="900" height="350" fill="#d9d3ec"/><circle cx="681" cy="158" r="115" fill="#f2bc74"/><path d="M0 265L900 211V350H0" fill="#8780bb"/>';
    for (let k = 0; k < 8; k++) {
      let x = 160 + k * 76,
        y = 80 + ((k * 37) % 86);
      art +=
        '<g transform="translate(' +
        x +
        " " +
        y +
        ") rotate(" +
        (k % 2 ? 7 : -6) +
        ')"><rect width="63" height="253" rx="5" fill="' +
        ["#284d46", "#fbdfac", "#b45542", "#534699"][k % 4] +
        '"/><path d="M8 16h47M8 24h47M13 44h36M10 166h43" fill="none" stroke="#f3c679" stroke-width="3"/><circle cx="31" cy="85" r="15" stroke="#e8976b" fill="none" stroke-width="4"/></g>';
    }
  }
  return (
    '<svg viewBox="0 0 900 350" class="art" role="img" aria-label="' +
    (i === 0
      ? "Gezeichnetes Holzradio mit einem großen grünen Knopf auf der Fensterbank"
      : "Bunte gebundene Bücher am Fenster") +
    '"><defs>' +
    grain +
    "</defs>" +
    art +
    tint +
    "</svg>"
  );
}
