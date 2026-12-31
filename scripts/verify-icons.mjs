import { brandSvg } from "./brand-svg.mjs";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const digest = (s) => createHash("sha256").update(s).digest("hex");
const list = JSON.parse(readFileSync("src/data/snapshot.json")).map(
  ({ slug, name }, i) => {
    const path = "public/images/" + slug + ".svg",
      svg = readFileSync(path, "utf8");
    assert.equal(svg, brandSvg(name, i), path);
    assert(!/<image|href=|<script/i.test(svg));
    return {
      slug,
      name,
      path,
      sha256: digest(svg),
      source: "scripts/brand-svg.mjs",
      generatorIndex: i,
      design: i < 5 ? "项目自绘几何路径" : "几何底板与名称首字",
      externalAsset: false,
      usage: "本站页面导航与识别，不是官方标志",
      attribution: "品牌名称归各自权利人",
      thirdPartyPermission: null,
    };
  },
);
assert.equal(list.length, 34);
mkdirSync("reports", {recursive:true});
writeFileSync("reports/brand-art-registry.json", JSON.stringify(list, null, 2));
console.log(list.length, "SVG files identical to local generator");
