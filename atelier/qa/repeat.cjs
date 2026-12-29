const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
const root = process.env.MESH_URL || "http://127.0.0.1:43848/";
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.MESH_CHROMIUM,
  });
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(5000);
  const c = (k) =>
      p
        .locator('[data-act="' + k + '"]')
        .first()
        .click(),
    at = (k) =>
      p
        .locator('[data-act="' + k + '"]')
        .first()
        .waitFor();
  const duration = [];
  await p.goto(root);
  await at("portrait");
  for (let i = 0; i < 100; i++) {
    const t = Date.now();
    await c("portrait");
    await c("create");
    await p.locator("a[target]").waitFor();
    duration.push(Date.now() - t);
    await p.locator("a.brand").click();
    await at("portrait");
  }
  await p.locator('nav a[href="#post"]').click();
  await p.locator("#find").waitFor();
  assert.equal(await p.locator("#rows .row").count(), 20);
  for (let i = 0; i < 4; i++) await c("more");
  assert.equal(await p.locator("#rows .row").count(), 100);
  console.log(
    "100 UI invitations",
    duration[0],
    duration[99],
    "median",
    duration.sort((a, b) => a - b)[49],
    "p95",
    duration[94],
  );
  await p.locator('nav a[href="#profil"]').click();
  await p.fill(
    "#bio",
    "Ich organisiere Werkstatttage. Ich kümmere mich auch um die Gäste. ".repeat(
      5,
    ),
  );
  await c("card");
  await p.locator("#sentence").selectOption({ index: 1 });
  assert.equal(
    await p.inputValue("#line"),
    "Ich kümmere mich auch um die Gäste.",
  );
  await p.locator("#enlarge").click();
  assert.equal(
    await p.locator("#enlarge").getAttribute("aria-pressed"),
    "true",
  );
  await p.keyboard.press("Escape");
  console.log("OK sentence chooser and enlarged preview");
  const k = await b.newPage({ viewport: { width: 390, height: 844 } });
  k.setDefaultTimeout(4500);
  await k.goto(root);
  async function reach(sel) {
    for (let i = 0; i < 20; i++) {
      if (await k.locator(sel + ":focus").count()) return;
      await k.keyboard.press("Tab");
    }
    throw Error(sel);
  }
  await reach("[data-act=portrait]");
  await k.keyboard.press("Enter");
  await k.locator("#draft").waitFor();
  await reach("[data-act=pass]");
  await k.keyboard.press("Enter");
  await k.locator("#reply").waitFor();
  await reach("#reply");
  await k.keyboard.type("Du hast den Workshop organisiert.");
  await reach("[data-act=check]");
  await k.keyboard.press("Enter");
  await reach("[data-act=send]");
  await k.keyboard.press("Enter");
  await k.getByText("Deine Antwort ist da.").waitFor();
  await reach("[data-act=return]");
  await k.keyboard.press("Enter");
  await k.locator('[data-act="take:0"]').waitFor();
  console.log("OK keyboard handoff and retrieval");
  await k.goto(root + "#fragen");
  await k.locator("#thought").waitFor();
  await k.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  console.log("200% width", await k.evaluate(() => document.body.scrollWidth));
  const n = await b.newPage();
  await n.setContent('<textarea aria-label="Notiz"></textarea>');
  const t = Date.now();
  await n.fill(
    "textarea",
    "Ich baue ein Radio für meinen Vater. Ich schäme mich, weil ich es nicht gut erklären kann.",
  );
  await n.press("textarea", "Meta+a");
  console.log(
    "simple note ms",
    Date.now() - t,
    "length",
    (await n.inputValue("textarea")).length,
  );
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
