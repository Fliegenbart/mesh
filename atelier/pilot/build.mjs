import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  mkdirSync,
  readFileSync as read,
  writeFileSync as write,
  copyFileSync,
} from "node:fs";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const require = createRequire(import.meta.url);
const src = "../../erlebnis/";
const text = (file) => read(file, "utf8");
const out = "dist/";
mkdirSync(out, { recursive: true });
const files = [
  "archivo-latin-standard-normal.woff2",
  "serif.woff2",
  "coast.webp",
  "days.webp",
];
for (const name of files) copyFileSync(src + "assets/" + name, out + name);
copyFileSync("live/mark.svg", out + "mark.svg");
const licenses = [
  "OFL-Archivo.txt",
  "OFL-Newsreader.txt",
  "React-LICENSE.txt",
  "React-DOM-LICENSE.txt",
]
  .map((f) => text(src + "assets/" + f))
  .concat(
    text(src + "icons.js")
      .split("/*")
      .at(-1)
      .split("*/")[0],
  )
  .join("\n");
write(out + "licenses.txt", licenses);
mkdirSync("build", { recursive: true });
copyFileSync("../../werkstatt/dialog.py", "build/dialog_core.py");
const css = (
  text(src + "style.css") +
  "\n" +
  text("live/style.css") +
  "\n" +
  text("live/jobs.css")
).replace(/url\(assets\/([\w.\-]+)\)/g, (_, name) =>
  files.includes(name) ? "url(" + name + ")" : "none",
);
const { buildSync, transformSync } = require("esbuild");
write(
  out + "mesh.css",
  transformSync(css, {
    loader: "css",
    minify: true,
    target: ["safari16", "chrome110"],
  }).code,
);
// Compile editorial prompts only. Do not copy the prototype or invoke any external model.
const promptData = execFileSync(
  "python3",
  [
    "-B",
    "-c",
    "import json,sys;sys.path.insert(0,'../../erlebnis');import brain;print(json.dumps({k:[v[1],brain.samples[k]] for k,v in brain.BANK.items()}))",
  ],
  { encoding: "utf8" },
).trim();
const built = buildSync({
  entryPoints: ["live/main.jsx"],
  bundle: true,
  format: "iife",
  write: false,
  jsx: "automatic",
  target: ["safari16", "chrome110"],
  minify: true,
  legalComments: "inline",
  define: { "process.env.NODE_ENV": '"production"', __QUESTIONS__: promptData },
  nodePaths: process.env.NODE_PATH?.split(":") || [],
}).outputFiles[0].text;
if (
  /#beitritt\/[A-Za-z0-9_-]{30,}|Michael Berger|Juri Mertens|Katja Aydin|mesh\.studio\.3|Guten Morgen, David|127\.0\.0\.1:|\.mp3|faces\.webp/.test(
    built,
  )
)
  throw new Error("Unzulässige Demodaten");
write(out + "mesh.js", built);
console.log("Mesh Kreis · " + Math.round(built.length / 1024) + " KiB JS");
