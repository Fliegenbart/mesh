const run = require("./util.cjs");
async function runCase(engine, w) {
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
  } = await run(engine, w, w < 800 ? 845 : 980);
  const words = async () => await p.locator("body").innerText();
  const route = (key) => c(key, p.locator(w < 761 ? ".mobileNav" : ".rail"));
  try {
    await route(w < 761 ? "Profil" : "Mein Profil");
    await c(/Jemanden um ein Fremdbild/);
    await c(/Hanna Stern/, dlg);
    await c(/Was würdest du mir zutrauen/);
    await c("Hanna fragen");
    await c("Morgen erleben", dlg);
    await see("Hanna hat dein Fremdbild");
    await shot("day2");
    await c(/Hanna hat dein Fremdbild/);
    await see("Regie. Ernsthaft.");
    await shot("mirror");
    await c("Im Fremdbild ansehen");
    await see("Da traut dir");
    await shot("evidence");
    await c("Vorschlag prüfen");
    const quote = "Mit anderen Talente entdecken.";
    await dlg.locator("textarea").fill(quote);
    await c("Freigabe prüfen");
    await c("Für andere freigeben");
    await see(quote);
    assert(!(await words()).includes("Regie."), "private quote in preview");
    await c(/Die Anfrage aus Hamburg/);
    await c("Unverbindlich sprechen");
    await dlg.locator("input[type=checkbox]").check();
    await see(quote);
    await c("Gespräch anfragen");
    assert.deepEqual((await st()).offer.profile, [quote]);
    await c("Eine Woche später", dlg);
    await shot("week");
    await c("Juris Antwort");
    await see("Bevor wir über drei Tage");
    await c("Gespräch vormerken");
    await c("Rückblick", p.locator("header"));
    await see("Gespräch mit Juri");
    await check("recap");
    console.log(engine, w, "feedback day2 → release → attachment → day8 OK");
    await goto("heute");
    await c("Was andere denken");
    await see("am wenigsten gesagt");
    await c("Antworten", {
      getByRole: (role, params) => p.locator(".table").getByRole(role, params),
    });
    await p.locator(".table textarea").fill("Meine Antwort");
    await c("Für mich behalten");
    await p.reload();
    await see("Meine Antwort");
    await check("table");
    console.log("table reload OK");
    await goto("reden");
    await c(/Mein Beruf verändert sich/);
    await c(/fehlt gerade/);
    await c(/halbe Idee/);
    await see("Gegenüber");
    await c("Passt nicht");
    await see("Wir lassen das offen.");
    await c("Neuer Gedanke");
    await c(/Etwas gemeinsam anfangen/);
    await c(/Das sollten wir/);
    await c(/Bierdeckel/);
    await c("Anders sagen");
    await dlg.locator("textarea").fill("Eine sehr eigene Beobachtung");
    await c("Änderung übernehmen");
    await c("Das trifft es");
    await c("Mein Fremdbild ansehen");
    await see("Eine sehr eigene Beobachtung");
    await c("Außenansicht");
    assert(!(await words()).includes("eigene Beobachtung"));
    console.log("change rejection and write private OK");
    await goto("gespraeche");
    await c(/Katja möchte dich/);
    await c("Lieber nicht", dlg);
    await close();
    await goto("gespraeche/jan");
    assert(!(await words()).includes("Jan de Wit"));
    await check("end");
    console.log("reject OK");
  } catch (err) {
    console.error(err.stack.slice(0, 600));
    await p.screenshot({ path: "deep-fail.png" });
    throw err;
  } finally {
    await b.close();
  }
}
(async () => {
  for (const t of [
    ["chromium", 1400],
    ["webkit", 390],
  ])
    await runCase(...t);
})().catch(() => process.exit(1));
