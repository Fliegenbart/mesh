const run = require("./util.cjs");
(async () => {
  for (const engine of ["chromium", "webkit"]) {
    let { b, p, shot, check, click, dlg, close, goto } = await run(engine);
    try {
      for (const w of engine === "chromium"
        ? [1518, 1280, 1192, 1080, 964, 820, 760, 560, 430, 390, 360, 320]
        : [1366, 390, 320]) {
        await p.setViewportSize({ width: w, height: w < 700 ? 844 : 1036 });
        const snap = async (n) =>
          [1518, 1280, 390, 320, 1366].includes(w) ? shot(w + n) : check(w + n);
        await goto();
        await snap("home");
        await click("Gespräch beginnen");
        await snap("talk");
        await goto("profil");
        await snap("profile");
        await goto("chancen");
        await snap("map");
        await click(/Katja hat an dich gedacht/);
        await snap("intro");
        await close();
        console.log(engine, w, "done");
      }
    } finally {
      await b.close();
    }
  }
})().catch((err) => {
  console.error(err.message.slice(0, 450));
  process.exit(1);
});
