import { exhibits } from "./study-tables";
import { readFileSync } from "node:fs";
import { a, ico, type Page } from "../lib/ui";
const shelves = [
  ["账单与续费", "ReceiptText"],
  ["流量规划", "ChartPie"],
  ["连接排查", "Activity"],
  ["周期与用量", "CalendarDays"],
];
export const notes = [
  readFileSync("src/content/field-notes.md", "utf8"),
  readFileSync("src/content/series.md", "utf8"),
]
  .join("\n")
  .trim()
  .split(/^# /m)
  .filter(Boolean)
  .map((raw, i) => {
    const [header, desc, response, ...lines] = raw.trim().split(/\r?\n/);
    const [path, name] = header.split(/ (.+)/);
    const [folder, id] = path.split("/");
    const answer = response.split("\t");
    const sections = lines
      .join("\n")
      .split(/^## /m)
      .filter(Boolean)
      .map((chunk) => chunk.trim().split("\n"));
    if (!name || !desc || answer.length !== 4 || sections.length < 3)
      throw Error(header);
    const url = "/" + path + "/";
    const category = folder === "guides" ? "选购指南" : "技术百科";
    const toc = sections.map(([title], n) => a("#part-" + n, title)).join("");
    const content = sections
      .map(
        ([title, ...paragraphs], n) =>
          `<h2 id="part-${n}">${title}</h2>${paragraphs.map((t) => `<p>${t}</p>`).join("")}${exhibits[id]?.[0] === n ? exhibits[id][1] : ""}`,
      )
      .join("");
    const page: Page = {
      url,
      name,
      category,
      desc,
      type: "Article",
      body: `<div class="reading"><aside class="glass block"><h2>文章目录</h2>${toc}</aside><article class="glass paper">${content}<small>一元机场编辑部 · 案例为说明原理的假设情境，未对具体品牌进行实测。</small></article></div>`,
    };
    return { page, folder, id, answer, group: Math.floor(i / 4) };
  });
const series = [
  ["预算决策", "Wallet", "首付、月费和额外开销"],
  ["晚高峰排查", "Activity", "从一次卡顿到七天记录"],
  ["账单核对", "ReceiptText", "对齐设备、流量与扣费"],
].map(([title, icon, caption], i) => {
  const group = notes.slice(16 + i * 4, 20 + i * 4).map((v) => v.page);
  for (const page of group)
    page.body += `<section class="glass block series-more"><h2>${title} · 同系列阅读</h2>${group
      .filter((other) => other !== page)
      .map((other) => a(other.url, other.name + " →"))
      .join("")}</section>`;
  const [lead, ...rest] = group;
  return `<section class="glass block series-card"><div class="series-label">${ico(icon, 20)} ${title}</div>${a(lead.url, `<h3>${lead.name}</h3><p>${caption} ↗</p>`, "series-lead")}${rest.map((p) => a(p.url, p.name, "series-link")).join("")}</section>`;
});
export const features = `<section class="series" id="series"><div class="heading"><h2>${ico("BookOpen", 25)} 深度专题</h2><span>3 个系列 · 12 篇新文</span></div><div class="grid">${series.join("")}</div></section>`;
export const newReading =
  features +
  `<div class="heading" id="new-reading"><h2>${ico("BookOpen", 25)}实用新文</h2>${a("/knowledge/", "技术百科 →")}</div>
<div class="grid reading-shelves">${shelves
    .map(
      ([label, icon], group) =>
        `<section class="glass block"><h3>${ico(icon, 21)} ${label}</h3>${notes
          .filter((n) => n.group === group)
          .map(({ page }) =>
            a(
              page.url,
              `<b>${page.name}</b><span>${page.desc.split("。")[0]}。</span>`,
            ),
          )
          .join("")}</section>`,
    )
    .join("")}</div>`;
