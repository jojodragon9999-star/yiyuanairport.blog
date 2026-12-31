import { annual, basic, pack, plans, type Plan } from "../data/db";
import { fmt, monthly, perGB, periods, project } from "../lib/math";
import {
  a,
  links,
  panel,
  planTable,
  table,
  type Page,
  type Pair,
} from "../lib/ui";
import { date } from "../site.config";
const sample = plans.filter((p) => p.sample),
  periodic = plans.filter((p) => p.billingMonths),
  years = plans.filter((p) => p.billingMonths === 12),
  packs = plans.filter((p) => !p.billingMonths);
const sampleCycle = sample.filter((p) => p.billingMonths);
type Study = {
  slug: string;
  title: string;
  question: string;
  source: Plan[];
  method: string;
  labels: string[];
  rows: (number | string)[][];
  note: string;
  mode?: "line" | "scatter" | "bar" | "double";
  tool: string;
};
function bins(set: Plan[], fn: (p: Plan) => number, limits: number[]) {
  return limits.map((top, i) => [
    top === Infinity ? ">" + limits[i - 1] : "≤" + top,
    set.filter((p) => fn(p) > (limits[i - 1] ?? 0) && fn(p) <= top).length,
  ]);
}
const monthPrices = sampleCycle.map((p) => monthly(p)!).sort((a, b) => a - b);
const crossover = Math.ceil(annual.priceCny / basic.priceCny);
const thresholds = [5, 10, 15, 25, 50, 100, 200];
const supply = thresholds.map((t) => [
  t,
  Math.max(
    0,
    ...periodic.filter((p) => monthly(p)! <= t).map((p) => p.monthlyTrafficGB!),
  ),
]);
const curve = [5, 10, 15, 20, 30, 40, 50, 60]
  .filter((n) => n <= annual.monthlyTrafficGB!)
  .map((n) => [
    n,
    fmt(monthly(annual)! / n, 4),
    fmt(100 * (1 - n / annual.monthlyTrafficGB!)),
  ]);
const costRows = periodic.map(
  (p) =>
    [p.monthlyTrafficGB!, fmt(perGB(p), 4), p.brand, p.name] as [
      number,
      number,
      string,
      string,
    ],
);
export const studies: Study[] = [
  {
    slug: "price-index",
    title: "34 家品牌套餐样本价格观察",
    question: "每家只取一个报价，常见的折合月费是多少？",
    source: sample,
    method: `每品牌取清单首条，排除 ${sample.length - sampleCycle.length} 个一次性包后，按实付除以计费月数分组。每档大于上一界限且不超过本档上限。`,
    labels: ["月均区间上限（元）", "品牌数"],
    rows: bins(sampleCycle, (p) => monthly(p)!, [5, 10, 15, 20, 25, Infinity]),
    note: `可比的 ${sampleCycle.length} 个周期报价中，月均中位数为 ${fmt(monthPrices[Math.floor(monthPrices.length / 2)])} 元。最低折合 ${fmt(monthPrices[0])} 元，需要先查年付门槛。相同价位的多家品牌并不保证相同体验。`,
    tool: "budget-calculator",
  },
  {
    slug: "annual-cost",
    title: "年付与月付实际支出比较",
    question: "不用满一年时，提前支付年费何时能减少支出？",
    source: [annual, basic],
    method:
      "仅取可信云年费小礼包和基础版，假设两档均够用、月付逐月续、年付无退款。差额等于年费减月费乘使用月数。",
    labels: ["使用月数", "年付实付（元）", "月付累计（元）", "差额（元）"],
    rows: periods(annual.priceCny, basic.priceCny),
    mode: "double",
    note: `从第 ${crossover} 个月起年费不高于累计月费。若月需求超过 ${annual.monthlyTrafficGB}GB，年包额度不足，这个结论就不适用。`,
    tool: "annual-vs-monthly",
  },
  {
    slug: "budget-distribution",
    title: "预算与流量供给",
    question: "固定月均上限，最多能找到多少月流量？",
    source: periodic,
    method:
      "纳入所有周期档，含同品牌多档，排除一次性包。对每个上限取折合月费不超过该值的最大月额度，空集记零。",
    labels: ["月均上限（元）", "最大月额度（GB）"],
    rows: supply,
    mode: "bar",
    note: `上限从 10 元提高到 25 元，最高额度从 ${supply[1][1]}GB 变为 ${supply[3][1]}GB。若不能接受年付，还需按周期重新筛选。`,
    tool: "budget-calculator",
  },
  {
    slug: "packs",
    title: "一次性流量包的使用模型",
    question: "用量很小时，流量包的月均成本会低到多少？",
    source: packs,
    method:
      "取所有一次性包，假设每月消耗 5GB 且可用完。月数等于总量除以 5，估算月均等于价格除以月数。",
    labels: ["品牌", "估算月均（元）", "预计月数"],
    rows: packs.map((p) => {
      const r = project(p.priceCny, p.totalTrafficGB, 5);
      return [p.brand, fmt(r.cost), r.months];
    }),
    mode: "bar",
    note: `${pack.brand}的包按此用量可用 ${pack.totalTrafficGB / 5} 个月。其余包有效期待核实，若半年到期，应改用半年实际消耗量评估。`,
    tool: "unlimited-time",
  },
  {
    slug: "traffic-utilization",
    title: "轻量用户的套餐闲置成本",
    question: "同一个年包，每月只用一部分会怎样？",
    source: [annual],
    method:
      "只对可信云年包演算。假定每月消耗一样多，用月均费用除以实耗量。闲置率等于未用额度除以当月额度。横轴为假设用量。",
    labels: ["实耗（GB/月）", "实耗成本（元/GB）", "闲置率（%）"],
    rows: curve,
    mode: "line",
    note: `每月用 10GB 时，每 GB 支出为 ${curve[1][1]} 元。用到 30GB 时降到 ${curve[4][1]} 元。为降低单位成本而增加无用下载，并不会减少扣款。`,
    tool: "idle-rate",
  },
  {
    slug: "cost",
    title: "每 GB 名义成本分布",
    question: "月额度越大，名义单价一定越低吗？",
    source: periodic,
    method:
      "全部周期报价逐档计算，排除一次性包。实付除以月数与月额度的乘积。每点代表一档，相同报价重叠，横轴按月额度对数缩放。",
    labels: ["月额度（GB）", "元/GB", "品牌", "套餐"],
    rows: costRows,
    mode: "scatter",
    note: `单价范围为 ${Math.min(...costRows.map((r) => r[1]))} 至 ${Math.max(...costRows.map((r) => r[1]))} 元。多档套餐即使额度翻倍，单价也可能不变，例如可信云基础版与标准版。`,
    tool: "cost-per-gb",
  },
  {
    slug: "prepayment",
    title: "年付的预付款门槛",
    question: "首次扣款不到百元，能覆盖多少年付样本？",
    source: years,
    method:
      "仅纳入年付套餐，按全年一次实付统计，区间下端开放、上端闭合，不叠加优惠。",
    labels: ["年费上限（元）", "套餐数"],
    rows: bins(years, (p) => p.priceCny, [80, 90, 99, 110, 120, Infinity]),
    note: `年付样本中有 ${years.filter((p) => p.priceCny < 100).length} 档首次金额不到百元。较低门槛不保证较高的月额度。`,
    tool: "monthly-cost",
  },
];
function chart(s: Study) {
  const { rows, labels, mode } = s,
    double = mode === "double",
    bar = mode === "bar",
    scatter = mode === "scatter",
    line = mode === "line";
  const max = Math.max(
    ...rows.map((r) => Math.max(+r[1], double ? +r[2] : 0)),
    1e-6,
  );
  const scale = (v: number) => (scatter ? Math.log(v) : v);
  const step = 592 / rows.length,
    lo = Math.min(...rows.map((r) => scale(+r[0]))),
    hi = Math.max(...rows.map((r) => scale(+r[0])));
  const x = (i: number) =>
    scatter || line
      ? 70 + (565 * (scale(+rows[i][0]) - lo)) / (hi - lo || 1)
      : 54 + step * (i + 0.5);
  const y = (i: number, j = 1) => 214 - (174 * +rows[i][j]) / max;
  const text = (x: number, y: number, t: string | number) =>
    `<text x="${x}" y="${y}" fill="currentColor" text-anchor="middle">${t}</text>`;
  const svg = bar
    ? rows
        .map(
          ([k, v], i) =>
            `${text(52, 34 + i * 32, k)}<rect x="104" y="${18 + i * 32}" width="${(+v / max) * 480}" height="20" rx="6" fill="#9761d8"/>${text(143 + (+v / max) * 480, 34 + i * 32, v)}`,
        )
        .join("")
    : [0, 0.5, 1]
        .map(
          (j) =>
            `<path stroke="currentColor" opacity=".16" d="M52 ${214 - j * 174}H655"/>${text(26, 219 - j * 174, fmt(j * max, 3))}`,
        )
        .join("") +
      (line
        ? `<polyline fill="none" stroke="#9551d1" stroke-width="3" points="${rows.map((_, i) => x(i) + "," + y(i)).join(" ")}"/>`
        : "") +
      rows
        .map(([k], i) => {
          const cols = (double ? [1, 2] : [1])
            .map(
              (j) =>
                `<rect x="${x(i) + (double ? (j - 2) * 28 : -20)}" y="${y(i, j)}" width="${double ? 26 : 40}" height="${214 - y(i, j)}" fill="${j === 1 ? "#9657d8" : "#e47ba8"}" rx="5"/>`,
            )
            .join("");
          return (
            (scatter || line
              ? `<circle cx="${x(i)}" cy="${y(i)}" r="5.5" fill="#9a56d8" stroke="white"/>`
              : cols) + (!scatter ? text(x(i), 242, k) : "")
          );
        })
        .join("") +
      (scatter
        ? [15, 60, 150, 600, 1500]
            .map((n) => text(70 + (565 * (scale(n) - lo)) / (hi - lo), 242, n))
            .join("")
        : "");
  return `<figure><figcaption>${labels[0]} · 紫色为${labels[1]}${double ? "，粉色为" + labels[2] : ""}</figcaption><div class="scroll" tabindex="0" role="region" aria-label="${s.title}图表"><svg viewBox="0 0 680 260" role="img" aria-label="${s.title}，数据见下表">${svg}</svg></div><small>项目资料 · ${date} 录入 · ${s.source.length} 档样本</small></figure>`;
}
export const studyLinks: Pair[] = studies.map((s) => [
  "/research/" + s.slug + "/",
  s.title,
]);
export const research: Page[] = [
  {
    url: "/research/",
    category: "研究",
    name: "原创价格研究中心",
    desc: "以项目提供的报价快照为基础，比较周期、额度和预付压力。所有模型均提供计算方法和原始表格。",
    body: panel(
      "研究目录",
      links([...studyLinks, ["/research/price-history/", "价格更新历史"]]),
    ),
  },
  ...studies.map((s, i): Page => ({
    url: studyLinks[i][0],
    name: s.title,
    category: "研究",
    desc: s.question,
    type: "Article",
    body:
      panel(
        "主要发现",
        `<p>${s.note}</p>` +
          chart(s) +
          table(s.labels, s.rows, "图表数据 · 数学计算结果"),
      ) +
      panel(
        "样本与方法",
        `<p>${s.method}</p><p>数据来自项目品牌清单及可信云档案，原始采集日不详。${date} 首次录入，版本 1.0。大佬云为近似报价。结果仅代表这组样本，不能外推整个市场，也不代表测试表现或现时售价。</p><p>${a("/data/" + s.slug + ".json", "下载输入与结果 JSON")} · ${a("/data/recalculate.mjs", "下载复算脚本")}。把两个文件放在同一目录，执行 <code>node recalculate.mjs ${s.slug}.json</code>。</p>`,
      ) +
      panel("原始报价", planTable(s.source)),
    related: [
      ["/methodology/", "研究方法"],
      ["/research/price-history/", "更新历史"],
      ["/tools/" + s.tool + "/", "用自己的数据复算"],
    ],
  })),
  {
    url: "/research/price-history/",
    category: "研究",
    name: "价格更新历史",
    desc: "当前只有一个录入时点，不足以判断涨跌方向。",
    body: panel(
      "首期基线",
      `<p>${date} · 首次入库 ${plans.length} 档，覆盖 ${sample.length} 家。尚无第二次独立核价记录。后续将按品牌、版本、周期、价格与额度保留差异，不对缺失时段插值。</p>` +
        links([["/plans/", "基线价格表"]]),
    ),
  },
];
