import { createRequire } from "node:module";
import { readFileSync as read, writeFileSync as write } from "node:fs";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const require = createRequire(import.meta.url);
const bundle = require("esbuild").buildSync({
  entryPoints: ["app.jsx"],
  bundle: true,
  format: "iife",
  jsx: "automatic",
  write: false,
  minify: true,
  legalComments: "inline",
  target: ["safari16", "chrome110"],
  define: { "process.env.NODE_ENV": '"production"' },
  nodePaths: process.env.NODE_PATH?.split(":") ?? [],
  loader: { ".txt": "text", ".mp3": "dataurl" },
}).outputFiles[0].text;
const css = read("style.css", "utf8").replace(
  /url\(assets\/([\w.\-]+)\)/g,
  (_, name) =>
    "url(data:" +
    (name.endsWith("woff2") ? "font/woff2" : "image/webp") +
    ";base64," +
    read("assets/" + name).toString("base64") +
    ")",
);
const doc = read("index.html", "utf8")
  .replace("/*STYLE*/", () => css)
  .replace("/*CODE*/", () => bundle.replace(/<\/script/gi, "<\\/script"));
const licenses = [
  "OFL-Archivo.txt",
  "OFL-Newsreader.txt",
  "React-LICENSE.txt",
  "React-DOM-LICENSE.txt",
]
  .map((file) => read("assets/" + file, "utf8"))
  .concat(read("icons.js", "utf8").split("/*").at(-1).split("*/")[0]);
write(
  "Mesh.html",
  doc + "\n<!-- " + licenses.join("\n").replaceAll("--", "–") + " -->",
);
console.log("Mesh.html · " + Math.round(doc.length / 1024) + " KB");
