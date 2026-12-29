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
    for (let w of [1366, 390]) {
      let p = await b.newPage({
        viewport: { width: w, height: w === 390 ? 844 : 938 },
      });
      p.setDefaultTimeout(8000);
      p.on("pageerror", (err) => console.log(err));
      await p.goto(demoURL("Mesh.html"));
      let tap = async (t) => p.getByText(t, { exact: true }).first().click();
      let shot = async (n) =>
        p.screenshot({ path: shots + "/" + n + w + ".png", fullPage: true });
      let check = async () => {
        if (await p.evaluate(() => document.body.scrollWidth > innerWidth))
          throw Error("overflow");
      };
      await check();
      await shot("start");
      await tap("Ich denke mit");
      await tap("In der Demo zusagen");
      await tap("Zum Mittwoch springen");
      await tap(
        w === 390 ? "Mit der Frist beginnen" : "Mit der Handlung beginnen",
      );
      await tap("Zum Ergebnis springen");
      await shot("out");
      await tap("Katharina antworten");
      await tap("Antwort in der Demo speichern");
      await check();
      await tap("Im Kreis");
      await tap("Frage");
      await tap(
        "Woran hast du zuletzt gemerkt, dass ein KI-Text danebenliegt?",
      );
      await p.fill("textarea", "Beispiel");
      await tap("Ein Beispiel geben");
      await p.keyboard.press("Escape");
      await tap("Etwas teilen");
      await p.fill("textarea", "Meine Frage");
      await p.fill("input[name=request]", "Feedback");
      await tap("In der Demo speichern");
      await tap("Im Demokreis zeigen");
      await tap("Im Kreis");
      await check();
      await tap("Für dich");
      await tap("Miras Rückmeldung");
      await tap("Ich denke mit");
      await p.keyboard.press("Escape");
      await tap("Demo zurücksetzen");
      await p.locator("dialog").getByText("Demo zurücksetzen").click();
      await tap("Pause");
      await tap("30 Min.");
      await tap("Ein andermal");
      await tap("Frage wieder anzeigen");
      await p.locator(".weave button").first().click();
      await shot("profile");
      await p.keyboard.press("Escape");
      console.log(w, "OK");
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
