import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const paths = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && e.name !== "sw.js")
  .map(
    (e) =>
      e.parentPath.replace(/^dist/, ".").replaceAll("\\", "/") + "/" + e.name,
  )
  .sort();
const hash = createHash("sha256");
const worker = readFileSync("scripts/worker.js", "utf8");
hash.update(worker);
for (const name of paths)
  hash.update(name).update(readFileSync("dist/" + name));
writeFileSync(
  "dist/sw.js",
  "const revision=" +
    JSON.stringify(hash.digest("hex").slice(0, 16)) +
    ",files=" +
    JSON.stringify(paths) +
    ";\n" +
    worker,
);
writeFileSync("dist/.nojekyll", "");
