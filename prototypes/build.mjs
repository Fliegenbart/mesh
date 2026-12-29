import { readFileSync, writeFileSync } from "node:fs";
import { Script } from "node:vm";

const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const check = process.argv.includes("--check");
const targets = {
  stream: "Stream",
  begegnungen: "Begegnungen",
  anfang: "Anfang",
};
for (const [dir, name] of Object.entries(targets)) {
  const local = (file) => read("src/" + dir + "/" + file);
  const parts = {
    style: local("style.css"),
    icons: read("src/common/icons.js"),
    faces: read("src/common/avatars.js"),
    art: dir === "anfang" ? local("meadow.js") : read("src/common/art.js"),
    shared: dir === "anfang" ? local("helpers.js") : "",
    app: local("app.js"),
  };
  const page = local("page.html").replace(/\/\*(\w+)\*\//g, (_, key) => {
    if (!Object.hasOwn(parts, key))
      throw new Error("Unknown template part: " + key);
    return parts[key].trimEnd();
  });
  const path = "Mesh-" + name + ".html";
  new Script(page.split("<script>")[1].split("</script>")[0], {
    filename: path,
  });
  if (check) {
    if (read(path) !== page) throw new Error("Rebuild required for " + path);
  } else writeFileSync(new URL(path, import.meta.url), page);
  console.log(path, check ? "OK" : "built");
}
new Script(read("Mesh.html").split("<script>")[1].split("</script>")[0]);
