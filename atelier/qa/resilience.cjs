const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("fs");
const out = process.env.MESH_EVIDENCE || "evidence",
  root = process.env.MESH_URL || "http://127.0.0.1:43846/";
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.MESH_CHROMIUM,
  });
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  ctx.setDefaultTimeout(5000);
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const button = (k, page = p) =>
      page.locator('[data-act="' + k + '"]').first(),
    click = async (k, page = p) => button(k, page).tap();
  const text = async (t) => p.getByText(t, { exact: false }).first().waitFor();
  const shot = async (n) => p.screenshot({ path: out + "/" + n + ".png" });
  await p.goto(root);
  await text("Frage formen");
  await p.fill(
    "#thought",
    "Mein Kollege Arno ist mit der Route zum Bahnhof überfordert. Wie finde ich einen geeigneten Raum im Viertel?",
  );
  await click("form");
  await p.locator("#draft").waitFor();
  assert(!/Arno/.test(await p.inputValue("#draft")));
  await click("pick:0");
  assert.equal(
    await p.inputValue("#draft"),
    "Wie finde ich einen geeigneten Raum im Viertel?",
  );
  await click("home");
  await click("example");
  await click("settings");
  await click("clear");
  await text("Frage formen");
  assert(
    !JSON.stringify(
      await p.evaluate(() => Object.values(sessionStorage)),
    ).includes("Arno"),
  );
  console.log("OK raw isolation, literal question, undo copy cleared");
  await click("portrait");
  await p.locator("#draft").waitFor();
  await click("pass");
  await p.locator("#reply").waitFor();
  const note =
    "Du erklärst komplexe Verträge so, dass wir die Konsequenzen verstehen.";
  await p.fill("#reply", note);
  await p.fill("#author", "Nora");
  await click("check");
  let lost = false;
  await p.route("**/api", async (route) => {
    const req = route.request();
    if (!lost && req.postDataJSON().action === "reply") {
      lost = true;
      await route.fetch();
      await route.abort("failed");
    } else await route.continue();
  });
  await click("send");
  await text("unbestätigt");
  assert(lost);
  await click("send");
  await text("Deine Antwort ist da");
  await click("return");
  await text("1 Antwort");
  await shot("first-person");
  console.log(
    "OK direct handoff, lost response after commit, single retry receipt",
  );
  const guestUrl = await p.locator("a[target]").getAttribute("href");
  const g = await browser.newPage({ hasTouch: true });
  g.setDefaultTimeout(5000);
  await g.goto(guestUrl);
  await g.fill("#reply", "Wenn es um Verträge geht, rufe ich dich an.");
  await g.fill("#author", "Ben");
  await click("check", g);
  await click("send", g);
  await g.getByText("Deine Antwort ist da.").waitFor();
  await p.reload();
  await text("In 2 Antworten");
  await p.locator(".echo summary").click();
  assert.equal(await p.locator(".echo mark").count(), 2);
  await shot("echo");
  await click("take:1");
  assert.match(await p.inputValue("#mine"), /verständlich/);
  await click("add");
  await p.locator("#bio").waitFor();
  await click("save");
  await text("Privates Profil gespeichert");
  await click("card");
  await p.fill("#label", "Kim");
  let dl = p.waitForEvent("download");
  await click("png");
  let file = await dl;
  await file.saveAs(out + "/Karte.png");
  await p.keyboard.press("Escape");
  console.log(
    "OK second guest, shared word in two sources, private suggestion, profile and image export",
  );
  const p2 = await ctx.newPage();
  await p2.goto(root + "#profil");
  await p2.fill("#bio", "Entwurf B");
  await p.fill("#bio", "Neue Fassung A");
  await click("save");
  await text("Privates Profil gespeichert");
  await click("save", p2);
  await p2.getByText("Zwei Fassungen").waitFor();
  await p2.reload();
  await p2.getByText("Zwei Fassungen").waitFor();
  await click("resolve:saved", p2);
  assert.equal(await p2.inputValue("#bio"), "Neue Fassung A");
  console.log("OK durable conflict and explicit resolution");
  await p.goto(root + "#fragen");
  await p.fill("#thought", "Planung");
  await p.keyboard.press("Meta+Enter");
  await p.locator("#draft").waitFor();
  await ctx.setOffline(true);
  await click("create");
  await text("unbestätigt");
  await ctx.setOffline(false);
  await click("create");
  await text("Gastansicht öffnen");
  const u = await p.locator("a[target]").getAttribute("href");
  const x = await ctx.newPage();
  await x.goto(u);
  await x.fill("#reply", "Dauerhaft trotz Tabende");
  await click("check", x);
  let done;
  const wrote = new Promise((r) => (done = r));
  await x.route("**/api", async (route) => {
    if (route.request().postDataJSON().action === "reply") {
      await route.fetch();
      done();
    } else await route.continue();
  });
  await click("send", x);
  await wrote;
  await x.close();
  await p.reload();
  await text("Dauerhaft trotz Tabende");
  console.log(
    "OK offline retry, closed guest before receipt, owner independently reread",
  );
  await p.goto(root + "#fragen");
  await text("Frage formen");
  for (const w of [
    320, 360, 375, 390, 430, 768, 851, 920, 1024, 1180, 1440, 1920,
  ]) {
    await p.setViewportSize({ width: w, height: 820 });
    assert(
      await p.evaluate(() => document.body.scrollWidth <= innerWidth + 1),
      "width " + w,
    );
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await p.fill("#thought", "ß".repeat(1800));
  await click("form");
  await p.locator("#draft").waitFor();
  await p.fill("#draft", "ö".repeat(600));
  await click("create");
  await text("Gastansicht öffnen");
  assert(
    await p.evaluate(() => document.body.scrollWidth <= innerWidth + 1),
    "long text",
  );
  console.log("OK 12 widths, 1800-character note, 600-character question");
  assert.deepEqual(errors, []);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
