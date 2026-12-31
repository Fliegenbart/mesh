const run = require("./util.cjs");
async function story(eng, w, custom) {
  let {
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
    requests,
  } = await run(eng, w, w < 700 ? 844 : 920, custom);
  const no = async (txt, within = p.locator("body")) =>
    assert(!(await within.innerText()).includes(txt), "Unexpected " + txt);
  const exp = async (text, scope) =>
    assert(
      (await (scope || p.locator("body")).innerText()).includes(text),
      "Missing " + text,
    );
  const narrow = w <= 760;
  try {
    await c("Gespräch beginnen");
    await c(/Mein Kino-Forecast/);
    await c(/Wo ich mich selbst/);
    await shot("forecast");
    await c(/Eine ganz einfache/);
    await see("Du willst deine Idee");
    await shot("insight");
    await c("Das trifft es");
    await c("Mein Fremdbild ansehen");
    await see("Worauf das basiert");
    await c("Vorschlag prüfen");
    const sentence = "Ich sortiere Ideen durch kleine Tests.";
    await dlg.locator("textarea").fill(sentence);
    await c("Freigabe prüfen");
    await no("LinkedIn", dlg);
    await c("Für andere freigeben");
    await see(sentence);
    await no("LinkedIn");
    await shot("outside");
    await p.reload();
    await see(sentence);
    await c("Freigaben verwalten");
    await c("Freigabe zurückziehen");
    await c("Außenansicht");
    await no(sentence);
    console.log("profile OK");
    await c("Heute");
    await c("Dein Fremdbild");
    await c("Eine Frage formulieren");
    await no("LinkedIn", dlg);
    await dlg.locator("select").selectOption("circle");
    await c("Im Kreis teilen", dlg);
    await see("Gib der Frage eine Nacht");
    await no("LinkedIn");
    await check("asked");
    await c("Heute");
    await c("Was schlägt sie vor?");
    await no("Jan de Wit");
    await c("Ja, gerne", dlg);
    await no("Jan de Wit");
    await c("Morgen erleben", dlg);
    await see("Da bist du ja");
    await shot("next");
    await c("Antwort ansehen");
    await see("Können wir die Kurven");
    await c("Katjas Idee");
    await see("Jan de Wit");
    await c("Jan schreiben");
    await p.locator(".mini textarea").fill("Kann ich dir meine Kurven zeigen?");
    await c("Nachricht senden");
    await see("Kann ich dir meine Kurven zeigen?");
    console.log("two consents OK");
    await c(narrow ? "Chancen" : "Möglichkeiten");
    await c(/Drei Tage in Hamburg/);
    await see("4.500");
    await c("Unverbindlich sprechen");
    await see("noch keinen Profiltext");
    await c("Gespräch anfragen");
    await see("Gespräch angeboten");
    await c("Eine Woche später", dlg);
    await see("Eine Woche später");
    await c("Juris Antwort");
    await see("Bevor wir über drei Tage");
    await c("Gespräch vormerken");
    await c(narrow ? "Chancen" : "Möglichkeiten");
    await c(/Dein persönlicher Rückblick/);
    await see("Gespräch mit Juri");
    await shot("return");
    console.log(
      "offer+day8 OK",
      eng,
      w,
      custom ? "standalone" : "http",
      requests.length,
    );
    await check("finished");
  } catch (e) {
    await p.screenshot({ path: "failed-story.png" });
    console.log(eng, w, p.url(), e.stack.slice(0, 600));
    throw e;
  } finally {
    await b.close();
  }
}
(async () => {
  for (const t of [
    ["chromium", 1440],
    ["webkit", 390],
    [
      "chromium",
      360,
      "file://" + require("path").resolve(__dirname, "../Mesh.html"),
    ],
  ])
    await story(...t);
})().catch(() => process.exit(1));
