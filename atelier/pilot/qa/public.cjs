// Public, read-only smoke check. No real invite or existing browser context.
const { chromium, webkit } = require("playwright");
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const origin = "https://mesh.labpulse.de";
async function smoke(engine) {
  const chrome = engine === chromium;
  const browser = await engine.launch(
    chrome
      ? { channel: process.env.MESH_CHROME || undefined }
      : { executablePath: process.env.MESH_WEBKIT || undefined },
  );
  const errors = [],
    visits = [];
  try {
    const page = await browser.newPage({
      locale: "de-DE",
      viewport: chrome
        ? { width: 1440, height: 960 }
        : { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(17500);
    await page.route("**/*", (route) => {
      const req = route.request(),
        url = new URL(req.url());
      if (
        url.origin !== origin ||
        (req.method() !== "GET" &&
          !(
            url.pathname === "/api" &&
            req.method() === "POST" &&
            ['{"action":"view"}', '{"action":"teamView"}'].includes(
              req.postData(),
            )
          ))
      ) {
        errors.push("unexpected request");
        return route.abort();
      }
      if (req.method() === "POST") visits.push("anonymous view");
      return route.continue();
    });
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text().slice(0, 120));
    });
    page.on("response", (response) => {
      if (response.status() >= 400)
        errors.push(response.status() + " " + new URL(response.url()).pathname);
    });
    let res = await page.goto(origin + "/");
    assert.equal(res.status(), 200);
    assert.equal(new URL(page.url()).origin, origin);
    await page.getByText("Bist du eingeladen?", { exact: true }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert(
      await page.evaluate(
        () =>
          document.fonts.check("17px Archivo") &&
          document.fonts.check("42px Newsreader") &&
          document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (chrome && process.env.MESH_EVIDENCE)
      await page.screenshot({
        path: path.join(process.env.MESH_EVIDENCE, "Live-Zugang.png"),
        fullPage: true,
        caret: "initial",
      });
    await page.getByRole("button", { name: "Einladungslink einfügen" }).click();
    await page
      .getByLabel("Dein persönlicher Link")
      .fill("https://example.invalid/");
    await page.getByRole("button", { name: "Einladung öffnen" }).click();
    await page.getByRole("alert").waitFor();
    for (const url of ["/impressum", "/datenschutz"]) {
      assert.equal((await page.goto(origin + url)).status(), 200);
      assert(
        (await page.locator("body").innerText()).includes(
          "mail@davidwegener.de",
        ),
      );
    }
    // Placeholder is deliberately invalid and never submitted.
    await page.goto(origin + "/#beitritt/" + "0".repeat(43));
    await page.locator("#alias").waitFor();
    assert(
      await page
        .getByRole("button", { name: "Dem Kreis beitreten" })
        .isDisabled(),
    );
    assert.equal(page.url(), origin + "/");
    assert.equal((await page.context().cookies()).length, 0);
    assert.equal(await page.locator(".shell").count(), 0);
    assert.equal(visits.length, 2);
    const team = await page.goto(origin + "/team");
    assert.equal(team.status(), 200);
    await page.getByText("Mit einem Team starten", { exact: true }).waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (chrome && process.env.MESH_EVIDENCE)
      await page.screenshot({
        path: path.join(process.env.MESH_EVIDENCE, "Live-Unternehmen.png"),
        fullPage: true,
        caret: "initial",
      });
    await page.goto(origin + "/team#zugang/" + "0".repeat(43));
    await page.getByText("Dein Teamzugang", { exact: true }).waitFor();
    assert.equal(page.url(), origin + "/team");
    assert(
      await page
        .getByRole("button", { name: "Teamzugang aktivieren" })
        .isDisabled(),
    );
    assert.equal((await page.context().cookies()).length, 0);
    assert.equal(visits.length, 3);
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      "OK · HTTPS, anonymous landing, fonts, legal pages, member and team invite UI, 3 read-only views, no cookies",
    );
  } finally {
    await browser.close();
  }
}
(async () => {
  for (const engine of [chromium, webkit]) await smoke(engine);
})().catch((err) => {
  console.error(err.message.slice(0, 650));
  process.exitCode = 1;
});
