const { chromium, webkit } = require("playwright"),
  A = require("node:assert/strict"),
  cp = require("node:child_process");
const root = "http://127.0.0.1:43890/";
const engine = process.argv[2] || "chromium";
const cli = (...args) =>
  cp
    .execFileSync("python3", ["pilot.py", ...args], { encoding: "utf8" })
    .trim();
const shot = async (p, id) => {
  await p.screenshot({
    path: (process.env.PILOT_OUT || "/tmp") + "/" + engine + "-" + id + ".png",
    fullPage: true,
  });
  A(
    await p.evaluate(() => document.body.scrollWidth <= innerWidth + 1),
    id + " overflow",
  );
};
const click = async (p, k) =>
  p
    .locator('[data-act="' + k + '"]:visible')
    .first()
    .click();
const see = (p, s) => p.getByText(s, { exact: false }).first().waitFor();
const go = async (p, k) => p.locator('nav a[href="#' + k + '"]').click();
async function run() {
  A(
    process.env.PILOT_DB?.endsWith("pilot-test.sqlite") &&
      !process.env.PILOT_ORIGIN,
  );
  const b = await { chromium, webkit }[engine].launch({
    executablePath:
      engine === "chromium"
        ? process.env.MESH_CHROMIUM
        : process.env.MESH_WEBKIT,
  });
  const errors = [],
    sent = [];
  const page = async (w) => {
    let p = await b.newPage({ viewport: { width: w, height: 850 } });
    p.setDefaultTimeout(4500);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (r.postData()) sent.push(r.postData());
    });
    return p;
  };
  try {
    const links = cli("invite", "3", "--wave", "Test")
      .split("\n")
      .map((l) => l.split(" ")[1]);
    const [a, g, r] = await Promise.all([page(1320), page(390), page(320)]);
    const names = ["Sam", "Lou", "Kai"].map((n) => n + links[0].slice(-4));
    for (const [i, p] of [a, g, r].entries()) {
      await p.goto(links[i]);
      await p.waitForSelector("#alias");
      await shot(p, "invite" + i);
      await p.fill("#alias", names[i]);
      await p.check("#ok");
      await click(p, "join");
      await p.waitForSelector("#thought");
      if (i) await click(p, "read");
    }
    const q = await page(390);
    await q.goto(links[0]);
    await q.fill("#alias", "Probe");
    await q.check("#ok");
    await click(q, "join");
    await see(q, "abgelaufen");
    await a.fill("#thought", "Mein Prognosemodell ist mir peinlich.");
    await click(a, "form");
    await a.fill(
      "#draft",
      "Wie prüfe ich meinen Forecast für eine Bibliothek?",
    );
    await click(a, "ask");
    await a.waitForSelector("article");
    A(!sent.some((r) => r.includes("peinlich")));
    const id = (await a.locator("article").first().getAttribute("id")).split(
      "-",
    )[1];
    await g.reload();
    await click(g, "reply:" + id);
    await g.fill("#body", "Nur wir zwei sehen diesen Satz.");
    await click(g, "replyNow:" + id);
    await see(g, "Nur wir zwei");
    await click(g, "intro:" + id);
    await g.locator("#other").selectOption({ label: names[2] });
    await click(g, "connect:" + id);
    await see(g, "Zwei getrennte");
    await a.reload();
    await see(a, "Nur wir zwei");
    await a.getByText("Das hat geholfen", { exact: true }).first().click();
    await a
      .locator("strong")
      .filter({ hasText: "Das hat geholfen" })
      .first()
      .waitFor();
    await a.getByText("Ja, Kontakt angeben").first().click();
    await a.fill("#contact", "Sam am Mittwoch");
    await a.getByText("Zustimmen", { exact: true }).click();
    await see(a, "Zusage zurückziehen");
    await r.reload();
    await see(r, "Ja, Kontakt angeben");
    A(!/Nur wir zwei|Sam am Mittwoch/.test(await r.innerText("body")));
    await r.getByText("Ja, Kontakt angeben").first().click();
    await r.fill("#contact", "Kai am Montag");
    await r.getByText("Zustimmen", { exact: true }).click();
    await see(r, "Sam am Mittwoch");
    await go(a, "kreis");
    await see(a, "Kai am Montag");
    await click(a, "result:" + id);
    await a.fill("#body", "Ich habe den Vergleich ausprobiert. Danke!");
    await click(a, "resultNow:" + id);
    await see(a, "Vergleich ausprobiert");
    await g.reload();
    await see(g, "Neu für dich");
    await shot(g, "morning");
    await click(g, "mode:news");
    await click(g, "seen:" + id);
    await g
      .locator('[data-act="seen:' + id + '"]')
      .waitFor({ state: "detached" });
    await go(g, "kreis");
    await see(g, "Beide haben zugestimmt");
    A(!/Sam am Mittwoch|Kai am Montag/.test(await g.innerText("body")));
    await go(g, "ich");
    await see(g, "Nur wir zwei");
    await go(a, "heute");
    await a.waitForSelector("article");
    await shot(a, "today");
    await go(r, "heute");
    await r.locator("#post-" + id + " details summary").click();
    await click(r, "flag:" + id);
    await click(r, "confirm:flag-" + id);
    await r.locator("#post-" + id).waitFor({ state: "detached" });
    A(cli("flags").includes("Meldungen"));
    await click(a, "remove:" + id);
    await click(a, "confirm:remove-" + id);
    await a.locator("#post-" + id).waitFor({ state: "detached" });
    await go(r, "ich");
    await click(r, "leave");
    await click(r, "confirm:leave-0");
    await see(r, "persönliche Einladung");
    A.deepEqual(errors, []);
    console.log(
      engine,
      "OK • 3 browsers, single-use, private reply, intro, helpful, result, report, remove, leave",
    );
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(
    e.message.slice(0, 400),
    e.stack
      .split("\n")
      .filter((l) => l.includes("check.cjs"))
      .join("\n"),
  );
  process.exitCode = 1;
});
