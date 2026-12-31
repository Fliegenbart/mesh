const run = require("./util.cjs");
async function bridge(e, w) {
  const {
    b,
    p,
    click: c,
    see,
    shot,
    check,
    dlg,
    close,
    state: st,
    goto,
    assert,
  } = await run(e, w, w < 700 ? 844 : 920);
  const has = async (str) =>
    assert(
      (await p.locator("body").innerText()).includes(str),
      "Missing " + str,
    );
  const no = async (str) =>
    assert(
      !(await p.locator("body").innerText()).includes(str),
      "Wrong data " + str,
    );
  try {
    await c("Ich kenne jemanden");
    await c(/Hanna Stern/, dlg);
    await c("Beide getrennt fragen");
    await c(/Als Michael ansehen/);
    await no("Hanna");
    await no("gestern habe ich eine ganze");
    await shot("guest");
    await c("Ja, gerne");
    await see("Zwei Menschen, zwei Entscheidungen.");
    await c(/Als Hanna ansehen/);
    await no("Michael");
    await c("Ja, gerne");
    await see("Aus deiner Idee wurde ein Kontakt.");
    await shot("linked");
    await c("Morgen erleben", dlg);
    await see("Zwei haben");
    await c("Was daraus wurde", p.locator(".hero"));
    await see("die Kampagne spielen");
    await c(/Die beiden laden dich ein/);
    await c("Ich bin dabei");
    await see("Du sitzt mit am Tisch");
    await shot("third");
    await c("Im Rückblick ansehen");
    await see("Zwei Stunden auf einer leeren Bühne");
    await goto("profil");
    await see("Du siehst, wer sich kennenlernen sollte.");
    console.log("handoff true", e, w);
    await goto();
    await c("Im Kreis");
    await c("Ich kenne jemanden");
    await c(/Mina Park/, dlg);
    await c("Beide getrennt fragen");
    await c(/Als Mina ansehen/);
    await c("Nein, danke");
    await see("Diese Vorstellung ist beendet.");
    await close();
    await p.reload();
    assert.equal((await st()).pairs[0].closed, true);
    console.log("denied OK");
    await goto();
    await c("Was daraus wurde", p.locator(".tabs"));
    await c("Sprachnachricht abspielen");
    await p.waitForFunction(
      () => document.querySelector("audio").currentTime > 0.18,
    );
    await c("Pause");
    await p.locator("summary").first().click();
    await see("wie du mich gefragt hast");
    await shot("audio");
    console.log("audio OK");
    await goto();
    await c("Für dich", p.locator(".tabs"));
    await c("Stream filtern");
    await c("Arbeit", dlg);
    await check("filter");
    await c("Speichern", p.locator("article.post").first());
    await goto("gespeichert");
    await see("Kampagne");
    await c("Aus Gespeichert entfernen");
    await see("Für einen ruhigen Moment");
    await c("Etwas teilen");
    await dlg.locator("textarea").fill("NURPRIVATE-123");
    await dlg.locator("select").selectOption("private");
    await c("Privat behalten");
    await see("NURPRIVATE-123");
    await p.reload();
    await has("NURPRIVATE-123");
    await goto();
    await c("Im Kreis");
    await no("NURPRIVATE-123");
    await goto("aussen");
    await no("NURPRIVATE-123");
    console.log("bookmark private OK");
    await goto("profil");
    await c(/Prototyp · Tag 2/);
    await c("Neu beginnen", dlg);
    await c("Löschen und neu beginnen", dlg);
    await see("Guten Morgen");
    assert.equal((await st()).pairs.length, 0);
    await check("end");
    console.log("reset OK", w);
  } catch (e) {
    await p.screenshot({ path: "bridge-fail.png" });
    console.log(e.stack.slice(0, 700));
    throw e;
  } finally {
    await b.close();
  }
}
(async () => {
  for (const x of [
    ["chromium", 1366],
    ["webkit", 375],
  ])
    await bridge(...x);
})().catch(() => process.exit(1));
