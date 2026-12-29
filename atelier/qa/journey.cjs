const { chromium, webkit } = require("playwright"),
  A = require("node:assert/strict"),
  fs = require("fs");
const root = process.env.MESH_URL || "http://127.0.0.1:43840/",
  out = process.env.MESH_EVIDENCE || "evidence";
fs.mkdirSync(out, { recursive: true });
const run = async (engine, w) => {
  const b = await (engine === "webkit" ? webkit : chromium).launch({
    executablePath:
      engine === "webkit" ? process.env.MESH_WEBKIT : process.env.MESH_CHROMIUM,
  });
  const errors = [];
  const page = async () => {
    const p = await b.newPage({
      bypassCSP: !!process.env.AXE,
      viewport: { width: w, height: 844 },
      hasTouch: w <= 430,
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(4000);
    p.on("pageerror", (e) => errors.push(e.message));
    return p;
  };
  const click = async (p, a) =>
    p
      .locator('[data-act="' + a + '"]')
      .first()
      .click();
  const see = async (p, s) =>
    p.getByText(s, { exact: false }).first().waitFor();
  const shot = async (p, s) => {
    await p.screenshot({
      path: out + "/" + engine + w + s + ".png",
      fullPage: true,
    });
    A(
      await p.evaluate(() => document.body.scrollWidth <= innerWidth + 1),
      s + " overflow",
    );
    if (w === 390 && engine === "chromium" && process.env.AXE) {
      await p
        .addScriptTag({ path: require.resolve("axe-core/axe.min.js") })
        .catch(() => {});
      let result = await p.evaluate(async () =>
        window.axe
          ? (
              await axe.run(document, {
                runOnly: {
                  type: "tag",
                  values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
                },
              })
            ).violations.map(
              (v) => v.id + ":" + v.nodes.map((n) => n.target[0]),
            )
          : null,
      );
      console.log("axe", s, result);
    }
  };
  try {
    const p = await page(),
      g = await page(),
      r = await page();
    await p.goto(root);
    await see(p, "Frage formen");
    await shot(p, "home");
    await click(p, "form");
    await see(p, "Schreib einen Gedanken");
    await p.fill(
      "#thought",
      "Ich baue ein Radio. Ich schäme mich, weil ich nicht weiß, wie das geht.",
    );
    await click(p, "form");
    await p.locator("#draft").waitFor();
    A(!(await p.inputValue("#draft")).includes("schäme"));
    await shot(p, "draft");
    await click(p, "create");
    await see(p, "Gastansicht öffnen");
    await shot(p, "share");
    const url = await p.locator("a[target]").getAttribute("href");
    await g.goto(url);
    await g.locator("#reply").waitFor();
    A(!(await g.content()).includes("schäme"));
    await shot(g, "guest");
    const msg =
      "Du hast die Bedienung getestet. <b>Die Pause</b> ist entscheidend.";
    await g.fill("#reply", msg);
    await g.reload();
    await g.locator("#reply").waitFor();
    A.equal(await g.inputValue("#reply"), msg);
    await g.fill("#author", "Lou");
    await click(g, "introduce");
    await click(g, "check");
    await click(g, "send");
    await see(g, "Deine Antwort ist da");
    await shot(g, "thanks");
    const ticket = await g.inputValue("#link");
    await r.goto(ticket);
    await see(r, "Anfrage öffnen");
    A(!/Radio|Lou|entscheidend/.test(await r.innerText("body")));
    await click(r, "join");
    await see(r, "Ja, Kontakt angeben");
    await shot(r, "beforeYes");
    await click(p, "refresh");
    await see(p, "Die Pause");
    await shot(p, "reply");
    await p.getByText("Ja, Kontakt angeben").click();
    await p.fill("#contact", "Pia im Atelier");
    await p.getByText("Zustimmen", { exact: true }).click();
    await see(p, "Deine Zusage steht");
    await r.reload();
    await see(r, "Ja, Kontakt angeben");
    A(!(await r.innerText("body")).includes("Pia"));
    await r.getByText("Ja, Kontakt angeben").click();
    await r.fill("#contact", "Kai im Hof");
    await r.getByText("Zustimmen", { exact: true }).click();
    await see(r, "Pia im Atelier");
    await shot(r, "both");
    await p.reload();
    await see(p, "Kai im Hof");
    await p.fill("#outcome", "Das Radio braucht nur einen Knopf.");
    await click(p, "outcome");
    await see(p, "Rückblick für deine Gäste verfügbar");
    await g.reload();
    await see(g, "nur einen Knopf");
    A(!/Pia|Kai/.test(await g.innerText("body")));
    await click(p, "take:0");
    const bio = "Frag mich, wenn du eine Bedienung testen möchtest.";
    await p.fill("#mine", bio);
    await click(p, "add");
    await p.locator("#bio").waitFor();
    A.equal(await p.inputValue("#bio"), bio);
    await click(p, "save");
    await see(p, "Privates Profil gespeichert");
    await p.reload();
    await p.locator("#bio").waitFor();
    A.equal(await p.inputValue("#bio"), bio);
    await shot(p, "profile");
    await click(p, "export");
    const download = p.waitForEvent("download");
    await click(p, "download");
    const path = await (await download).path();
    A.equal(fs.readFileSync(path, "utf8"), bio);
    await p.locator('[data-act^="detail:"]').first().click();
    await see(p, "Kai im Hof");
    await click(p, "archive");
    await click(p, "confirmed:archive");
    await see(p, "Ablage");
    await p.locator('[data-act^="detail:"]').first().click();
    await click(p, "restore");
    await see(p, "Einladung geschlossen");
    const late = await page();
    await late.goto(url);
    await see(late, "Frage nicht verfügbar");
    A.deepEqual(errors, []);
    console.log(engine, w, "OK");
  } finally {
    await b.close();
  }
};
(async () => {
  for (const t of process.argv.slice(2)) {
    const [name, width] = t.split(":");
    await run(name, +width);
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
