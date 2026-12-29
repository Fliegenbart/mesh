// The canvas is generated only from the two reviewed fields.
function linesIn(ctx, text, max) {
  const result = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.trim().split(/\s+/)) {
      const next = line ? line + " " + word : word;
      if (ctx.measureText(next).width <= max) {
        line = next;
        continue;
      }
      if (line) result.push(line);
      line = "";
      for (const c of word) {
        if (ctx.measureText(line + c).width > max) {
          result.push(line);
          line = "";
        }
        line += c;
      }
    }
    result.push(line);
  }
  return result;
}
async function card() {
  const bio = readField("#bio");
  const sentences = (bio.match(/[^.!?\n]+[.!?]?/g) || [])
    .map((t) => t.trim())
    .filter(Boolean);
  const picks = sentences
    .flatMap((t) => t.match(/.{1,216}(?:\s|$)|.{1,216}/gu) || [])
    .map((t) => t.trim())
    .filter((t) => t.length && t.length <= 220);
  const pick =
    bio.length <= 220
      ? ""
      : '<label for="sentence">Aus dem Profil wählen</label><select id="sentence">' +
        picks
          .map((t, i) => '<option value="' + i + '">' + esc(t) + "</option>")
          .join("") +
        "</select>";
  popup(
    "Deine Karte",
    '<p>Nur der folgende Text und dein optionaler Name erscheinen im Bild.</p><div class="cardView"><div><label for="label">Dein Name (freiwillig)</label><input id="label" maxlength="42" autocomplete="off">' +
      pick +
      '<label for="line">Was bietest du an?</label><textarea rows="6" id="line" maxlength="220">' +
      esc(bio.length <= 220 ? bio : picks[0] || "") +
      '</textarea><small id="len"></small></div><button id="enlarge" aria-label="Kartenvorschau vergrößern" aria-pressed="false"><canvas id="postcard"  role="img" aria-label="Vorschau der persönlichen Karte" width="1080" height="1350"></canvas></button></div><div class="actions">' +
      primary("Bild speichern", "png") +
      button("Abbrechen", "dismiss", "plain") +
      "</div>",
  );
  const pic = new Image();
  pic.src = "/faden.webp";
  const canvas = $("#postcard"),
    ctx = canvas.getContext("2d"),
    text = $("#line"),
    name = $("#label"),
    save = $("[data-act=png]"),
    len = $("#len");
  save.disabled = true;
  let ready = false;
  function render() {
    if (!ready) return;
    const message = text.value.trim(),
      author = name.value.trim();
    ctx.fillStyle = "#fff9ef";
    ctx.fillRect(0, 0, 1080, 1350);
    ctx.fillStyle = "#103b2a";
    ctx.strokeStyle = "#103b2a";
    ctx.lineWidth = 2;
    ctx.font = "bold 54px Georgia";
    ctx.fillText("mesh", 70, 93);
    ctx.font = "32px -apple-system, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("Wofür du mich anrufen kannst", 1010, 90);
    ctx.textAlign = "left";
    ctx.fillRect(70, 125, 940, 2);
    let size = 84,
      lines;
    do {
      ctx.font = "bold " + size + "px Georgia";
      lines = linesIn(ctx, message, 932);
      if (size * 1.12 * lines.length <= 480 || size <= 38) break;
      size -= 2;
    } while (size > 0);
    let good = !!message && lines.length * size * 1.12 <= 480;
    save.disabled = !good;
    len.textContent = !message
      ? "Wähle einen Satz aus deinem Profil."
      : good
        ? text.value.length + " von 220 Zeichen"
        : "Bitte kürze den Text oder entferne Zeilenumbrüche.";
    if (!good) lines = ["…"];
    lines.forEach((s, i) => ctx.fillText(s, 70, 160 + size + i * size * 1.12));
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(pic, 85, 640, 910, 607);
    ctx.restore();
    ctx.fillRect(70, 1260, 940, 2);
    ctx.font = "bold 36px Georgia";
    ctx.fillText(author || "Frag mich gern.", 70, 1316, 940);
    canvas.setAttribute("aria-label", "Karte. " + message + " " + author);
  }
  if ($("#sentence"))
    $("#sentence").onchange = (e) => {
      text.value = picks[+e.target.value];
      render();
    };
  $("#enlarge").onclick = (e) => {
    let b = e.currentTarget;
    let wide = b.classList.toggle("zoom");
    b.setAttribute("aria-pressed", String(wide));
    b.setAttribute(
      "aria-label",
      wide ? "Vorschau verkleinern" : "Kartenvorschau vergrößern",
    );
    b.scrollIntoView({ block: "nearest" });
  };
  text.oninput = name.oninput = render;
  try {
    await pic.decode();
  } catch {
    fail("Die Illustration ist nicht verfügbar. Verwende den Textexport.");
    return;
  }
  if (!canvas.isConnected || !dialog.open) return;
  ready = true;
  render();
}
async function imageFile() {
  const canvas = $("#postcard");
  if (!canvas || !readField("#line")) return;
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob)
    throw Error(
      "Das Bild konnte nicht erstellt werden. Bitte nutze den Textexport.",
    );
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(blob);
  anchor.download = "Meine-Mesh-Karte.png";
  anchor.click();
  if (!$("#nextvoice")) {
    const group = dialog.querySelector(".actions");
    group.insertAdjacentHTML(
      "beforebegin",
      '<div class="soft" id="nextvoice">Was sieht jemand, der dich ganz anders kennt? ' +
        button("Zweite Person fragen", "another", "plain", "users") +
        "</div>",
    );
    $("#nextvoice").scrollIntoView({ block: "nearest" });
  }
  setTimeout(() => URL.revokeObjectURL(anchor.href), 30000);
}
