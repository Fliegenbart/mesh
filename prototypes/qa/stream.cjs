const { chromium } = require("playwright");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const shots = path.join(__dirname, "screenshots");
require("node:fs").mkdirSync(shots, { recursive: true });
const demoURL = (file) =>
  pathToFileURL(path.resolve(__dirname, "..", file)).href;
(async () => {
  let b = await chromium.launch({
    executablePath: process.env.MESH_CHROMIUM || undefined,
    headless: true,
  });
  try {
    let assert = require("node:assert");
    for (let w of [1440, 390, 820, 360]) {
      let p = await b.newPage({
        viewport: { width: w, height: w === 1440 ? 1000 : 884 },
      });
      p.setDefaultTimeout(8000);
      let errors = [];
      p.on("pageerror", (err) => {
        errors.push(err.message);
        console.log(err.message);
      });
      p.on("console", (m) => {
        if (["warning", "error"].includes(m.type())) errors.push(m.text());
      });
      let file = demoURL("Mesh-Stream.html");
      await p.goto(file);
      assert.equal(p.url(), file);
      assert.match(await p.title(), /Mesh/);
      let shot = async (n) =>
          p.screenshot({ path: shots + "/" + n + w + ".png" }),
        click = async (t, root = p) =>
          root
            .getByRole("button", { name: t, exact: true })
            .filter({ visible: true })
            .first()
            .click(),
        d = p.locator("dialog"),
        check = async () => {
          assert(
            await p.evaluate(() => document.body.scrollWidth <= innerWidth + 1),
          );
          assert.equal(errors.length, 0);
          assert(
            !(await p.locator("vite-error-overlay,nextjs-portal").count()),
          );
        };
      await shot("stream");
      await check();
      await click("Mitdenken");
      await click("Beispiel einsetzen", d);
      await click("Antwort teilen", d);
      await shot("signal");
      await click("Prüfen", p.locator("#toast"));
      await shot("review");
      await click("Für Profil freigeben", d);
      await click("Unternehmensansicht", d);
      await shot("employer");
      let content = () => p.locator("main").innerText();
      assert((await content()).includes("Nutzertests"));
      assert(!(await content()).includes("Zugänge zu Gemeinschaften"));
      await check();
      await click("Zurück zu meinem Profil", p.locator("main"));
      await p.evaluate(() => scrollTo(0, 0));
      await shot("profile2");
      await click("Kurzvorstellung prüfen", p.locator("main"));
      assert((await d.innerText()).includes("Miras offene Werkstatt"));
      await shot("pattern");
      await click("Kurzvorstellung übernehmen", d);
      assert((await content()).includes("zögern"));
      await click("Rückgängig", p.locator("#toast"));
      assert(!(await content()).includes("zögern"));
      await click("Offen für Angebote?");
      await d.locator("input[type=checkbox]").check();
      await click("Einstellung speichern");
      assert((await d.innerText()).includes("Nutzertests"));
      await click("Kennenlernen vormerken");
      await click("Stadtblick-Beispiel");
      await click("Passende Person suchen");
      assert((await d.innerText()).includes("Nora Brandt"));
      await click("Nur mit Nora teilen");
      await click("Gespräch vormerken");
      await click("Zum Postfach");
      assert((await content()).includes("Stadtblick"));
      await click("Mein Profil");
      assert(!(await content()).includes("Stadtblick"));
      await click("Freigabe zurücknehmen");
      await click("Unternehmensansicht");
      assert(!(await content()).includes("Nutzertests"));
      await check();
      await click("Stream");
      await click("Eine Woche vorspulen");
      await p.keyboard.press("Escape");
      await click("Was daraus wurde");
      assert((await content()).includes("gedrückt"));
      await click("Für dich");
      await click("Was beschäftigt dich gerade?");
      await d.locator("textarea").fill("Meine geschützte Frage");
      await d.locator("input[value=hidden]").check();
      await click("Im Kreis teilen");
      assert((await content()).includes("Meine geschützte Frage"));
      await check();
      await p.reload();
      assert((await content()).includes("Meine geschützte Frage"));
      await click("Mein Profil");
      assert(!(await content()).includes("Meine geschützte Frage"));
      await click("Demo zurücksetzen", p.locator("main"));
      await click("Zurücksetzen", d);
      assert(!(await content()).includes("Meine geschützte Frage"));
      await click("Mitdenken");
      await d.locator("textarea").fill("Mich interessiert die Farbe!");
      await d.locator("[name=use]").uncheck();
      await click("Antwort teilen", d);
      await click("Mein Profil");
      assert(!(await content()).includes("Farbe!"));
      await check();
      console.log(w, "OK", errors);
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
