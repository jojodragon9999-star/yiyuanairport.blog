import { listings } from "../data/market";
import { notes } from "./field-notes";
import { readFileSync } from "node:fs";
import { brands, plans, catalog } from "../data/db";
import { monthly, fmt } from "../lib/math";
import { type Page, a, table } from "../lib/ui";
import { date } from "../site.config";
import { ranges } from "./brands";
import { budgets } from "./home";
import tiers from "../data/tiers.json";
const manual = readFileSync("src/content/answers.tsv", "utf8")
  .trim()
  .split("\n")
  .map((s) => s.split("\t"));
const stop = new Set([
  "/404/",
  "/sitemap/",
  "/search/",
  "/contact/",
  "/privacy/",
  "/disclaimer/",
  "/editorial-policy/",
  "/about/",
  "/updates/",
]);
const pillar = "/guides/annual-vs-monthly/";
const topics: Record<string, RegExp> = {
  预付: /年包|预付|年付|首付|退出|续费/,
  计量: /倍率|扣量|计费量|传输|码率/,
  流量: /流量|用量|额度|闲置|GB/,
  兼容: /版本|设备|系统|安装|客户端/,
  质量: /延迟|抖动|超时|吞吐|实测|高峰/,
  有效期: /总量包|一次性|到期|剩余/,
  账单: /月均|实付|支出|总价|折扣|优惠/,
  取样: /复算|样本|中位数|观察|档位/,
};
const sections: Record<string, string> = {
  "/annual/": pillar,
  "/monthly/": pillar,
  "/cheap/": "/budget/",
  "/pay-as-you-go/": "/plans/",
  "/coupons/": "/plans/",
  "/guides/60gb-usage/": "/guides/traffic-calculation/",
  "/guides/video/": "/guides/60gb-usage/",
  "/guides/ai-work/": "/guides/traffic-calculation/",
  "/guides/light/": "/guides/60gb-usage/",
  "/knowledge/traffic-ratio/": "/knowledge/",
  "/tools/traffic-calculator/": "/knowledge/traffic-ratio/",
  "/tools/idle-rate/": "/tools/traffic-calculator/",
  "/tools/actual-cost/": "/tools/idle-rate/",
  "/tools/cost-per-gb/": "/tools/monthly-cost/",
  "/tools/annual-vs-monthly/": "/annual/",
  "/tools/coupon-calculator/": "/coupons/",
  "/compare/": "/plans/",
  "/research/prepayment/": "/research/annual-cost/",
  "/research/traffic-utilization/": "/research/cost/",
  "/research/price-history/": "/research/price-index/",
  "/guides/devices/": "/guides/first-purchase/",
  "/clients/mihomo/": "/clients/clash-verge-rev/",
};
export function parentOf(u: string): string | null {
  if (u === "/") return null;
  return (
    sections[u] ?? (u.split("/").length > 3 ? "/" + u.split("/")[1] + "/" : "/")
  );
}
export const decisions: {
  url: string;
  parent: string | null;
  entities: string[];
  candidates: { to: string; why: string; score: number; chosen: boolean }[];
}[] = [];
export function deepen(pages: Page[]) {
  const answers = new Map(manual.map(([u, ...rest]) => [u, rest]));
  for (const {page,answer} of notes) answers.set(page.url,answer);
  for (const b of brands) {
    const p = catalog(b)[0],
      n = p.monthlyTrafficGB;
    const rows = tiers[b.slug as keyof typeof tiers].entries;
    const q = n
      ? `${b.name}每期用到八成，实际单价多少？`
      : `${b.name}的总量包每月用 20 GB 能撑多久？`;
    const summary = n
      ? `${p.approx ? "约" : ""}${p.priceCny} 元${p.billingType}，每期 ${n} GB。每期用 ${fmt(n * 0.8)} GB，按 ${p.billingMonths} 期算，每个实耗 GB ${p.approx ? "约" : ""}${(p.priceCny / (p.totalTrafficGB * 0.8)).toFixed(4)} 元。`
      : `${p.totalTrafficGB} GB 总量按每月消耗 20 GB 估算，可覆盖 ${fmt(p.totalTrafficGB / 20)} 个月。若提前到期，理论时长还要缩短。`;
    answers.set(b.url, [
      q,
      summary +
        (rows.length
          ? `下方还有 ${rows.length} 条资料记录，可能与固定样本重合。`
          : "本期仅有起步档说明。"),
      n ? "/tools/actual-cost/" : "/research/packs/",
      n ? "换成你的实际消耗" : "查看其他总量包",
    ]);
  }
  budgets.forEach(([u, label], i) => {
    const s = listings.filter(
      (p) =>
        p.billingMonths &&
        monthly(p)! > ranges[i] &&
        monthly(p)! <= ranges[i + 1],
    );
    answers.set(u, [
      `月均${label}，还需要准备多少首付？`,
      s.length
        ? `本组有 ${s.length} 档周期报价，其中年付 ${s.filter((p) => p.billingMonths === 12).length} 档。单次付款从 ${Math.min(...s.map((p) => p.priceCny))} 元到 ${Math.max(...s.map((p) => p.priceCny))} 元。若要求每月 100 GB 且首次不超过 100 元，剩余 ${s.filter((p) => p.priceCny <= 100 && p.monthlyTrafficGB! >= 100).length} 档。约价按原值估算。`
        : "当前资料没有这个区间的周期套餐。一次性包按低用量推算的月均费用可能落入区间，购买时仍要支付整包价。",
      "/tools/budget-calculator/",
      "代入自己的首付上限",
    ]);
  });
  const entities = new Map(
    pages.map((p) => [
      p.url,
      Object.entries(topics)
        .filter(([, re]) =>
          re.test(
            p.name + p.desc + (answers.get(p.url) || []).slice(0, 2).join(""),
          ),
        )
        .map(([k]) => k),
    ]),
  );
  for (const page of pages) {
    const u = page.url;
    if (stop.has(u)) continue;
    const answer = answers.get(u);
    if (!answer || answer.length !== 4) throw Error("缺少独立解答 " + u);
    const [q, body, next, label] = answer;
    const tags = entities.get(u)!;
    const targets = new Set(
      [...page.body.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]),
    );
    for (const v of page.related || []) targets.add(v[0]);
    for (const v of page.faq || []) targets.add(v[2]);
    const candidates = pages
      .filter((p) => p !== page && !stop.has(p.url))
      .map((p) => {
        const common = entities.get(p.url)!.filter((t) => tags.includes(t));
        const family = parentOf(u) === p.url || parentOf(p.url) === u;
        const core = p.url === pillar && tags.includes("预付");
        const task = p.url === next;
        const score =
          (task ? 100 : 0) +
          (family ? 8 : 0) +
          (core ? 10 : 0) +
          common.length * 2;
        return {
          to: p.url,
          why: task
            ? "解答后续任务"
            : core
              ? "预付决策"
              : family
                ? "上下级专题"
                : common.join("、"),
          score,
          chosen: false,
        };
      })
      .filter(
        (x) => x.score >= 4 && (!x.to.startsWith("/brands/") || x.score >= 8),
      )
      .sort((a, b) => b.score - a.score || a.to.localeCompare(b.to));
    if (!candidates.some((c) => c.to === next)) throw Error("目标无效 " + next);
    const picks = candidates
      .filter(
        (c) =>
          !targets.has(c.to) &&
          c.to !== "/" &&
          (c.to === next || c.score >= 8 || c.why.includes("、")),
      )
      .slice(0, 2);
    const related = picks
      .map((c) => {
        c.chosen = true;
        return a(
          c.to,
          c.to === next ? label : pages.find((p) => p.url === c.to)!.name,
        );
      })
      .join("　·　");
    decisions.push({
      url: u,
      parent: parentOf(u),
      entities: tags,
      candidates: candidates
        .slice(0, 8)
        .concat(picks.filter((p) => candidates.indexOf(p) >= 8)),
    });
    const answerHTML = `<section id="decision" class="glass paper decision"><h2>${q}</h2><p>${body}</p>${related ? `<div data-connection="next">${related}</div>` : ""}</section>`;
    if (
      u.startsWith("/research/") &&
      u !== "/research/" &&
      u !== "/research/price-history/"
    ) {
      page.body += answerHTML;
    } else if (u.startsWith("/brands/") && u !== "/brands/") {
      page.desc = page.name + " · " + page.desc;
      page.body = page.body.replace(
        /(<section class="glass paper" id="archive")/,
        answerHTML + "$1",
      );
    } else if (
      ["/guides/", "/clients/", "/knowledge/", "/research/", "/faq/"].includes(
        u,
      )
    )
      page.body = answerHTML + page.body;
    else page.body += answerHTML;
    if (u === "/research/budget-distribution/") {
      const sensitivity = [40, 60, 61, 100, 120, 150].flatMap((g) =>
        [50, 100, 150].map((cap) => {
          const fit = plans.filter(
            (p) =>
              p.billingMonths && p.monthlyTrafficGB! >= g && p.priceCny <= cap,
          );
          return [
            g,
            cap,
            fit.length,
            fit.filter((p) => p.billingMonths === 12).length,
          ];
        }),
      );
      page.body += `<section class="glass paper" id="sensitivity"><h2>首付与忙月用量的交叉检验</h2><p>基线录入于 ${date}，对固定库的周期档同时施加两条限制。额度大于或等于需求且实付不高于上限才计入，同一品牌可有多档，排除总量包，不要求特定设备。约价按记录值计算。</p>${table(["月需求（GB）", "首付上限（元）", "符合档数", "其中年付"], sensitivity, "18 组预算压力测试 · 报价演算")}</section>`;
    }
  }
}
