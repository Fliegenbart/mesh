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
      let file = demoURL("Mesh-Anfang.html");
      await p.goto(file);
      assert.equal(p.url(), file);
      assert.match(await p.title(), /Mesh/);
      let shot = async (n) =>
          p.screenshot({ path: shots + "/first" + n + w + ".png" }),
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
      let txt = () => p.locator("body").innerText();
      await shot("start");
      await check();
      await click("Mit Simons Beispiel");
      for (let i = 0; i < 4; i++) {
        await click("Beispiel einsetzen");
        if (i === 2) await shot("chat");
        await click("Antworten");
        await check();
      }
      await click("Das passt");
      await shot("self");
      await check();
      await click("Berufliche Chance");
      await click("Perspektivwechsel");
      await click("Jemanden fragen");
      await shot("others");
      await p.locator("main .choice").first().click();
      await click("Als Mira antworten");
      assert(!(await txt()).includes("Prognose"));
      await shot("guest");
      await click("Ich mache mit");
      for (let i = 0; i < 3; i++) {
        await click("Beispielantwort einsetzen");
        await click(i === 2 ? "Antworten prüfen" : "Weiter");
        await check();
      }
      await click("Antworten freigeben");
      if (w === 1440) {
        await click("Eigenen Anfang ansehen");
        let [newPage] = await Promise.all([
          p.context().waitForEvent("page"),
          p.getByText("Neues Gespräch öffnen").click(),
        ]);
        await newPage.waitForLoadState();
        assert(
          (await newPage.locator("body").innerText()).includes(
            "erste Person bei Mesh",
          ),
        );
        await newPage.close();
        await p.keyboard.press("Escape");
      }
      await click("Zurück zu Simon");
      await click("Zwei weitere Beispielstimmen lesen");
      assert((await txt()).includes("Wer fehlt noch am Tisch?"));
      assert((await txt()).includes("2 von 3 Stimmen"));
      await shot("compare");
      await check();
      await click("Anpassen und übernehmen");
      await click("Für mich übernehmen");
      await p.reload();
      assert((await txt()).includes("Als eigener Text"));
      await click("Von vorn beginnen");
      await click("Demo zurücksetzen", d);
      await click("Gespräch beginnen");
      await d.locator("input").fill("Ella");
      await click("Los geht’s");
      for (let t of [
        "Ich habe einen Brief in einfache Sprache übersetzt.",
        "Ich habe die Nachbarin gefragt, was sie verstanden hat.",
        "Selbst mit der Person sprechen.",
        "Ich helfe gerne neuen Kolleginnen.",
      ]) {
        await p.fill("#talkInput", t);
        await click("Antworten");
      }
      await click("Anders formulieren");
      await d.locator("textarea").fill("Ich formuliere verständliche Briefe.");
      await click("So passt es besser");
      await click("Das passt");
      assert((await txt()).includes("verständliche Briefe"));
      await click("Jemanden fragen");
      await click("Eigene Person eintragen");
      await d.locator("input").first().fill("Kim");
      await click("Einladung ansehen");
      await click("Als Kim antworten");
      await click("Ich mache mit");
      for (let j of ["Texte", "Ein Brief", "Schreiben"]) {
        await p.fill("#guestText", j);
        await click(j === "Schreiben" ? "Antworten prüfen" : "Weiter");
      }
      await click("Antworten freigeben");
      await click("Zurück zu Ella");
      await click("Mit meinem Bild vergleichen");
      await check();
      assert((await txt()).includes("Ein Brief"));
      let [f] = await Promise.all([
        p.waitForEvent("download"),
        click("Meine Notiz herunterladen"),
      ]);
      assert.equal(f.suggestedFilename(), "Mesh-Meine-Notiz.txt");
      await check();
      console.log(w, "OK", errors);
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
