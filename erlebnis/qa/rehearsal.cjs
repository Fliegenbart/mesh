const run = require("./util.cjs");
async function play(engine, w, mode) {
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
    state,
    assert,
  } = await run(engine, w, w < 760 ? 844 : 980);
  const within = (t) => c(t, dlg);
  const has = async (text) =>
    assert(
      (await p.locator("body").innerText()).includes(text),
      "Missing " + text,
    );
  const missing = async (text) =>
    assert(
      !(await p.locator("body").innerText()).includes(text),
      "Unexpected " + text,
    );
  const axe = async () => {
    await p.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    const v = await p.evaluate(async () =>
      (
        await axe.run(document, {
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
          },
        })
      ).violations.map((o) => [
        o.id,
        o.nodes[0].target[0],
        o.nodes[0].failureSummary.slice(0, 200),
      ]),
    );
    assert.deepEqual(v, []);
  };
  try {
    const nav = w < 761 ? "Chancen" : "Möglichkeiten";
    if (mode === "skip") {
      await goto("profil");
      await c(/Auf Anfrage/, p.locator(".maincol"));
      await within("Gerade keine Anfragen");
      await goto();
    }
    await c("Ich kenne jemanden");
    await within(/Hanna Stern/);
    await within("Beide getrennt fragen");
    await within(/Als Michael ansehen/);
    await c("Ja, gerne");
    assert.equal(await p.locator(".thread").count(), 0);
    await within(/Als Hanna ansehen/);
    await c("Ja, gerne");
    await close();
    await shot("connectedmap");
    await axe();
    assert.equal(await p.locator(".inpath").count(), 3);
    await c("Zur Vorstellung");
    await within("Morgen erleben");
    await c("Was daraus wurde", p.locator(".hero"));
    await within(/Die beiden laden dich ein/);
    await within("Ich bin dabei");
    await shot("rehearse");
    await axe();
    await within(/Welchen Satz erzählen/);
    if (mode === "skip") {
      await within("Andere Frage");
      await within(/Wem glauben Sie/);
    }
    if (mode === "withdraw") {
      await within("Zusage zurückziehen");
      await close();
      await c("Eine Woche später");
      await missing("Die Frau in der letzten Reihe.");
      assert(!(await state()).pairs[0].performed);
      console.log("withdrawal OK", engine, w);
      return;
    }
    if (mode === "full") {
      await close();
      await c(nav);
      await c(/Katja hat an dich gedacht/);
      await within("Ja, gerne");
    }
    await within("Eine Woche später");
    await see("Die Frau in der");
    await shot("newhero");
    await c("Nach der Probe", p.locator(".hero"));
    await see("Michael schreibt dir");
    await shot("rehearsal-view");
    await axe();
    if (mode === "skip") {
      await has("Dem Sohn.");
      await missing("950 €");
      await missing("Erst mal reden");
      await within(/Was Michael in dir sieht/);
      await see("die richtige Stimme");
      await c("Außenansicht");
      await missing("die richtige Stimme");
      console.log("opt out & question 3 OK", engine, w);
      return;
    }
    await has("Birne");
    await has("950 €");
    await within("Erst mal reden");
    await shot("paid");
    await within("Gespräch vorschlagen");
    await within(/Dein Gespräch mit Michael/);
    await see("letzten Reihe sitzt");
    await p.reload();
    await see("letzten Reihe sitzt");
    await c(nav);
    await shot("livingmap");
    await axe();
    await c("Nächste Verbindung");
    await see("Zwei Kurven und ein Kontakt");
    await shot("altmap");
    await c("Vorherige Verbindung");
    await see("Von deiner Idee auf die Bühne");
    await c("Nach der Probe", p.locator(".mapstory"));
    await within(/Was Michael in dir sieht/);
    await see("Du lässt dich von einer Antwort überraschen.");
    await shot("stageproof");
    await c("Vorschlag prüfen");
    await within("Freigabe prüfen");
    await within("Für andere freigeben");
    await has("welche Bilder und Worte");
    await missing("Birne");
    await missing("950 €");
    const [download] = await Promise.all([
      p.waitForEvent("download"),
      c("Als Text mitnehmen"),
    ]);
    const str = require("fs").readFileSync(await download.path(), "utf8");
    assert(
      str.includes("welche Bilder und Worte") &&
        !str.includes("Birne") &&
        !str.includes("950 €"),
    );
    await check("finish");
    console.log(
      "2 consents + day 2 + rehearsal + day 8 + request + switch map + quote kept private in export OK",
      engine,
      w,
    );
  } catch (e) {
    await p.screenshot({ path: "rehearsal-fail.png" });
    console.error(e.stack.slice(0, 670));
    throw e;
  } finally {
    await b.close();
  }
}
(async () => {
  for (const t of [
    ["chromium", 1440, "full"],
    ["webkit", 390, "full"],
    ["chromium", 320, "skip"],
    ["webkit", 375, "withdraw"],
  ])
    await play(...t);
})().catch(() => process.exit(1));
