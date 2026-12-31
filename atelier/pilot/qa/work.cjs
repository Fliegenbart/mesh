// An isolated circle and team on loopback. Never read or open real invite URLs.
const { chromium, webkit } = require("playwright"),
  fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const input = JSON.parse(fs.readFileSync(0, "utf8")),
  origin = "http://127.0.0.1:43890",
  args = process.argv.slice(2);
assert(
  !process.env.PILOT_ORIGIN &&
    /mesh-local-qa-[^/]+\/pilot-test\.sqlite$/.test(process.env.PILOT_DB),
);
for (const url of Object.values(input)) assert(url.startsWith(origin + "/"));
let browser,
  step = "start",
  calls = 0;
const safari = args.includes("webkit"),
  engine = safari ? "webkit" : "chromium",
  errors = [],
  out = process.env.MESH_EVIDENCE;
const redact = (v) => String(v).replace(/[a-zA-Z0-9_-]{43,}/g, "[omitted]");
const label = (t) => {
  step = t;
  console.log(engine, t);
};
const button = (p, name) =>
  p.getByRole("button", { name, exact: typeof name === "string" });
const click = (p, t) => button(p, t).first().click();
const fill = (p, name, text) => p.getByLabel(name, { exact: true }).fill(text);
const has = (p, t) =>
  p
    .getByText(t, { exact: typeof t === "string" })
    .first()
    .waitFor({ state: "visible" });
const dialog = (p) => p.locator("dialog[open]");
async function tab(width) {
  const p = await browser.newPage({
    viewport: { width, height: width > 600 ? 1020 : 844 },
    timezoneId: "Europe/Berlin",
    locale: "de-DE",
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(12800);
  p.on("pageerror", (e) => errors.push([step, redact(e.message)]));
  p.on("console", (e) => {
    if (e.type() === "error" && !e.text().includes("status of 4"))
      errors.push([step, redact(e.text()).slice(0, 160)]);
  });
  p.on("request", (r) => {
    if (
      !r.url().startsWith(origin + "/") &&
      !r.url().startsWith("data:") &&
      !r.url().startsWith("blob:")
    )
      errors.push([step, "external resource"]);
    if (r.postData()) {
      let d = r.postDataJSON();
      if (d.action === "meshAI") {
        calls++;
        assert.equal(d.consent, "qwen-1");
        assert(d.turns.length > 0);
      }
      if (r.postData().includes("NURBROWSER"))
        errors.push([step, "private conversation escaped"]);
      if (
        d.action !== "meshAI" &&
        r.postData().includes("um fünf steht jemand vorm leeren Regal")
      )
        errors.push([step, "ai text escaped"]);
      if (r.postData().includes("Wann endet die Vorstellung?"))
        errors.push([step, "draft escaped"]);
    }
  });
  return p;
}
async function shot(p, n, mobile = false) {
  await p.evaluate(() => document.fonts.ready);
  const check = async (k) => {
    const layout = await p.evaluate(() => {
      let found = [];
      for (const el of [
        document.documentElement,
        ...document.querySelectorAll(
          "button,article,.sheet,.row,.top,.layout,.box,.stack,.entry,.team-app,.work-list,.talkbody,.team-layout,.card-passage,.team-join,.work-field,main",
        ),
      ]) {
        if (el.clientWidth > 0 && el.clientWidth + 4 < el.scrollWidth)
          found.push(
            el.nodeName +
              "." +
              el.className +
              "+" +
              (el.scrollWidth - el.clientWidth),
          );
      }
      return [...new Set(found)].slice(0, 6);
    });
    if (layout.length) errors.push([k, layout]);
    if (out && !safari) {
      await p.evaluate(() => {
        window.scrollTo(0, 0);
        if (document.activeElement instanceof HTMLElement)
          document.activeElement.blur();
      });
      await p.evaluate(
        () =>
          new Promise((res) =>
            requestAnimationFrame(() => requestAnimationFrame(res)),
          ),
      );
      await p.screenshot({
        path: path.join(out, "team-" + k + ".png"),
        fullPage: true,
        animations: "allow",
        caret: "initial",
      });
    }
  };
  await check(n);
  if (args.includes("axe")) {
    await p.evaluate(require("axe-core").source);
    const violations = await p.evaluate(async () =>
      (
        await window.axe.run(document, {
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
          },
        })
      ).violations.map((v) => [
        v.id,
        v.nodes.slice(0, 2).map((n) => n.target.join(" ")),
        v.nodes[0].failureSummary?.slice(0, 175),
      ]),
    );
    if (violations.length) errors.push([n, violations]);
  }
  if (mobile) {
    const initial = p.viewportSize();
    for (const width of initial.width > 700 ? [390, 320] : [1440, 320]) {
      await p.setViewportSize({ width, height: width < 600 ? 844 : 1020 });
      await check(n + "-" + width);
    }
    await p.setViewportSize(initial);
  }
}
async function join(p, link, alias) {
  await p.goto(link);
  await p.locator("#alias").fill(alias);
  await p.locator("#ok").check();
  assert.equal(new URL(p.url()).hash, "");
  await click(p, "Dem Kreis beitreten");
  await p.locator(".shell").waitFor();
}
async function view(p, role = "view") {
  return p.evaluate(
    async (action) =>
      await (
        await fetch("/api", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        })
      ).json(),
    role,
  );
}
const title = "Würdest du den letzten Bus streichen?";
async function main() {
  browser = await (safari ? webkit : chromium).launch(
    safari
      ? { executablePath: process.env.MESH_WEBKIT || undefined }
      : { channel: process.env.MESH_CHROME || undefined },
  );
  label("Teamzugang und Sitzungstrennung");
  const team = await tab(1410);
  await team.goto(origin + "/team");
  await has(team, "Mit einem Team starten");
  await shot(team, "01-teamseite", true);
  await team.goto(input.team);
  await has(team, "Dein Teamzugang");
  assert.equal(new URL(team.url()).hash, "");
  await shot(team, "02-beitritt", true);
  await fill(team, "Unternehmen oder Team", "Stadtlinie · Beispielteam");
  await fill(team, "Dein Name im Team", "Mira");
  assert(await button(team, "Teamzugang aktivieren").isDisabled());
  await team.getByRole("checkbox").check();
  await click(team, "Teamzugang aktivieren");
  await has(team, "Frage vorbereiten");
  assert.equal((await view(team)).uid, null);
  await shot(team, "03-uebersicht", true);
  label("Mitglied und echtes KI-Gespräch");
  const m = await tab(390);
  await join(m, input.member, "Toni");
  assert.equal((await view(m, "teamView")).team, null);
  await click(m, "Gespräch beginnen");
  await has(m, "Einwilligen und KI fragen");
  await shot(m, "04-anfang", true);
  await fill(
    m,
    "Hier kannst du einfach anfangen",
    "Mit KI planen wir beim Bäcker den Bedarf. Fast nichts landet im Müll. Aber um fünf steht jemand vorm leeren Regal.",
  );
  assert.equal(calls, 0);
  await click(m, "Einwilligen und KI fragen");
  await has(m, "Weiter mit KI").catch(async (e) => {
    console.error(
      "model calls",
      calls,
      "alerts",
      redact(await m.getByRole("alert").allTextContents()),
    );
    throw e;
  });
  await fill(m, "Deine Antwort", "Die Menschen fehlen in unserer Tabelle.");
  await click(m, "Weiter mit KI");
  await m.locator(".usersays").nth(1).waitFor();
  await shot(m, "05-ki", true);
  await click(m, "KI einen Satz auswählen lassen");
  await has(m, "Diesen Satz merken");
  assert.equal(calls, 3);
  await click(m, "Diesen Satz merken");
  await has(m, "Privat gemerkt");
  await has(m, "Ein Gedanke für morgen");
  await shot(m, "06-eigener-satz", true);
  await m.locator(".work-interest select").selectOption("missing");
  await click(m, /Fragen von Teams/);
  await has(m, "Noch keine Frage von einem Team.");
  await shot(m, "07-ohne-team");
  assert(
    !JSON.stringify(await view(m)).includes(
      "um fünf steht jemand vorm leeren Regal",
    ),
  );
  assert(
    !(await m.evaluate(() =>
      JSON.stringify(localStorage).includes(
        "um fünf steht jemand vorm leeren Regal",
      ),
    )),
  );
  await m.goto(origin + "/#heute");
  await m.reload();
  await has(m, "Gespräch beginnen");
  label("Aufgabe und Vorschau");
  await click(team, "Frage vorbereiten");
  await click(team, "Offene Stelle");
  await fill(team, "Eure Frage", title);
  await fill(
    team,
    "Was war die Situation?",
    "Um 22:04 Uhr fahren vom Theater meist nur zwei Leute mit. Unser Modell will die letzte Fahrt streichen.",
  );
  await fill(
    team,
    "Wie habt ihr entschieden und warum?",
    "Der Vorhang fällt um 22:10 Uhr. Wir haben die Abfahrt probeweise nach hinten verlegt.",
  );
  await fill(
    team,
    "Was bleibt offen?",
    "Wann ist die spätere Fahrt eine echte Verbesserung?",
  );
  await team.locator(".team-editor select").first().selectOption("alltag");
  await shot(team, "08-entwurf", true);
  await click(team, "Weiter");
  for (const [key, value] of [
    ["Offene Rolle", "Angebotsplanung"],
    ["Arbeitsort und Umfang", "Oldenburg · 32 Stunden"],
    ["Gehaltsspanne", "48.000 – 56.000 € brutto im Jahr"],
    [
      "Was entscheidet die Person in den ersten 90 Tagen?",
      "Du entscheidest über einen Probefahrplan. Ein weiterer Bus ist nicht im Budget.",
    ],
    ["Kriterium 1", "Grenzen einer Kennzahl erkennen"],
    ["Kriterium 2", "Einen einfachen Versuch entwerfen"],
    ["Kriterium 3", "Konflikte mit dem Fahrdienst klären"],
  ])
    await fill(team, key, value);
  await click(team, "Vorschau ansehen");
  await has(team, "Im Kreis veröffentlichen");
  assert.equal((await view(m)).work.tasks.length, 0);
  await shot(team, "09-vorschau", true);
  await click(team, "Im Kreis veröffentlichen");
  await has(team, "Frage zurückziehen");
  label("Wiederkehr und private Antwort");
  await m.reload();
  await has(m, title);
  await shot(m, "10-stream", true);
  await click(m, "Erst mal mitdenken");
  await click(m, "Erst selbst überlegen");
  await fill(m, "Was fällt dir als Erstes ein?", "Wann endet die Vorstellung?");
  await m.locator("summary").filter({ hasText: "Wie hat sich" }).click();
  await has(m, /Der Vorhang fällt um 22/);
  await shot(m, "11-fall");
  await click(m, "Antwort vorbereiten");
  await click(m, "Eigene Erfahrung");
  await fill(
    m,
    "Das habe ich selbst erlebt",
    "Bei uns in der Bäckerei war freitags um fünf das Regal leer. Die Bestellmenge sah auf dem Papier perfekt aus.",
  );
  await fill(
    m,
    "Meine Entscheidung",
    "Ich notiere jetzt, wie viele nach fünf noch ein Brot wollen.",
  );
  await fill(
    m,
    "Welche Rolle KI dabei gespielt hat",
    "Die Prognose hat nur gezählt, was wir tatsächlich verkauft haben.",
  );
  await fill(
    m,
    "Das möchte ich von euch wissen",
    "Wer kann bei euch einen Versuch stoppen?",
  );
  await click(m, "Vorschau ansehen");
  await has(m, "Für dieses Team freigeben");
  assert.equal((await view(team, "teamView")).grants.length, 0);
  await shot(m, "12-freigabe", true);
  await click(m, "Für dieses Team freigeben");
  await has(m, "Jetzt ist Mira dran.");
  const a = await view(team, "teamView");
  assert(!JSON.stringify(a).includes("Toni"));
  assert(!JSON.stringify(a).includes("um fünf steht jemand vorm leeren Regal"));
  assert.equal(a.grants[0].alias, null);
  assert.equal(a.grants[0].card.kind, "experience");
  await team.reload();
  await click(team, /Bei uns in der Bäckerei/);
  await has(team, "Gespräch anbieten");
  assert(await button(team, "Gespräch anbieten").isDisabled());
  await click(team, /Meine Entscheidung Ich notiere/);
  await click(team, "Grenzen einer Kennzahl erkennen");
  await fill(
    team,
    "Deine Einladung zum Gespräch",
    "Der Fahrdienst hat ein Veto. Dass du die fehlenden Käufe erfasst, finde ich spannend. Wie würdest du so etwas beim Bus testen?",
  );
  await shot(team, "13-teamantwort", true);
  await click(team, "Gespräch anbieten");
  await has(team, "Einladung zurückziehen");
  label("Beidseitige Zustimmung, Chat und zweite Runde");
  await has(m, "Ja, Gespräch öffnen");
  assert(await button(m, "Ja, Gespräch öffnen").isDisabled());
  await fill(m, "So darf mich dieses Team nennen", "Lou");
  await shot(m, "14-einladung");
  await click(m, "Ja, Gespräch öffnen");
  await has(m, "Nachricht senden");
  await fill(
    m,
    "Deine Nachricht",
    "Ich würde zuerst an drei Abenden vor dem Theater zählen.",
  );
  await click(m, "Nachricht senden");
  await has(m, /zuerst an drei Abenden/);
  await team.reload();
  await has(team, /zuerst an drei Abenden/);
  await team
    .getByText("Eine neue Information anbieten", { exact: true })
    .click();
  await fill(
    team,
    "Was hat sich geändert?",
    "Der Bahnhof ruft an. Die Spätschicht verpasst bei einer späteren Abfahrt den letzten Zug.",
  );
  await fill(
    team,
    "Was würdet ihr jetzt tun?",
    "Wir würden den bisherigen Fahrplan beibehalten und mit dem Theater sprechen.",
  );
  await click(team, "Neue Runde anbieten");
  await has(team, /bisherigen Fahrplan/);
  await m.reload();
  await has(m, "Antwort teilen und vergleichen");
  assert(!JSON.stringify(await view(m)).includes("bisherigen Fahrplan"));
  await fill(
    m,
    "Was würdest du jetzt tun?",
    "Ich würde das Theater fragen, ob die Vorstellung freitags früher anfangen kann.",
  );
  await click(m, "Antwort teilen und vergleichen");
  await has(m, /bisherigen Fahrplan/);
  await shot(m, "15-zwei-antworten", true);
  await team.reload();
  await has(team, "Gib etwas zurück");
  await fill(
    team,
    "Was ist dir aufgefallen?",
    "Wir hatten nur den Fahrplan vor uns. Du hast den Spielplan danebengelegt.",
  );
  await fill(
    team,
    "Was bleibt für dich offen?",
    "Wen würde ein früherer Beginn ausschließen?",
  );
  await click(team, "Rückmeldung teilen");
  await has(team, "Deine Rückmeldung");
  label("Fremdbild, Widerruf, private Kopie");
  await m.reload();
  await has(m, "Privat ins Profil übernehmen");
  await click(m, "Privat ins Profil übernehmen");
  await has(m, "Im Profil ansehen");
  await shot(m, "16-fremdbild", true);
  await click(m, "Freigabe zurückziehen");
  await click(dialog(m), "Für beide löschen");
  await has(m, "Erst mal mitdenken");
  assert.equal((await view(team, "teamView")).grants.length, 0);
  assert.equal((await view(m)).work.notes.length, 1);
  await m.goto(origin + "/#profil");
  await has(m, /Spielplan danebengelegt/);
  await shot(m, "17-profil");
  await click(m, "Private Kopie entfernen");
  await click(dialog(m), "Kopie löschen");
  await m.getByText(/Spielplan danebengelegt/).waitFor({ state: "hidden" });
  assert.equal((await view(m)).work.notes.length, 0);
  label("Zweites Mitglied, lokaler Weg und Löschung");
  const other = await tab(1440);
  await join(other, input.other, "Sora");
  assert.equal((await view(other)).work.grants.length, 0);
  assert(!(await other.getByText(title, { exact: true }).isVisible()));
  await click(other, "Gespräch beginnen");
  await click(other, "Ohne KI weiterdenken");
  await other.locator("textarea").first().fill("NURBROWSER");
  await click(other, "Erzählen");
  await has(other, "Weiterdenken");
  assert.equal(calls, 3);
  await team.goto(origin + "/team#aufgabe/1");
  await click(team, "Frage zurückziehen");
  await click(dialog(team), "Frage endgültig entfernen");
  await has(team, "Frage vorbereiten");
  assert.equal((await view(m)).work.tasks.length, 0);
  await team.getByText("Teamzugang verwalten", { exact: true }).click();
  await click(team, "Teamzugang löschen");
  await click(dialog(team), "Team endgültig löschen");
  await has(team, "Teamzugang gelöscht");
  assert.equal((await view(team, "teamView")).team, null);
  assert.equal((await view(m)).uid, 1);
  assert.equal(errors.length, 0, JSON.stringify(errors));
  console.log(
    engine,
    "OK",
    calls,
    "model requests, " +
      (args.includes("fixture") ? "fixture" : "actual model"),
  );
}
main()
  .catch((e) => {
    console.error("FAIL", step, redact(e.stack).slice(0, 1600));
    process.exitCode = 1;
  })
  .finally(async () => {
    if (errors.length) {
      console.error(JSON.stringify(errors).slice(0, 2600));
      process.exitCode = 1;
    }
    await browser?.close();
  });
