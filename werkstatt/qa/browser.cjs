// Every input is fictional. Offline by default. Local mode uses the loopback Ollama adapter only.
const req = require("node:module").createRequire(
  require("node:path").resolve(__dirname, "../../atelier/pilot/package.json"),
);
const { chromium, webkit } = req("playwright");
const axe = req("axe-core");
const { strict: assert } = require("node:assert");
const fs = require("node:fs"),
  path = require("node:path"),
  url = require("node:url");
const engine = process.argv.includes("webkit") ? "webkit" : "chromium";
const offline = !process.argv.includes("local");
const full = process.argv.includes("axe");
const origin = offline
  ? url.pathToFileURL(path.resolve(__dirname, "../dist/Mesh-Werkstatt.html"))
      .href
  : "http://127.0.0.1:43894/";
const clean = process.argv.includes("clean");
const destination = process.env.MESH_SCREEN_DIRECTORY;
if (destination) fs.mkdirSync(destination, { recursive: true });
const failures = [],
  bad = [],
  updated = [],
  calls = [],
  violations = [];
let status = "start",
  page,
  browser;
const width = Number(process.env.WIDTH) || 1440,
  height = width <= 480 ? 844 : 980;
const btn = (name, s = page) =>
  s.getByRole("button", { name, exact: typeof name === "string" });
const choose = async (name, s) => {
  status = String(name);
  await btn(name, s).first().click();
};
const wait = async (text) => {
  status = "wait " + String(text);
  await page
    .getByText(text, { exact: typeof text === "string" })
    .first()
    .waitFor({ state: "visible" });
};
const route = async (n) => {
  await page.waitForURL((u) => u.hash === "#" + n);
};

const marker = "PRIVAT-BLEIBT-HIER";
const absent = async (...words) => {
  const rendered = await page.locator("body").innerText();
  const inputs = await page
    .locator("input,textarea")
    .evaluateAll((els) => els.map((el) => el.value));
  for (const word of words)
    assert(
      ![rendered, ...inputs].some((t) => t.includes(word)),
      "Unexpectedly shown: " + word + " " + status,
    );
};
const next = async (tag, all = false, top = true) => {
  status = tag;
  await page.evaluate(() => document.fonts.ready);
  if (top) await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(190);
  assert(/Mesh · Gespräch und Möglichkeiten/.test(await page.title()));
  const info = await page.evaluate(() => [
    document.body.scrollWidth,
    innerWidth,
    document.querySelector("main h1")?.innerText,
    document.querySelector("main")?.innerText?.length,
    document.querySelector("vite-error-overlay, nextjs-portal") !== null,
  ]);
  if (!info[2] || info[3] < 45 || info[0] > info[1] + 1 || info[4])
    throw Error("render " + tag + " " + JSON.stringify(info));
  updated.push(tag);
  if (destination && engine === "chromium")
    await page.screenshot({
      path:
        destination +
        "/" +
        tag +
        "-" +
        width +
        (offline ? "-file" : "") +
        ".png",
      fullPage: all && !clean,
      animations: "allow",
      caret: "initial",
    });
  if (full) {
    if (!(await page.evaluate(() => !!window.axe)))
      await page.evaluate(axe.source);
    const hits = await page.evaluate(async () =>
      (
        await window.axe.run(document, {
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
          },
        })
      ).violations.map((v) => [
        v.id,
        v.nodes.slice(0, 3).map((n) => n.target.join(" ")),
        v.nodes[0].failureSummary?.slice(0, 150),
      ]),
    );
    if (hits.length) violations.push([tag, hits]);
  }
};
async function start() {
  browser = await (engine === "webkit" ? webkit : chromium).launch(
    engine === "webkit"
      ? { executablePath: process.env.MESH_WEBKIT }
      : { channel: process.env.MESH_CHROME },
  );
  const c = await browser.newContext({
    locale: "de-DE",
    viewport: { width, height },
    reducedMotion: "reduce",
  });
  page = await c.newPage();
  page.setDefaultTimeout(4800);
  page.on("console", (msg) => {
    if (["warning", "error"].includes(msg.type()))
      bad.push(status + " " + msg.type() + ": " + msg.text().slice(0, 280));
  });
  page.on("pageerror", (err) => bad.push(err.message.slice(0, 160)));
  await page.route("**/*", (route) => {
    const r = route.request(),
      u = r.url();
    if (!u.startsWith(origin) && !u.startsWith("data:")) {
      bad.push("unexpected outside request");
      return route.abort();
    }
    if (r.method() === "POST") {
      if (
        offline ||
        !u.endsWith("/api/gespraech") ||
        r.postDataJSON().engine !== "ollama"
      ) {
        bad.push("Unexpected model post");
        return route.abort();
      }
      calls.push({ path: u, body: r.postDataJSON() });
    }
    return route.continue();
  });
  await page.goto(origin, { waitUntil: "networkidle" });
  await page.locator(".opening").waitFor();
}
async function story() {
  await next("01-Start");
  await choose("Beispiel starten");
  await next("02-Aufzeichnung");
  assert.equal(
    await page.locator(".mine mark").first().innerText(),
    "Aber die Leute nach Feierabend gehen öfter leer aus.",
  );
  await choose(/Nächste Beispielantwort/);
  await wait("Was war für dich am Ende wichtiger?");
  await choose(/Nächste Beispielantwort/);
  await wait(
    "Was würdest du mit diesem Wissen beim nächsten Mal anders entscheiden?",
  );
  await choose("Meinen Satz ansehen");
  await next("03-Notiz");
  const note = page.locator("textarea").first();
  assert.equal(
    await note.inputValue(),
    "Ich notiere jetzt, wie viele nach fünf noch ein Brot wollen.",
  );
  if (!clean) await note.fill(marker + " – Das soll niemand lesen.");
  await choose("Festhalten und zum Stream");
  await route("heute");
  await wait("Was hat deine Backstube mit dem letzten Bus zu tun?");
  await next("04-Stream");
  await choose("Ich kenne jemanden");
  await page.locator("dialog").waitFor();

  assert(
    !(await page.locator("dialog textarea").inputValue()).includes(marker),
  );
  await page.keyboard.press("Escape");
  await page.locator("dialog").waitFor({ state: "detached" });
  await choose("Mitdenken");
  await route("aufgabe");
  await choose("Erst selbst nachdenken");
  await page
    .locator("textarea")
    .fill(
      clean
        ? "Wer käme mit, wenn der Bus eine halbe Stunde später fahren würde?"
        : "GEDANKE-PRIVAT",
    );
  await choose("Was das Team getan hat");
  await wait("So haben wir entschieden");
  await next("05-Aufgabe", true, false);
  await choose("Meine Erfahrung zeigen");
  await choose("Beispiel aus der Backstube einsetzen");
  if (!clean)
    await page
      .getByRole("textbox")
      .nth(0)
      .fill("Im Verkauf fiel uns eine Lücke auf. FREIGEGEBEN-1");
  await next("06-Auswahl", true);
  await choose("Vorschau ansehen");
  await next("07-Vorschau", true);
  await absent(marker, "GEDANKE-PRIVAT");
  await choose("Als Unternehmen");
  await wait("Noch hat niemand etwas geteilt.");
  await absent(marker, "GEDANKE-PRIVAT", "FREIGEGEBEN-1");
  await next("08-Vorher");
  await choose("Die andere Seite ausprobieren");
  await choose("Meine Erfahrung zeigen");
  await choose("Vorschau ansehen");
  await choose("Für diese Stelle freigeben");
  await route("kontakt");
  await next("09-Erlaubnis");
  await choose("Als Stadtlinie ansehen");
  await route("firma");
  await wait(
    clean
      ? /In unserer Backstube blieb weniger Brot/
      : /Im Verkauf fiel uns eine/,
  );
  await absent(marker, "GEDANKE-PRIVAT");
  await next("10-Team", true);
  assert(await btn("Zum Gespräch einladen").isDisabled());
  await choose(/Meine Entscheidung.*späte Backrunde/);
  await choose("Erkennen, wen unsere Zahlen übersehen");
  await wait("Damit noch nicht geklärt");
  await choose("Beispiel für eine Rückfrage");
  await next("11-Rueckfrage", true);
  await choose("Zum Gespräch einladen");
  await wait("Jetzt entscheidet die andere Seite.");
  await absent(marker, "GEDANKE-PRIVAT");
  await choose("Einladung als Mitglied ansehen");
  await wait("Darüber möchte ich mit dir sprechen.");
  assert(await btn("Ja, ich möchte sprechen").isDisabled());
  await page.locator("input").fill("Elisa");
  await next("12-Einladung", true);
  await choose("Ja, ich möchte sprechen");
  await wait("Ihr seid verbunden");
  await page
    .locator("textarea")
    .first()
    .fill("Ich bringe die Liste aus dem Laden mit.");
  await choose("Im Beispiel antworten");
  await choose("Zur Unternehmensseite");
  await wait("Ich bringe die Liste aus dem Laden mit.");
  await wait("Elisa und du");
  await absent(marker, "GEDANKE-PRIVAT");
  await next("13-Beide", true);
  await page
    .locator("textarea")
    .first()
    .fill("Dann lass uns bei der letzten Fahrt mitfahren.");
  await choose("Im Beispiel antworten");
  await choose("Zur eigenen Sicht");
  await wait("Dann lass uns bei der letzten Fahrt mitfahren.");
  await additionalRound();
  await choose("Freigabe zurückziehen");
  await choose("Freigabe zurückziehen", page.locator("dialog"));
  await route("heute");
  await choose("Als Unternehmen");
  await wait("Noch hat niemand etwas geteilt.");
  await absent(
    marker,
    "GEDANKE-PRIVAT",
    "Elisa",
    "FREIGEGEBEN-1",
    "Ich bringe die Liste aus dem Laden mit.",
  );
  await next("14-Zurueck");
  await absent(
    "den Spielplan danebengelegt",
    "Drei Menschen aus der Spätschicht",
    "NUR-MEIN-ENTWURF",
  );
  await choose("Zur eigenen Sicht");
  await choose(/Meine Notiz|^Notiz$/, page.locator("nav"));
  if (process.argv.includes("read"))
    await absent("den Spielplan danebengelegt");
  else {
    await wait(/Du hast den Spielplan danebengelegt/);
    await choose("Aus meiner Notiz entfernen");
    await choose("Entfernen", page.locator("dialog"));
    await absent("den Spielplan danebengelegt");
  }
  assert.equal(calls.length, 0);
}
async function live() {
  await page.goto(origin, { waitUntil: "networkidle" });
  await page.locator(".opening").waitFor();
  if (offline) {
    await wait(/Kein Live-Modell verbunden/);
    return;
  }
  await page
    .getByRole("textbox")
    .fill("Ich würde gern wieder im Chor singen. Ich kenne da bloß niemanden.");
  await choose("KI fragen");
  await page.locator(".chat .mine").first().waitFor({ timeout: 38000 });
  await next("15-Lokal");
  assert.equal(calls.length, 1);
  assert.deepEqual(Object.keys(calls[0].body).sort(), [
    "consent",
    "engine",
    "kind",
    "turns",
  ]);
  assert(calls[0].path.endsWith("/api/gespraech"));
  assert(calls[0].body.consent && calls[0].body.engine === "ollama");
  await choose("Die Frage passt nicht");
  await wait("Eine andere Frage aus dem Fragenvorrat");
  await page
    .getByRole("textbox")
    .fill(
      "Vielleicht könnte ich mir die erste Probe mit jemandem zusammen anhören.",
    );
  await choose("KI fragen");
  await page.locator(".chat .mine").nth(1).waitFor({ timeout: 38000 });
  assert.equal(calls.length, 2);
  await choose("KI einen Satz auswählen lassen");
  await page.locator(".notebook textarea").waitFor({ timeout: 38000 });
  assert.equal(calls.length, 3);
  const note = await page.locator(".notebook textarea").inputValue();
  assert(calls[2].body.turns.some((t) => t.answer.includes(note)));
  await choose("Festhalten und zum Stream");
  await choose("Als Unternehmen");
  await absent("Chor", "Probe mit jemandem");
  await page.reload({ waitUntil: "networkidle" });
  await absent("Chor", "Probe mit jemandem");
  assert.equal(calls.length, 3);
}
async function branches() {
  const reset = async () => {
    await choose("Probe neu beginnen");
    await choose("Neu beginnen", page.locator("dialog"));
    await page.locator(".opening").waitFor();
  };
  const other = async (pattern) => {
    await page
      .locator("summary")
      .filter({ hasText: "Andere Gespräche" })
      .click();
    await choose(pattern);
  };
  await other("Ich würde gern wieder singen.");
  await choose("Meinen Satz ansehen");
  await choose("Festhalten und zum Stream");
  await route("heute");
  await wait("Heute nur dein Kreis.");
  await absent("Stadtlinie", "Angebotsplaner", "Bühne West", "Theater");
  await choose("Für mich antworten");
  await page.locator("textarea").fill("MEIN-ALLTAG");
  await choose("Fertig");
  await next("20-Freier-Kreis");
  await choose("Als Unternehmen");
  await absent("MEIN-ALLTAG", "bloß niemanden");
  await reset();
  await other("Wofür kann ich Geld verlangen?");
  await choose(/Nächste Beispielantwort/);
  await choose("Meinen Satz ansehen");
  await choose("Festhalten und zum Stream");
  await route("heute");
  await wait(/Alle mögen das Plakat/);
  await next("21-Plakat");
  await choose("Mitdenken");
  await choose("Was das Team getan hat");
  await wait(/Wir haben den Druck gestoppt/);
  await choose("Meine Erfahrung zeigen");
  await choose("Beispiel aus dem Atelier einsetzen");
  await choose("Ein Gedanke");
  await choose("Beispielgedanken einsetzen");
  await choose("Vorschau ansehen");
  await absent(
    "nächste Runde abgesagt",
    "Kundin verwarf",
    "Entwürfe verworfen",
  );
  await choose("Für diese Stelle freigeben");
  await choose("Als Bühne West ansehen");
  await absent(
    "nächste Runde abgesagt",
    "Kundin verwarf",
    "Entwürfe verworfen",
  );
  await choose(/Mein Gedanke zu eurer Frage/);
  await choose("Einen Entwurf im Gespräch überprüfen");
  await choose("Beispiel für eine Rückfrage");
  await next("22-Plakat-Team", true);
  await choose("Zum Gespräch einladen");
  await choose("Einladung zurückziehen");
  await wait("Woran möchtest du anknüpfen?");
  await choose(/Mein Gedanke zu eurer Frage/);
  await choose("Einen Entwurf im Gespräch überprüfen");
  await choose("Beispiel für eine Rückfrage");
  await choose("Zum Gespräch einladen");
  await choose("Einladung als Mitglied ansehen");
  await page.locator("input").fill("NO-ALIAS");
  await choose("Nein, danke");
  await choose("Ablehnen und zurückziehen", page.locator("dialog"));
  await route("heute");
  await choose("Als Unternehmen");
  await wait("Noch hat niemand etwas geteilt.");
  await absent("NO-ALIAS", "ein eigenes Motiv");
  await choose("Zur eigenen Sicht");
  await choose("Mein Stream");
  await choose("Wen die Zahlen übersehen");
  await choose("Fertig");
  await choose("Mitdenken");
  await choose("Meine Erfahrung zeigen");
  await absent("ein eigenes Motiv", "eine Kundin");
  assert.equal(await page.locator("textarea").nth(0).inputValue(), "");
  await choose("Heute", page.locator("nav"));
  await choose("Mein Stream");
  await choose("Wofür es mich trotz KI braucht");
  await choose("Fertig");
  await choose("Mitdenken");
  await choose("Meine Erfahrung zeigen");
  assert(
    (await page.locator("textarea").nth(0).inputValue()).includes(
      "ein eigenes Motiv",
    ),
  );
  await reset();
  await choose("Als Unternehmen");
  await choose("Aufgabe bearbeiten");
  await next("23-Aufgabe-bearbeiten", true);
  await choose("Leeres Formular");
  assert(await btn("Im Beispielstream zeigen").first().isDisabled());
  const values = [
    "Haus am See",
    "Nico",
    "Projektleitung",
    "Essen, 4 Tage",
    "54.000 € pro Jahr",
    "Wann soll unsere Werkstatt öffnen?",
    "Abends sind wir fast leer.",
    "Wir haben am Samstag geöffnet.",
    "Wer wird so ausgeschlossen?",
    "Öffnungszeiten im Viertel testen.",
    "Fragen stellen",
    "Aufwand realistisch planen",
    "Ergebnisse erklären",
  ];
  const editors = page.locator("main input, main textarea");
  assert.equal(await editors.count(), values.length);
  for (let i = 0; i < values.length; i++) await editors.nth(i).fill(values[i]);
  await choose("Im Beispielstream zeigen");
  await wait("Wann soll unsere Werkstatt öffnen?");
  await absent("Linie 48", "Backstube", "Bühne West");
  await next("24-Eigener-Fall");
  await choose("Mitdenken");
  await choose("Was das Team getan hat");
  await wait("Wir haben am Samstag geöffnet.");
  await choose("Meine Erfahrung zeigen");
  await absent("Beispiel aus der Backstube einsetzen");
  await page.locator("textarea").nth(0).fill("Eine Werkstatt für alle.");
  await page
    .locator("textarea")
    .nth(1)
    .fill("Erst die Öffnungszeiten verschoben.");
  await choose("Vorschau ansehen");
  await choose("Für diese Stelle freigeben");
  await choose("Als Haus am See ansehen");
  await absent("Eigene Aufgabe formulieren");
  await wait("Eine Werkstatt für alle.");
  await choose("Freigabe schließen");
  await choose("Freigabe schließen", page.locator("dialog"));
  await wait("Noch hat niemand etwas geteilt.");
  await reset();
  await page.getByRole("textbox").fill("Ein ganz privater Gedanke.");
  await choose("Ohne KI festhalten");
  await wait("Kommt es darauf an?");
  await choose("Festhalten und zum Stream");
  await wait("Heute nur dein Kreis.");
  await choose("Als Unternehmen");
  await absent("privater Gedanke");
  assert.equal(calls.length, 0);
  await reset();
}
async function additionalRound() {
  await choose(/Zweite Runde als Team vorbereiten/);
  await route("teamrunde");
  assert(await btn("Zweite Runde anbieten").isDisabled());
  await choose("Beispiel für die zweite Runde");
  await next("16-Neu");
  await choose("Zweite Runde anbieten");
  await wait(/Jetzt kann Elisa/);
  await choose("Als Mitglied ansehen");
  await route("runde");
  await absent(
    "Wer sonst nicht mehr nach Hause kommt",
    "weiter um 22:04 Uhr fahren",
  );
  assert(await btn("Antwort teilen und vergleichen").isDisabled());
  if (process.argv.includes("read")) {
    await page.locator("main textarea").fill("NUR-MEIN-ENTWURF");
    await choose("Nur die Teamantwort lesen");
    await wait(/Wer sonst nicht mehr nach Hause kommt/);
    await absent("Antwort teilen und vergleichen");
    await choose("Als Unternehmen");
    await choose(/Zur zweiten Runde/);
    await absent(
      "NUR-MEIN-ENTWURF",
      "Die Antwort wurde gelesen",
      "Rückmeldung geben",
    );
    await choose("Als Mitglied ansehen");
    await wait(/Deine Antwort wurde nicht geteilt/);
    await choose("Zurück zum Gespräch");
    return;
  }
  await choose("Eine mögliche Antwort einsetzen");
  await next("17-Antwort");
  await choose("Antwort teilen und vergleichen");
  await wait(/Wer sonst nicht mehr nach Hause kommt/);
  await next("18-Zwei-Sichtweisen");
  await choose("Als Team Rückmeldung geben");
  await route("teamrunde");
  assert(await btn("Rückmeldung geben").isDisabled());
  await choose("Beispiel für eine Rückmeldung");
  await next("19-Beobachtung", true, false);
  await choose("Rückmeldung geben");
  await choose("Rückmeldung als Mitglied lesen");
  await wait(/Du hast den Spielplan danebengelegt/);
  await next("25-Fremdbild");
  await choose("Als Fremdbild behalten");
  await route("notiz");
  await wait(/Was Stadtlinie aufgefallen ist/);
  await next("26-Notiz");
  await choose("Als Unternehmen");
  await absent(
    "Mein Fremdbild",
    "Als Fremdbild behalten",
    "Aus meiner Notiz entfernen",
    marker,
    "GEDANKE-PRIVAT",
  );
  await choose("Zur eigenen Sicht");
  await route("kontakt");
}
async function jumps() {
  const direct = async (path) => {
    // A scene is only initialized in a fresh document. A fragment change inside
    // an existing tab must never transfer any current text into a new release.
    await page.goto("about:blank");
    await page.goto(origin + "#" + path, { waitUntil: "networkidle" });
    await page.locator("main h1").waitFor();
  };
  await direct("beispiel");
  await wait(
    /In welchem Moment hast du beide Seiten besonders deutlich gesehen/,
  );
  assert.equal(await page.evaluate(() => window.scrollY), 0);
  await next("27-Anfang", false, false);
  await direct("stadtlinie");
  await wait(/Du spielst Nora/);
  await absent("Elisa", "Mein Satz", "Ich notiere jetzt, wie viele");
  await next("28-Stadtlinie");
  await choose(/Meine Entscheidung.*späte Backrunde/);
  await choose("Erkennen, wen unsere Zahlen übersehen");
  await choose("Beispiel für eine Rückfrage");
  await choose("Zum Gespräch einladen");
  await choose("Einladung als Mitglied ansehen");
  await wait("Darüber möchte ich mit dir sprechen.");
  await direct("spielplan");
  await wait(/Du spielst Elisa/);
  await absent(
    "Wer sonst nicht mehr nach Hause kommt",
    "weiter um 22:04 Uhr fahren",
  );
  await next("29-Spielplan");
  await choose("Eine mögliche Antwort einsetzen");
  await choose("Antwort teilen und vergleichen");
  await wait(/Wer sonst nicht mehr nach Hause kommt/);
  await choose("Als Team Rückmeldung geben");
  await choose("Beispiel für eine Rückmeldung");
  await choose("Rückmeldung geben");
  await choose("Rückmeldung als Mitglied lesen");
  await choose("Als Fremdbild behalten");
  await wait(/Was Stadtlinie aufgefallen ist/);
  await choose("Probe neu beginnen");
  await choose("Neu beginnen", page.locator("dialog"));
  await page.locator(".opening").waitFor();
  await absent("Elisa", "den Spielplan danebengelegt");
  await choose("Als Unternehmen");
  await wait("Noch hat niemand etwas geteilt.");
  assert(!calls.length);
}
(async () => {
  try {
    await start();
    if (process.argv.includes("scenes")) await jumps();
    else if (process.argv.includes("more")) await branches();
    else {
      await story();
      await live();
    }
    console.log({
      engine,
      width,
      offline,
      screens: updated.length,
      modelCalls: calls.length,
      console: bad.length,
      axe: violations.length,
    });
  } catch (e) {
    console.error(status, e.stack?.slice(0, 760));
    failures.push(status);
    if (page) {
      console.log((await page.locator("body").innerText()).slice(-470));
    }
  } finally {
    console.log(
      JSON.stringify({ violations, bad: bad.slice(0, 4), failures }).slice(
        0,
        1400,
      ),
    );
    await browser?.close();
  }
  if (failures.length || bad.length || violations.length) process.exit(1);
})();
