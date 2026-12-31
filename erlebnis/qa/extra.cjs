const run = require("./util.cjs");
async function extra(engine, w, link) {
  const {
    b,
    p,
    click: c,
    see,
    shot,
    check,
    close,
    dlg,
    goto,
    state: st,
    assert,
    requests,
  } = await run(engine, w, 868, link);
  const main = p.locator(".maincol");
  try {
    await c("Gespräch beginnen");
    await p
      .locator("textarea")
      .fill(
        "Ich segle mit einem Blumentopf nach Italien. Mein Geheimnis ist <b>Privat777</b>.",
      );
    await c("Antwort senden");
    await see("Privat777");
    await c(/Ich brauche jemanden/);
    await c(/halbe Stunde zusammen/);
    await c("Eine Frage formulieren");
    assert.equal(await dlg.locator("textarea").inputValue(), "");
    await dlg.locator("textarea").fill("Wen kann ich um einen Blick bitten?");
    await dlg.locator("select").selectOption("hanna");
    await c("An Hanna senden");
    await c("Morgen erleben", main);
    await c("Antwort ansehen");
    await see("Hanna antworten");
    assert(!(await main.innerText()).includes("Privat777"));
    await c("Was daraus wurde");
    await p.locator("textarea").fill("Ich habe ein Boot gemietet.");
    await c("Rückblick teilen");
    await goto("heute");
    await c("Was daraus wurde", p.locator(".tabs"));
    await see("Boot gemietet");
    await c("Im Kreis");
    assert(!(await main.innerText()).includes("Boot gemietet"));
    await check("separate");
    await goto("profil");
    await c(/Wofür darf|Auf Anfrage/, main);
    await c("Gerade keine Anfragen", dlg);
    await goto();
    assert(!(await main.innerText()).includes("4.500 €"));
    await goto("gespraeche");
    await c(/Katja möchte dich/);
    await c("Ja, gerne");
    await c("Zusage zurückziehen");
    await close();
    await c("Eine Woche später");
    assert(!(await p.locator("body").innerText()).includes("Jan de Wit"));
    await shot("weekquiet");
    await goto("aussen");
    assert(!(await main.innerText()).includes("Privat777"));
    assert.equal(
      await p.locator("b").filter({ hasText: "Privat777" }).count(),
      0,
    );
    await check("extra");
    console.log(
      "privacy, injected text, return, withdrawal & opt-out OK",
      engine,
      w,
      requests.length,
    );
  } catch (e) {
    console.error(e.stack.slice(0, 600));
    await p.screenshot({ path: "extra-fail.png" });
    throw e;
  } finally {
    await b.close();
  }
}
(async () => {
  for (const t of [
    [
      "webkit",
      375,
      "file://" + require("path").resolve(__dirname, "../Mesh.html"),
    ],
    ["chromium", 1136],
  ])
    await extra(...t);
})().catch(() => process.exit(1));
