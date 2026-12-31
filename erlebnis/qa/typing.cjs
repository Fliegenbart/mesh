const run = require("./util.cjs");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
async function cycle(engine, custom) {
  const { p, b, click, goto, check, assert, state } = await run(
    engine,
    375,
    868,
    custom,
  );
  try {
    const box = p.locator(".talkentry textarea");
    for (let i = 1; i <= 12; i++) {
      await click("Gespräch beginnen");
      const phrase = "Zusammen weiterdenken. Runde " + i;
      await box.fill(phrase);
      await p.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(() => r())),
          ),
      );
      assert.equal(await box.inputValue(), phrase);
      assert.equal(
        await box.evaluate((e) => document.activeElement === e),
        true,
      );
      assert.equal(
        await p.getByRole("button", { name: "Antwort senden" }).isEnabled(),
        true,
      );
      if (i < 12) await click("Heute");
      else {
        await box.press("Enter");
        await p.getByText(phrase, { exact: true }).first().waitFor();
        await p.reload();
        await p.locator(".usersays").first().waitFor();
        assert.equal((await state()).session.q, phrase);
      }
    }
    await check("typing");
    console.log(
      "12 fast navigation, typing and focus checks; Enter and reload OK",
      engine,
      custom ? "file" : "local",
    );
  } finally {
    await b.close();
  }
}
(async () => {
  for (const t of [
    ["webkit", pathToFileURL(resolve(__dirname, "../Mesh.html")).href],
    ["webkit"],
    ["chromium"],
  ])
    await cycle(...t);
})().catch((err) => {
  console.error(err.stack?.slice(0, 480));
  process.exit(1);
});
