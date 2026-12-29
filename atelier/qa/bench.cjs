const { chromium } = require("playwright"),
  { pathToFileURL } = require("url"),
  path = require("path"),
  fs = require("fs");
const out = process.env.MESH_EVIDENCE || "evidence";
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.MESH_CHROMIUM,
  });
  const p = await b.newPage({ viewport: { width: 1180, height: 800 } });
  p.setDefaultTimeout(4000);
  for (let mode of ["a", "b", "c"]) {
    await p.goto(pathToFileURL(path.resolve("lab/index.html")) + "?" + mode);
    await p.screenshot({ path: out + "/" + mode + ".png" });
    const controls = await p.locator("textarea,button").count();
    const t = Date.now();
    if (mode === "c") await p.locator("button").first().click();
    await p
      .locator("textarea")
      .fill(
        mode === "c"
          ? "Wenn jemand zu viele Knöpfe an einem Gerät hat."
          : "Ich baue ein Radio für meinen Vater. Ich schäme mich, weil ich es nicht gut erklären kann.",
      );
    await p.locator(mode === "a" ? "#submit" : "button").click();
    if (mode === "c") await p.locator("button").click();
    console.log(
      mode,
      controls,
      Date.now() - t,
      await p.locator("article").innerText(),
    );
    await p.screenshot({ path: out + "/" + mode + "2.png" });
  }
  for (let url of process.argv.slice(2)) {
    const results = [];
    for (let i = 0; i < 11; i++) {
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
      const page = await ctx.newPage();
      await page.goto(url);
      await page.locator("main button").first().waitFor();
      await page.waitForTimeout(170);
      const m = await page.evaluate(() => [
        performance.getEntriesByType("paint").at(-1)?.startTime,
        performance.getEntriesByType("navigation")[0].loadEventEnd,
        performance
          .getEntriesByType("resource")
          .reduce(
            (s, r) => s + r.encodedBodySize,
            performance.getEntriesByType("navigation")[0].encodedBodySize,
          ),
        document.querySelectorAll("*").length,
      ]);
      results.push(m);
      if (i === 0)
        await page.screenshot({
          path:
            out + "/" + (url.includes("Anfang") ? "before" : "after") + ".png",
        });
      await ctx.close();
    }
    console.log(url, JSON.stringify(results));
  }
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
