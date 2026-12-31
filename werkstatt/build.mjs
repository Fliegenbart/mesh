import { createRequire } from "node:module";
import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
} from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const dep = createRequire(
  new URL("../atelier/pilot/package.json", import.meta.url),
);
const javascript = dep("esbuild")
  .buildSync({
    entryPoints: ["app.jsx"],
    bundle: true,
    format: "iife",
    jsx: "automatic",
    write: false,
    minify: true,
    legalComments: "inline",
    target: ["safari16", "chrome110"],
    nodePaths: [resolve("../atelier/pilot/node_modules")],
    define: { "process.env.NODE_ENV": '"production"' },
  })
  .outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const base = "../erlebnis/assets/";
const css = read("style.css", "utf8").replace(
  /url\(assets\/([\w.\-]+)\)/g,
  (_, name) => {
    const file = (name === "abend.webp" ? "assets/" : base) + name;
    return (
      "url(data:" +
      (name.endsWith("woff2") ? "font/woff2" : "image/webp") +
      ";base64," +
      read(file).toString("base64") +
      ")"
    );
  },
);
const licenses = [
  "OFL-Archivo.txt",
  "OFL-Newsreader.txt",
  "React-LICENSE.txt",
  "React-DOM-LICENSE.txt",
]
  .map((f) => read(base + f, "utf8"))
  .concat(
    read("../erlebnis/icons.js", "utf8").split("/*").at(-1).split("*/")[0],
  );
const hash = createHash("sha256").update(javascript).digest("base64");
const icon = read("../atelier/pilot/live/mark.svg").toString("base64");
const doc = `<!doctype html><html lang="de"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; font-src data:; img-src data:; connect-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="theme-color" content="#f9f8f4"><title>Mesh · Gespräch und Möglichkeiten</title>
<link rel="icon" href="data:image/svg+xml;base64,${icon}">
<style>${css}</style></head><body><div id="root"><noscript>Für die Probe brauchst du JavaScript.</noscript></div>
<script>${javascript}</script></body></html>
<!-- ${licenses.join("\n").replaceAll("--", "–")} -->`;
if (
  /#beitritt\/[A-Za-z0-9_-]{30,}|mesh\.labpulse\.|api[_-]?key\s*=|<script src=/i.test(
    doc,
  )
)
  throw new Error("Unzulässige Verbindung zum Pilotkreis");
mkdirSync("dist", { recursive: true });
write("dist/Mesh-Werkstatt.html", doc);
console.log(
  "Mesh · " + Math.round(doc.length / 1024) + " KiB, eigenständige HTML-Datei",
);
