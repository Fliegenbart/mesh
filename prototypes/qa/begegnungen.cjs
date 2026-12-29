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
      let file = demoURL("Mesh-Begegnungen.html");
      await p.goto(file);
      assert.equal(p.url(), file);
      assert.match(await p.title(), /Mesh/);
      let shot = async (n) =>
          p.screenshot({ path: shots + "/v3" + n + w + ".png" }),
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
      let txt = () => d.innerText(),
        main = () => p.locator("main").innerText();
      await shot("start");
      await check();
      await click("Ich kenne jemanden");
      await shot("who");
      await d.locator(".candidate").first().click();
      await shot("choose");
      await click("Beide einzeln fragen", d);
      await d.getByText("Als Mira ansehen").click();
      assert(!(await txt()).includes("Lena"));
      await click("Ja, gerne", d);
      assert(!(await txt()).includes("privaten Austausch"));
      await d.getByText("Als Mira ansehen").click();
      await click("Zusage zurückziehen", d);
      await d.getByText("Als Lena ansehen").click();
      assert(!(await txt()).includes("Mira"));
      await click("Lieber nicht", d);
      assert((await txt()).includes("kein Kontakt"));
      await click("Beispiel neu starten");
      await d.locator(".candidate").first().click();
      await click("Beide einzeln fragen");
      await d.getByText("Als Lena ansehen").click();
      await click("Ja, gerne");
      await click("Später im Postfach fortsetzen");
      await p.reload();
      await click("Postfach");
      await click("Einladungen ansehen");
      await d.getByText("Als Mira ansehen").click();
      await click("Ja, gerne");
      assert((await txt()).includes("Beide haben Ja gesagt"));
      await shot("pair");
      await click("Drei Wochen vorspulen");
      await shot("out");
      assert((await txt()).includes("bezahlten Workshop"));
      await click("Gern, erzählt mehr");
      await click("Zum Postfach", d);
      await check();
      await click("Überrasch mich");
      await shot("lucky");
      let was = await main();
      await click("Weiter");
      assert.notEqual(was, await main());
      await click("Einladung formulieren");
      await click("Aufträge entdecken");
      await click("Im Kreis speichern");
      await click("Zwei Wochen vorspulen");
      assert(!(await txt()).includes("Lena"));
      await click("Ich bin neugierig");
      await click("Beispielantwort ansehen");
      assert((await txt()).includes("Lena Vogt"));
      await click("Gespräch vormerken");
      await click("Zum Postfach", d);
      assert((await main()).includes("Gespräch vorgemerkt"));
      await click("Mein Profil");
      await click("Profilbild ändern");
      await p
        .locator("#portraitFile")
        .setInputFiles(path.join(__dirname, "sample.png"));
      await p.waitForSelector("main .ava img");
      await click("Unternehmensansicht");
      assert(!(await main()).includes("Workshop"));
      assert(!(await main()).includes("bezahltes Projekt"));
      await click("Zurück zu meinem Profil", p.locator("main"));
      await click("Profilbild ändern");
      await click("Illustration nutzen");
      assert.equal(await p.locator("main .ava img").count(), 0);
      await check();
      await click("Stream");
      await click("Mitdenken");
      await click("Beispiel einsetzen", d);
      await click("Antwort teilen", d);
      await click("Prüfen", p.locator("#toast"));
      await click("Für Profil freigeben", d);
      await click("Unternehmensansicht", d);
      assert((await main()).includes("Nutzertests"));
      await check();
      console.log(w, "OK", errors);
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
