const run = require("./util.cjs");
(async () => {
  for (const width of [1440, 390]) {
    const { b, p, click, c, check, goto, close, dlg } = await run(
      "chromium",
      width,
      900,
    );
    try {
      const seen = new Set();
      const audit = async (k) => {
        await check(k);
        await p.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
        const v = await p.evaluate(async () => {
          const r = await axe.run(document, {
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
            },
          });
          return r.violations.map((o) => [
            o.id,
            o.nodes.length,
            o.nodes[0].target[0],
            o.nodes[0].failureSummary.slice(0, 160),
          ]);
        });
        for (const issue of v)
          if (!seen.has(issue[0] + issue[2])) {
            console.log(width, k, JSON.stringify(issue));
            seen.add(issue[0] + issue[2]);
          }
      };
      for (const route of [
        "heute",
        "profil",
        "gespraeche",
        "chancen",
        "aussen",
        "gespraeche/lea",
        "reden",
        "gespeichert",
      ]) {
        await goto(route);
        await audit(route);
      }
      await goto();
      await click("Was schlägt sie vor?");
      await audit("intro");
      await close();
      await click("Ich kenne jemanden");
      await audit("introOut");
      await close();
      await click("Morgen erleben");
      await audit("day2");
      await click("Eine Woche später");
      await audit("day8");
      console.log(width, "Issues", seen.size);
    } finally {
      await b.close();
    }
  }
})().catch((e) => {
  console.log(e.message.slice(0, 310));
  process.exit(1);
});
