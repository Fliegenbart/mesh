const pw = require("playwright"),
  assert = require("node:assert/strict");
const url = process.env.MESH_TEST_URL || "http://127.0.0.1:43893/";
async function setup(engine = "chromium", w = 1440, h = 965, custom) {
  const b = await pw[engine].launch(
    engine === "webkit"
      ? { headless: true, executablePath: process.env.MESH_WEBKIT || undefined }
      : { headless: true, channel: process.env.MESH_CHROME || undefined },
  );
  const p = await b.newPage({
      viewport: { width: w, height: h },
      reducedMotion: "reduce",
    }),
    errors = [],
    requests = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log("Page error", e.message);
  });
  p.on("console", (m) => {
    if (["warning", "error"].includes(m.type())) {
      errors.push(m.text().slice(0, 200));
      console.log("Browser", errors.at(-1));
    }
  });
  p.on("request", (r) => {
    if (!/^(data:|file:|blob:)/.test(r.url())) requests.push(r.url());
  });
  p.setDefaultTimeout(4000);
  const click = async (label, scope = p) => {
    const a = scope.getByRole("button", {
      name: label,
      exact: typeof label === "string",
    });
    await a.first().click();
  };
  const see = async (text) =>
    p.getByText(text, { exact: false }).first().waitFor({ state: "visible" });
  const check = async (k) => {
    await p.evaluate(() => document.fonts.ready);
    const d = await p.evaluate(() => ({
      w: innerWidth,
      sw: document.documentElement.scrollWidth,
      b: document.body.innerText.trim().length,
      ov: [
        ...document.querySelectorAll("button,h1,h2,.hero,.row,.box,.pad,.tabs"),
      ]
        .filter((e) => e.clientWidth > 0 && e.scrollWidth - e.clientWidth > 4)
        .map((e) => [
          e.className,
          e.innerText?.slice(0, 16),
          e.scrollWidth - e.clientWidth,
        ]),
    }));
    assert.ok(d.b > 40, "blank " + k);
    assert(d.sw <= d.w + 1, "overflow " + k + JSON.stringify(d));
    if (d.ov.length)
      console.log(k + " overflow", JSON.stringify(d.ov).slice(0, 230));
    assert.deepEqual(errors, []);
    assert.ok(
      requests.every((x) => x.startsWith(url)),
      "external request",
    );
  };
  const shot = async (n) => {
    await check(n);
    await p.screenshot({
      path: engine + w + "-" + n + ".png",
      animations: "disabled",
    });
  };
  const dlg = p.locator("dialog");
  const close = () => click("Schließen", dlg);
  const state = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("mesh.studio.3")));
  const goto = async (route = "heute") => {
    await p.goto((custom || url) + "#" + route);
    await p.waitForFunction(() => document.title.startsWith("Mesh"));
    await p.locator("main").waitFor();
    await p.locator(".view-" + route.split("/")[0]).waitFor();
  };
  await p.goto(custom || url);
  await see("Guten Morgen");
  await check("open");
  return {
    b,
    p,
    click,
    see,
    shot,
    check,
    url,
    errors,
    requests,
    dlg,
    close,
    state,
    goto,
    assert,
  };
}
module.exports = setup;
