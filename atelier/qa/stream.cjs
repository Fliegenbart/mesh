// Run only against an isolated atelier server, e.g. --port 43856 --db /tmp/mesh-stream.sqlite
const { chromium, webkit } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const root = process.env.MESH_URL,
  out = process.env.MESH_EVIDENCE || "evidence";
assert(
  root &&
    new URL(root).hostname === "127.0.0.1" &&
    !["43870", "43880"].includes(new URL(root).port),
  "Set MESH_URL to an isolated local test service.",
);
fs.mkdirSync(out, { recursive: true });
const click = (p, k) =>
  p
    .locator('[data-act="' + k + '"]:visible')
    .first()
    .click();
const nav = (p, k) => p.locator('nav a[href="#' + k + '"]').click();
async function run(engine, width) {
  const b = await { chromium, webkit }[engine].launch({
    executablePath:
      engine === "webkit" ? process.env.MESH_WEBKIT : process.env.MESH_CHROMIUM,
  });
  const errors = [],
    requests = [];
  const watch = (p) => {
    p.setDefaultTimeout(4500);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (r.postData()) requests.push(r.postData());
    });
    return p;
  };
  const page = async () =>
    watch(
      await (
        await b.newContext({
          viewport: { width, height: 900 },
          reducedMotion: "reduce",
        })
      ).newPage(),
    );
  const p = await page(),
    c = (k) => click(p, k);
  const shot = async (label) => {
    await p.waitForTimeout(100);
    assert(
      await p.evaluate(() => document.body.scrollWidth <= innerWidth + 1),
      label + " overflow",
    );
    await p.screenshot({
      path: out + "/" + engine + width + "-" + label + ".png",
    });
  };
  const checkFirst = async (p, id) => {
    await p.waitForSelector("#entries article");
    assert.equal(
      await p.locator("#entries article").first().getAttribute("id"),
      "story-" + id,
    );
  };
  try {
    await p.goto(root);
    await c("example");
    await c("form");
    await p.waitForSelector("#draft");
    await shot("start");
    await c("s-seed");
    await checkFirst(p, "radio");
    await shot("today");
    await c("s-reply:radio");
    await p.fill("#thoughtReply", "Erst zuhören, dann erklären.");
    await c("s-send:radio");
    await c("s-intro:radio");
    await c("s-pair:radio-6");
    await c("s-connect:radio-6");
    await p.waitForSelector("dialog .duet");
    await shot("intro");
    await p.locator('dialog [data-act="s-tomorrow"]').click();
    await p.waitForSelector("#story-radio .insight");
    assert.match(
      await p.innerText("#story-radio"),
      /Jana und Mira haben beide Ja gesagt/,
    );
    assert.match(await p.innerText("#story-radio"), /Erst zuhören/);
    await shot("morning");
    await c("s-mark:radio");
    await p.locator(".possibility").getByText("Gemerkt").waitFor();
    await c("s-mark:radio");
    await c("s-reply:radio");
    assert.match(await p.innerText("dialog"), /zweiten Knopf/);
    await p.fill("#thoughtReply", "Den ersten Knopf länger drücken.");
    await c("s-answer:radio");
    await c("s-now");
    await p.waitForSelector(".pending");
    assert.equal(await p.locator(".insight").count(), 0);
    await nav(p, "post");
    await p.waitForSelector('[data-act="s-open:radio"]');
    await nav(p, "chancen");
    await c("s-save:radio");
    await p.reload();
    await p.getByText("Gemerkt", { exact: true }).first().waitFor();
    await nav(p, "profil");
    await c("s-signal:radio");
    await p.fill("#mine", "Frag mich, wenn du ein Gerät testen willst.");
    await c("add");
    await p.waitForFunction(() =>
      document.querySelector("#bio")?.value.includes("Gerät testen"),
    );
    assert(
      !requests.some((r) =>
        /Erst zuhören|länger drücken|Sprachnachrichten|Gerät testen/.test(r),
      ),
    );
    const q = watch(
      await (
        await b.newContext({ storageState: await p.context().storageState() })
      ).newPage(),
    );
    await q.clock.setFixedTime(new Date(Date.now() + 86400000));
    await q.goto(root);
    await q.waitForSelector("#story-radio .insight");
    assert.equal(await q.innerText("h1"), "Heute");
    await click(q, "s-filter:news");
    await checkFirst(q, "radio");
    await click(q, "s-reply:radio");
    assert.equal(
      await q.inputValue("#thoughtReply"),
      "Den ersten Knopf länger drücken.",
    );
    await q.close();
    const v = await page();
    await v.goto(root);
    await v.fill(
      "#thought",
      "Geheimwort: Ich habe eine App für eine Virus-Prognose gebaut. Taugt sie?",
    );
    await click(v, "form");
    await click(v, "s-seed");
    await checkFirst(v, "zahlen");
    assert(!requests.some((r) => r.includes("Geheimwort")));
    await click(v, "s-draft");
    await v.fill("#draft", "Wer kann eine Prognose kritisch prüfen?");
    await click(v, "create");
    await v.waitForSelector('[data-act="s-share"]');
    await p.goto(root);
    await p.waitForSelector("#entries");
    assert.equal(await p.locator(".local").count(), 0);
    await click(v, "s-share");
    await v.fill("#alias", "Kim");
    await click(v, "s-publish");
    await v.waitForSelector('[data-act="s-unshare"]');
    await p.reload();
    await p.waitForSelector("article.local");
    assert.match(await p.innerText(".local"), /Kim/);
    assert(!/Geheimwort/.test(await p.content()));
    const guest = await page();
    await guest.goto(await p.getAttribute(".local a", "href"));
    await guest.fill("#reply", "Ich schaue gern am Freitag in die Daten.");
    await guest.fill("#author", "Lou");
    await click(guest, "check");
    await click(guest, "send");
    await guest.getByText("Deine Antwort ist da").first().waitFor();
    await v.goto(root);
    await v.waitForSelector(".arrived");
    await v.locator(".arrived button").click();
    await v
      .getByText("Ich schaue gern am Freitag in die Daten.")
      .first()
      .waitFor();
    await click(v, "s-unshare");
    await click(v, "s-withdraw");
    await v.waitForSelector('[data-act="s-share"]');
    await p.reload();
    await p.waitForSelector("#entries");
    assert.equal(await p.locator("article.local").count(), 0);
    await c("s-tune");
    await c("s-topic:bauen");
    await c("s-topic:alltag");
    await c("s-topic:daten");
    await c("s-apply");
    await checkFirst(p, "zahlen");
    const reader = await page();
    await reader.goto(root + "#heute");
    await click(reader, "s-watch:radio");
    await click(reader, "s-tomorrow");
    await reader.waitForSelector("#story-radio .return-label");
    await reader.clock.setFixedTime(new Date(Date.now() + 86400000));
    await reader.reload();
    await reader.waitForSelector("#story-radio .return-label");
    assert.equal(await reader.innerText("h1"), "Heute");
    await click(reader, "s-filter:news");
    await checkFirst(reader, "radio");
    assert.deepEqual(errors, []);
    console.log(
      engine,
      width,
      "OK: personalization, follow-up, simulated intro, private draft, next calendar day, opt-in, real guest reply, withdrawal, topics",
    );
  } finally {
    await b.close();
  }
}
(async () => {
  for (const cfg of process.argv.length > 2
    ? process.argv.slice(2)
    : ["chromium:390", "chromium:1366", "webkit:390"]) {
    const [e, w] = cfg.split(":");
    await run(e, +w);
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
