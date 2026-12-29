const { chromium } = require("playwright");
const out = process.env.MESH_EVIDENCE || "evidence";
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.MESH_CHROMIUM,
  });
  const size = { width: 414, height: 846 },
    p = await b.newPage({
      viewport: size,
      recordVideo: { dir: out, size },
      hasTouch: true,
    });
  p.setDefaultTimeout(5000);
  const wait = (n) => p.waitForTimeout(n),
    tap = async (k) =>
      p
        .locator('[data-act="' + k + '"]')
        .first()
        .tap();
  await p.goto(process.env.MESH_URL || "http://127.0.0.1:43846/");
  await p.locator("[data-act=portrait]").waitFor();
  await wait(660);
  await tap("portrait");
  await wait(920);
  await tap("pass");
  await p.locator("#reply").waitFor();
  await wait(580);
  await p
    .locator("#reply")
    .pressSequentially(
      "Du erklärst sogar Verträge so, dass ich sie verstehe.",
      { delay: 19 },
    );
  await wait(460);
  await tap("check");
  await wait(640);
  await tap("send");
  await p.locator("[data-act=return]").waitFor();
  await wait(640);
  await tap("return");
  await p.locator('[data-act="take:0"]').waitFor();
  await wait(710);
  await tap("take:0");
  await wait(1050);
  await tap("add");
  await wait(730);
  await tap("card");
  await p.locator("canvas").waitFor();
  await wait(720);
  const dl = p.waitForEvent("download");
  await tap("png");
  await (await dl).saveAs(out + "/Filmkarte.png");
  await wait(950);
  const video = p.video();
  await p.close();
  await video.saveAs(out + "/Mesh.webm");
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
