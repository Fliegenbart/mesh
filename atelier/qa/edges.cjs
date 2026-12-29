const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
const root = process.env.MESH_URL || "http://127.0.0.1:43850/";
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.MESH_CHROMIUM,
  });
  const p = await b.newPage();
  p.setDefaultTimeout(9500);
  let delay = 0,
    all = [];
  await p.route("**/api", async (r) => {
    const d = r.request().postDataJSON();
    if (d.action === "create") {
      all.push(d.id);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
    await r.continue().catch(() => {});
  });
  const c = (k) =>
    p
      .locator('[data-act="' + k + '"]')
      .first()
      .click();
  await p.route("**/*.webp", (r) => r.abort());
  await p.goto(root);
  await c("portrait");
  await p.locator("#draft").waitFor();
  delay = 6900;
  await c("create");
  await p.getByText("unbestätigt", { exact: false }).waitFor();
  delay = 0;
  await c("create");
  await p.locator("a[target]").waitFor();
  assert.equal(all[0], all[1]);
  await p.locator('nav a[href="#post"]').click();
  await p.locator("#rows").waitFor();
  assert.equal(await p.locator("#rows .row").count(), 1);
  await p.locator('nav a[href="#profil"]').click();
  await p.fill("#bio", "Mein Profil");
  await c("card");
  await p
    .getByText("Illustration ist nicht verfügbar", { exact: false })
    .waitFor();
  await p.keyboard.press("Escape");
  await c("export");
  await p.locator("#exported").waitFor();
  console.log("OK timeout 6.5s, retry same key, missing image fallback");
  const denied = await b.newPage();
  denied.setDefaultTimeout(3500);
  await denied.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get: () => {
        throw new DOMException("Denied", "SecurityError");
      },
    }),
  );
  await denied.goto(root);
  await denied.getByText("Erlaube Website-Daten", { exact: false }).waitFor();
  console.log("OK storage denied with remedy");
  const extra = await b.newPage({
    viewport: { width: 360, height: 720 },
    hasTouch: true,
  });
  await extra.goto(root);
  await extra.fill(
    "#thought",
    "Ich möchte eine Fahrradwerkstatt für Kinder aufbauen. Wie finde ich einen geeigneten Raum im Viertel?",
  );
  await extra.locator("[data-act=form]").tap();
  await extra.locator('[data-act="pick:0"]').tap();
  await extra.locator(".context summary").tap();
  await extra.locator("[data-act=prefix]").tap();
  assert.equal(
    await extra.inputValue("#draft"),
    "Ich möchte eine Fahrradwerkstatt für Kinder aufbauen. Wie finde ich einen geeigneten Raum im Viertel?",
  );
  console.log("OK original context only by explicit selection");
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
