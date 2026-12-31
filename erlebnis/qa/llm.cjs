const run = require("./util.cjs");
(async () => {
  const { b, p, click, check, shot, state, requests, assert } = await run(
    "chromium",
    1200,
    920,
  );
  try {
    await click("Gespräch beginnen");
    await click(/Frei mit lokaler/);
    const box = p.locator("textarea");
    await box.fill(
      "Ich habe eine App zum Ausleihen von Bohrmaschinen gebaut. Von zehn Nachbarn hat sich nur einer eingetragen.",
    );
    await click("Lokal senden");
    await p.waitForFunction(
      () => document.querySelectorAll(".meshsays").length > 1,
      null,
      { timeout: 65000 },
    );
    console.log((await state()).rapport.at(-1));
    await shot("qwen");
    await box.fill(
      "Ich habe Angst, dass sie mich für einen seltsamen Nachbarn halten.",
    );
    await click("Lokal senden");
    await p.waitForFunction(
      () => document.querySelectorAll(".meshsays").length > 2,
      null,
      { timeout: 65000 },
    );
    console.log((await state()).rapport.at(-1));
    await click("Gedanken mitnehmen");
    await check("llm");
    console.log(requests);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.log(e.message.slice(0, 300));
  process.exit(1);
});
