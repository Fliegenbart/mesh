// Eight isolated, synthetic people in a disposable pilot. Never run on a configured pilot.
const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  { execFileSync } = require("node:child_process");
const { chromium, webkit } = require("playwright");
const origin = "http://127.0.0.1:43890";
assert(
  !process.env.PILOT_ORIGIN &&
    /mesh-local-qa-[^/]+\/pilot-test\.sqlite$/.test(process.env.PILOT_DB),
);
const links = JSON.parse(fs.readFileSync(0, "utf8"));
assert(
  links.length === 8 &&
    links.every((u) => u.startsWith(origin + "/#beitritt/")),
);
const args = process.argv.slice(2);
const safari = args.includes("webkit"),
  engine = safari ? "webkit" : "chromium";
const out = process.env.MESH_EVIDENCE;
if (out) fs.mkdirSync(out, { recursive: true });
const axeIssues = [];
const errors = [],
  redact = (s) => String(s).replace(/[a-zA-Z0-9_-]{43,}/g, "[redacted]");
const names = [
  "Toni",
  "Sara Novak",
  "Noa",
  "Mila B.",
  "Paul",
  "Eda",
  "Levi",
  "Ali",
];
let browser,
  step = "start";
const label = (s) => {
  step = s;
  console.log(engine, "·", s);
};
const btn = (scope, name) =>
  scope.getByRole("button", { name, exact: typeof name === "string" });
const dialog = (p) => p.locator("dialog[open]");
const click = async (p, t) => btn(p, t).click();
const yes = async (p, t) =>
  p
    .getByText(t, { exact: typeof t === "string" })
    .first()
    .waitFor({ state: "visible" });
const by = async (p, t) => {
  await p.getByText(t, { exact: true }).first().click();
};
const gone = async (p) => dialog(p).waitFor({ state: "hidden" });
const fresh = async (p) => {
  await p.reload();
  await p.locator(".shell").waitFor();
};
const api = (p, action = "view", fields = {}) =>
  p.evaluate(
    async ({ action, fields }) => {
      const r = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...fields }),
      });
      const data = await r.json();
      return { ...data, code: r.status };
    },
    { action, fields },
  );
const ok = async (...params) => {
  let r = await api(...params);
  assert.equal(r.code, 200, params[1] + ": " + r.error);
  return r;
};
const wait = async (p, selector) => p.locator(selector).first().waitFor();
async function capture(p, key, width, height = 960) {
  if (width) await p.setViewportSize({ width, height });
  await p.evaluate(() => document.fonts.ready);
  if (out) await p.waitForTimeout(110);
  const issues = await p.evaluate(() => {
    let d = document.documentElement;
    const checks = [];
    if (d.scrollWidth > d.clientWidth + 2)
      checks.push("page " + d.scrollWidth + ">" + d.clientWidth);
    for (const el of document.querySelectorAll(
      "button,article,.sheet,.row,.top,.layout,.profiletop,.entry main,.box,.stack,.reentry,.tabs,.hero,.maincol,.talkbody,dialog[open],.door",
    ))
      if (el.clientWidth > 0 && el.clientWidth + 4 < el.scrollWidth)
        checks.push(
          el.nodeName +
            "." +
            el.className +
            "+" +
            (el.scrollWidth - el.clientWidth),
        );
    return [...new Set(checks)].slice(0, 6);
  });
  if (issues.length) errors.push([key, issues.join(",")]);
  if (
    args.includes("axe") &&
    [
      "gast",
      "solo",
      "einladung",
      "heute-mobil",
      "vorschau",
      "gespraech",
      "zusage",
      "zu-dritt",
      "karte-mobil",
      "profil-mobil",
      "naechster-tag",
    ].includes(key)
  ) {
    await p.evaluate(require("axe-core").source);
    const results = await p.evaluate(async () => {
      let report = await window.axe.run(document, {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
        },
      });
      return report.violations.map((v) => [
        v.id,
        v.nodes.slice(0, 3).map((n) => n.target.join(" ")),
        v.nodes[0].failureSummary?.slice(0, 175),
      ]);
    });
    if (results.length) axeIssues.push([key, results]);
  }
  // Playwright injects inline "body {}" in WebKit screenshots. Keep the app's CSP intact.
  if (out && !safari)
    await p.screenshot({
      path: path.join(out, engine + "-" + key + ".png"),
      animations: "allow",
      caret: "initial",
      fullPage: !(await dialog(p).count()),
    });
}
async function tab(width = 1410, height = 940) {
  let p = await browser.newPage({
    viewport: { width, height },
    locale: "de-DE",
    timezoneId: "Europe/Berlin",
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(5500);
  p.on("pageerror", (e) => errors.push([step, redact(e.message)]));
  p.on("console", (e) => {
    if (e.type() === "error" && !e.text().includes("status of 4"))
      errors.push([step, redact(e.text()).slice(0, 200)]);
  });
  p.on("request", (r) => {
    if (
      !r.url().startsWith(origin + "/") &&
      !r.url().startsWith("blob:") &&
      !r.url().startsWith("data:")
    )
      errors.push([step, "external resource"]);
    if (r.postData()?.includes("PRIVATNURHIER"))
      errors.push([step, "private conversation escaped"]);
  });
  return p;
}
async function join(n, width = 1410, legacy = false) {
  const p = await tab(width, width < 650 ? 852 : 960);
  if (legacy) {
    await p.goto(origin);
    await wait(p, ".door");
    await ok(p, "join", {
      alias: names[n],
      token: links[n].split("/").at(-1),
      accepted: true,
    });
    await ok(p, "ask", {
      body: "Ich habe eine Vorhersage gebaut. Wie merke ich, ob sie mehr kann als ein Blick auf letzte Woche?",
      topic: "daten",
    });
    await ok(p, "ask", {
      body: "Wem könnte ich einen unfertigen Text zeigen?",
      topic: "kultur",
    });
    await ok(p, "ask", {
      body: "Wer würde mit mir einen Nachmittag lang in einer Werkstatt etwas ausprobieren?",
      topic: "handwerk",
    });
    await fresh(p);
  } else {
    await p.goto(links[n]);
    await wait(p, "#alias");
    assert(!p.url().includes("beitritt"));
    assert.equal((await api(p)).uid, null);
    if (n === 1) {
      await capture(p, "einladung");
      await capture(p, "einladung-breit", 1440, 960);
      await p.setViewportSize({ width: 390, height: 852 });
    }
    assert(await btn(p, "Dem Kreis beitreten").isDisabled());
    await p.locator("#alias").fill(names[n]);
    await p.locator("#ok").check();
    await click(p, "Dem Kreis beitreten");
    await wait(p, ".shell");
  }
  assert.equal((await ok(p)).uid, n + 1);
  return p;
}
async function main() {
  browser = await (safari ? webkit : chromium).launch(
    safari
      ? { executablePath: process.env.MESH_WEBKIT || undefined }
      : { channel: process.env.MESH_CHROME || undefined },
  );
  label("Zugangsseite");
  const guest = await tab(1440);
  await guest.goto(origin);
  await yes(guest, "Bist du eingeladen?");
  await capture(guest, "gast", 1440);
  await capture(guest, "gast-mobil", 390, 844);
  assert((await api(guest)).members === undefined);
  label("Bestehendes Profil mit drei Fragen");
  const a = await join(0, 1518, true);
  await capture(a, "alt", 1518, 1036);
  await click(a, "Ansehen");
  await click(dialog(a), "Einwilligen und aktivieren");
  await gone(a);
  await capture(a, "solo", 1518, 1036);
  label("Einladung und Beitritt auf dem Smartphone");
  const b = await join(1, 390);
  await capture(b, "heute-mobil");
  await capture(b, "heute", 1518, 1036);
  await capture(b, "heute-klein", 320, 720);
  assert.equal(
    (
      await api(guest, "join", {
        alias: "zweite",
        token: links[1].split("/").at(-1),
        accepted: true,
      })
    ).code,
    403,
  );
  await b.setViewportSize({ width: 390, height: 844 });
  if (args.includes("quick")) return;
  await flow(a, b, guest);
}
main()
  .catch((e) => {
    console.error("FAIL", step, redact(e.stack).slice(0, 1800));
    process.exitCode = 1;
  })
  .finally(async () => {
    if (axeIssues.length) {
      console.error(JSON.stringify(axeIssues));
      process.exitCode = 1;
    }
    if (errors.length) {
      console.error(errors.slice(0, 12));
      process.exitCode = 1;
    }
    if (browser) await browser.close();
    if (!process.exitCode) console.log(engine, "OK");
  });

async function flow(a, b, guest) {
  const post = (p, id = 1) => p.locator('[data-post="' + id + '"]');
  const inSheet = (p, name) => click(dialog(p), name);
  const show = async (p, t) => {
    await fresh(p);
    await yes(p, t);
  };
  const text = (p, v) => p.locator("textarea").first().fill(v);
  const chat = async (p, v) => {
    await text(p, v);
    await click(p, "Nachricht senden");
    await yes(p, v);
  };
  const group = async (p, v) => {
    await text(p, v);
    await click(p, "An beide senden");
    await yes(p, v);
  };
  const nav = async (p, t) =>
    click(
      p.locator(p.viewportSize().width <= 760 ? ".mobileNav" : ".rail nav"),
      t,
    );
  const first = async (p, t) => btn(p, t).first().click();
  label("Privates Sortieren und Freigabe mit Vorschau");
  await click(b, "Gespräch beginnen");
  await text(
    b,
    "PRIVATNURHIER Ich vertraue meiner Prognose nicht. Wer kann diese Vorhersage auf die Probe stellen?",
  );
  await click(b, "Erzählen");
  await yes(b, /Mit welchem einfachen Vergleich/);
  await capture(b, "gespraech");
  await text(b, "PRIVATNURHIER Ein simpler Vergleich mit dem Vorjahr.");
  await click(b, "Weiterdenken");
  await yes(b, /Wer dürfte dir/);
  await click(b, "Für heute reicht’s");
  await click(b, "Anders sagen");
  await text(b, "PRIVATNURHIER eine eigene Beobachtung.");
  await click(b, "Änderung übernehmen");
  await click(b, "Das passt zu mir");
  await yes(b, "Privat gemerkt");
  await click(b, "Eine Frage formulieren");
  assert(
    !(await dialog(b).locator("textarea").inputValue()).includes(
      "PRIVATNURHIER",
    ),
  );
  const body =
    "Wer hätte Lust, einen verregneten Nachmittag mit mir in der Stadtbibliothek zu verbringen? Ich möchte sehen, wer sich hier überhaupt noch zum Lesen trifft.";
  await text(dialog(b), body);
  await dialog(b).locator("select").last().selectOption("kultur");
  await inSheet(b, "Vorschau");
  await capture(b, "vorschau");
  assert.equal((await ok(a)).posts.length, 3);
  await inSheet(b, "Im Kreis teilen");
  await gone(b);
  await yes(b, body);
  assert(
    !(
      await b.evaluate(
        () => JSON.stringify(localStorage) + JSON.stringify(sessionStorage),
      )
    ).includes("PRIVATNURHIER"),
  );
  await fresh(b);
  assert.equal((await ok(b)).posts.length, 4);
  assert(!JSON.stringify(await ok(a)).includes("PRIVATNURHIER"));
  label("Acht Plätze · News, Speichern, privates Mitdenken");
  const [c, d, e, f, g, h] = await Promise.all(
    [2, 3, 4, 5, 6, 7].map((n) => join(n, n === 2 ? 390 : 1240)),
  );
  await nav(b, "Heute");
  await fresh(b);
  assert.equal((await ok(b)).members.length, 8);
  await click(post(b), "Speichern");
  await wait(b, '[data-post="1"] [aria-label="Aus Gespeichert entfernen"]');
  await click(post(b), "Kenne ich");
  await wait(b, '[data-post="1"] .marked');
  await click(post(b), "Mitdenken");
  const answer =
    "Nimm auch die schlichteste Methode als Vergleich. Ich helfe dir beim ersten Test.";
  await text(dialog(b), answer);
  await inSheet(b, "Privat antworten");
  await gone(b);
  await yes(b, answer);
  assert(!JSON.stringify(await ok(c)).includes(answer));
  await fresh(a);
  await yes(a, "Eine private Antwort");
  await capture(a, "neues", 1440);
  await click(post(a), "Eine private Antwort");
  await yes(a, answer);
  await click(a, "Das hat geholfen");
  await yes(a, "Das hat geholfen.");
  await fresh(b);
  await yes(b, "Das hat geholfen.");
  await nav(b, "Profil");
  await yes(b, "Dein Blick hat geholfen.");
  await nav(b, "Heute");
  label("Ich kenne jemanden · zwei getrennte Entscheidungen");
  await click(post(b), "Ich kenne jemanden");
  await inSheet(b, /^Noa/);
  await inSheet(b, "Beide getrennt fragen");
  await yes(b, "Zwei Menschen, zwei Entscheidungen.");
  await inSheet(b, "Alles klar");
  await nav(a, "Heute");
  await fresh(a);
  await click(a, "Vorschlag ansehen");
  await yes(a, "Möchtest du die Person kennenlernen?");
  assert(!(await dialog(a).innerText()).includes("Noa"));
  await inSheet(a, "Ja, gerne");
  await yes(a, "Deine Zusage steht.");
  assert.equal((await ok(b)).pairs[0].status, "waiting");
  assert.equal((await ok(c)).pairs[0].peer, undefined);
  assert.equal((await ok(d)).pairs.length, 0);
  await fresh(c);
  await click(c, "Vorschlag ansehen");
  await yes(c, "Möchtest du die Person kennenlernen?");
  assert(!(await dialog(c).innerText()).includes("Toni"));
  await capture(c, "zusage");
  await inSheet(c, "Ja, gerne");
  await yes(c, "Ihr habt beide Ja gesagt.");
  await inSheet(c, "Unter vier Augen schreiben");
  const letter = "Ich würde mit dir zuerst ein Beispiel durchgehen.";
  await chat(c, letter);
  await fresh(a);
  await nav(a, "Gespräche");
  await by(a, letter);
  await yes(a, letter);
  assert(!JSON.stringify(await ok(b)).includes(letter));
  label("Privatnachricht, Gespräch zu dritt und gezeichnete Verbindung");
  await click(c, /^Eure Vorstellung/);
  await inSheet(c, "Zu dritt schreiben");
  const together =
    "Sara, hast du am Donnerstag auch Zeit? Zu dritt haben wir mehr Blickwinkel.";
  await group(c, together);
  await fresh(b);
  await nav(b, "Gespräche");
  await by(b, together);
  await yes(b, together);
  await capture(b, "zu-dritt");
  assert(!JSON.stringify(await ok(d)).includes(together));
  await nav(b, "Chancen");
  await wait(b, ".mapstory");
  await capture(b, "karte-mobil");
  await capture(b, "karte", 1440);
  await capture(b, "karte-tablet", 820, 1000);
  await b.setViewportSize({ width: 390, height: 854 });
  label("Fremdbild, Freigabe, Foto und persönliche Grenzen");
  await nav(b, "Profil");
  await click(b, /^Jemanden um ein Fremdbild/);
  await inSheet(b, "Toni");
  await inSheet(b, /^Wofür würdest/);
  await inSheet(b, "Toni fragen");
  await gone(b);
  await fresh(a);
  await nav(a, "Gespräche");
  await first(a, /^Sara bittet dich/);
  const witness =
    "Beim Umbau hast du der stillsten Person zuerst zugehört. Damit kam der entscheidende Hinweis.";
  await text(dialog(a), witness);
  await inSheet(a, "Privat antworten");
  await gone(a);
  await fresh(b);
  await yes(b, /Beim Umbau hast/);
  await capture(b, "profil-mobil");
  assert(!JSON.stringify(await ok(c)).includes(witness));
  await first(b, "In eigene Worte fassen");
  const bio = "Man darf mich fragen, wenn in einer Gruppe Perspektiven fehlen.";
  await text(dialog(b), bio);
  await dialog(b).locator("select").selectOption("paid");
  await inSheet(b, "Freigabe prüfen");
  assert(!JSON.stringify(await ok(c)).includes(bio));
  await inSheet(b, "Für den Kreis freigeben");
  await gone(b);
  await yes(b, bio);
  assert(!(await b.locator(".maincol").innerText()).includes(witness));
  assert(JSON.stringify(await ok(c)).includes(bio));
  const dl = b.waitForEvent("download");
  await click(b, "Als Text mitnehmen");
  const exported = fs.readFileSync(await (await dl).path(), "utf8");
  assert(exported.includes(bio) && !exported.includes(witness));
  await click(b, "Nur für mich");
  await click(b, "Profilbild bearbeiten");
  await dialog(b)
    .locator("[type=file]")
    .setInputFiles(path.resolve("dist/coast.webp"));
  await inSheet(b, "Bild im Kreis zeigen");
  await gone(b);
  await wait(b, ".profiletop img");
  assert.equal(
    await b.locator(".profiletop img").evaluate((i) => i.naturalWidth),
    72,
  );
  const img = await b.locator(".profiletop img").getAttribute("src");
  assert.equal((await guest.request.get(origin + img)).status(), 404);
  assert.equal((await c.request.get(origin + img)).status(), 200);
  await capture(b, "profil", 1430);
  await click(b, "Profilbild bearbeiten");
  await inSheet(b, "Bild entfernen");
  await gone(b);
  assert.equal((await c.request.get(origin + img)).status(), 404);
  await click(b, /^„Beim Umbau/);
  await inSheet(b, "Rückmeldung entfernen");
  await inSheet(b, "Entfernen");
  await gone(b);
  assert(!JSON.stringify(await ok(a)).includes(witness));
  label("Persönliche Projektanfrage nach bewusster Freigabe");
  await fresh(d);
  await click(d, "8 im Kreis");
  await inSheet(d, /^Sara Novak/);
  await inSheet(d, "Projekt anfragen");
  const why = "Mir hat gefallen, wie du unserer Gruppe Raum gegeben hast.";
  const offer = "Magst du das nächste Gespräch mit mir moderieren?";
  await dialog(d).locator("textarea").first().fill(why);
  await dialog(d).locator("textarea").last().fill(offer);
  await dialog(d)
    .getByLabel("Zeitraum und Honorar")
    .fill("März, ein Abend, 500 Euro");
  await inSheet(d, "Nachricht prüfen");
  assert(!JSON.stringify(await ok(b)).includes(offer));
  await inSheet(d, "Privat senden");
  await gone(d);
  await yes(d, /nächste Gespräch/);
  assert(JSON.stringify(await ok(b)).includes(offer));
  assert(!JSON.stringify(await ok(a)).includes(offer));
  await nav(d, "Heute");
  label("Rückblick und nächster Besuch");
  await nav(a, "Heute");
  await click(post(a), "Was daraus wurde");
  const update =
    "Der einfache Vergleich hat mir tatsächlich einen Fehler gezeigt. Danke fürs Mitdenken!";
  await text(dialog(a), update);
  await inSheet(a, "Rückblick teilen");
  await gone(a);
  await yes(a, update);
  execFileSync("python3", [
    "-B",
    "-c",
    "import pilot; assert pilot.LOCAL and pilot.DB.name=='pilot-test.sqlite'\nwith pilot.connection() as db: db.execute('INSERT OR IGNORE INTO visit VALUES(2,?)',(pilot.day(pilot.now())-1,))",
  ]);
  await nav(b, "Heute");
  await fresh(b);
  await yes(b, "Was hat dich heute zurückgebracht?");
  await b.locator(".maincol select").first().selectOption({ index: 1 });
  await click(b, "Antwort geben");
  await b
    .getByText("Was hat dich heute zurückgebracht?")
    .waitFor({ state: "hidden" });
  await capture(b, "naechster-tag", 1440);
  await click(b.locator(".tabs"), "Was daraus wurde");
  await yes(b, update);
  await click(b, "Als gelesen markieren");
  await btn(b, "Als gelesen markieren").waitFor({ state: "hidden" });
  label("Projekte, Personalisierung, Tagesfrage, Grenzfälle");
  await click(d, "Etwas teilen");
  await dialog(d).locator("select").first().selectOption("project");
  await text(
    dialog(d),
    "Ich suche einen zweiten Blick auf einen Workshop mit Nachbarschaftsinitiativen.",
  );
  await dialog(d).getByLabel("Honorar oder Rahmen").fill("600 € für einen Tag");
  await dialog(d)
    .getByLabel("Ort und Zeitraum (optional)")
    .fill("Berlin · im März");
  await inSheet(d, "Vorschau");
  await inSheet(d, "Im Kreis teilen");
  await gone(d);
  await nav(b, "Möglichkeiten");
  await fresh(b);
  await yes(b, /600 € für einen Tag/);
  await nav(b, "Heute");
  await click(b.locator(".tabs"), "Für dich");
  await yes(b, "Du bist offen für berufliche Anfragen");
  await click(b.locator(".table"), "Antworten");
  await text(
    dialog(b),
    "Was ich unterschätzt habe? Dass die beste Idee meistens eine Frage war.",
  );
  await inSheet(b, "Vorschau");
  await inSheet(b, "Im Kreis teilen");
  await gone(b);
  await nav(c, "Heute");
  await fresh(c);
  await yes(c, /Was ich unterschätzt/);
  await nav(e, "Heute");
  await fresh(e);
  await click(e.locator(".table"), "Für mich weiterdenken");
  await text(e.locator(".table"), "PRIVATNURHIER ein Gedanke");
  await click(e, "Als Notiz merken");
  await nav(e, "Mein Profil");
  await yes(e, /PRIVATNURHIER ein Gedanke/);
  await nav(e, "Heute");
  await click(e, "Stream filtern");
  await inSheet(e, "Daten & Forschung");
  await gone(e);
  assert.equal(await e.locator("[data-post]").count(), 1);
  await click(e, "Daten & Forschung");
  await click(e, "Mein Thema");
  await inSheet(e, "Daten & Forschung");
  await gone(e);
  await yes(e, /Dein Thema · Daten & Forschung/);
  for (const w of [1280, 1024, 940, 820, 768, 745, 430, 390, 360, 320])
    await capture(e, "breite-" + w, w, w > 760 ? 940 : 850);
  label("Automatische Aktualisierung auch ohne Neuladen");
  await nav(g, "Heute");
  await fresh(g);
  await g.bringToFront();
  await ok(f, "message", { other: 7, body: "Zeit für einen Tee?" });
  await btn(g, "Gespräch öffnen").waitFor({ timeout: 17500 });
  await click(g, "Gespräch öffnen");
  await yes(g, "Zeit für einen Tee?");
  await ok(f, "message", { other: 7, body: "Ich bringe Tee mit." });
  await g
    .getByText("Ich bringe Tee mit.", { exact: true })
    .waitFor({ timeout: 10500 });
  await nav(h, "Mein Profil");
  await click(h, /^Kreis und Einstellungen/);
  await by(dialog(h), "Kreis verlassen und Daten löschen");
  await inSheet(h, "Kreis verlassen");
  await inSheet(h, "Endgültig verlassen");
  await yes(h, "Du hast den Kreis verlassen.");
  assert.equal((await ok(h)).uid, null);
  assert.equal((await ok(g)).members.length, 7);
  assert.deepEqual(errors, []);
}
