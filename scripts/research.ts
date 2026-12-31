import { studies } from "../src/content/research";
import { writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
mkdirSync("public/data", { recursive: true });
for (const study of studies) {
  const path = "public/data/" + study.slug + ".json";
  writeFileSync(path, JSON.stringify(study, null, 2));
  assert.deepEqual(
    JSON.parse(
      execFileSync("node", ["public/data/recalculate.mjs", path], {
        encoding: "utf8",
      }),
    ),
    study.rows,
  );
  console.log(study.slug, study.source.length, "OK");
}
