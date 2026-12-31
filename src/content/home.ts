import { listings as plans } from "../data/market";
import { newReading } from "./field-notes";
import {
  primary as b,
  annual as p,
  brands,
  catalog,
  coupon,
} from "../data/db";
import { couponBrands } from "../data/coupons";
import { monthly } from "../lib/math";
import {
  ico,
  a,
  mark,
  signup,
  copyCode,
  couponBlock,
  heading,
  links,
  cycleOptions,
  short,
  type Page,
  type Pair,
  type QA,
} from "../lib/ui";
import { date } from "../site.config";
export const budgets: Pair[] = [
  "5 元以内",
  "5–10 元",
  "10–15 元",
  "15–25 元",
  "25–50 元",
  "50 元以上",
].map((label, i) => [
  "/budget/" +
    ["under-5", "under-10", "under-15", "under-25", "under-50", "over-50"][i] +
    "/",
  label,
]);
export const scenes: Pair[] = [
  ["/guides/light/", "轻量使用"],
  ["/budget/", "学生预算"],
  ["/guides/devices/", "多设备使用"],
  ["/plans/", "大流量需求"],
  ["/pay-as-you-go/", "不限时套餐"],
  ["/annual/", "长期订阅"],
  ["/monthly/", "短期试用"],
  ["/guides/ai-work/", "AI 办公"],
  ["/guides/video/", "视频使用"],
  ["/clients/", "跨平台客户端"],
];
export const topics: Pair[] = [
  ["/cheap/", "低价机场选购"],
  ["/annual/", "年付机场"],
  ["/pay-as-you-go/", "不限时机场"],
  ["/coupons/", "机场优惠码"],
  ["/compare/", "机场套餐比较"],
  ["/clients/", "客户端知识"],
  ["/knowledge/", "网络技术百科"],
  ["/guides/first-purchase/", "消费风险与选择建议"],
];
export const questions: QA[] = [
  [
    "一元机场是什么？",
    "一元机场是独立的订阅消费参考站，整理品牌资料、套餐价格和客户端信息，提供成本计算。本站不销售订阅。",
    "/about/",
  ],
  [
    "真的有一元一个月的机场吗？",
    "“一元”是站名。当前档案里没有实付或折算每月一元的周期套餐，无法据此判断其他渠道的报价。",
    "/budget/under-5/",
  ],
  [
    "便宜机场应该如何选择？",
    "先排除超过付款上限和流量不足的套餐，再按实际使用月数分摊费用。新用户还要考虑客户端价格和退出成本。",
    "/cheap/",
  ],
  [
    "机场一个月多少钱？",
    `当前按月付款的档案从 ¥${Math.min(...plans.filter((x) => x.billingMonths === 1).map((x) => x.priceCny))} 起。年付折算可以更低，但需一次付清全年费用。`,
    "/monthly/",
  ],
  [
    `年付${p.priceCny}元是什么意思？`,
    `购买时支付 ${p.priceCny} 元，除以 12 得到月均 ${monthly(p)} 元。只用半年且不能退款，实际每个使用月就要 ${p.priceCny / 6} 元。`,
    "/tools/monthly-cost/",
  ],
  [
    "每个月60GB够不够？",
    "按 30 天均分是每天 2GB。若每小时视频用 1.8GB，每天看一小时后留给其他任务的空间就很少。",
    "/guides/60gb-usage/",
  ],
  [
    "年付与月付有什么区别？",
    "年付一次支出较多，月付可以按月决定是否继续。两者的刷新日、额度和退款规则要分别看。",
    "/guides/annual-vs-monthly/",
  ],
  [
    "不限时套餐适合什么人？",
    "适合用量间歇、且能确认没有短期到期限制的人。有效期和服务持续性仍需核对。",
    "/pay-as-you-go/",
  ],
  [
    "如何比较不同套餐的真实成本？",
    "把不可退回的支出除以实际消费的 GB 数。未用完的部分也已付费，实际单位成本通常高于标称值。",
    "/tools/actual-cost/",
  ],
  [
    "可信云有哪些套餐？",
    "项目资料列出" +
      catalog(b)
        .map((x) => x.name)
        .join("、") +
      "。在售情况以结算页为准。",
    b.url,
  ],
  [
    "优惠码是否一定有效？",
    `不能保证。${coupon.code} 仅有代码记录，折扣比例、适用范围及截止日期需在付款前确认。`,
    "/coupons/",
  ],
  [
    "客户端应该怎么选择？",
    "先按操作系统和处理器架构排除不兼容版本，再向服务方确认格式支持，留意软件是否另行收费。",
    "/clients/",
  ],
];
const flight = `<div class="flight" aria-hidden="true"><svg viewBox="0 0 420 360"><path d="M-10 348C110 329 254 282 208 231S118 329 266 176" stroke="white" stroke-width="2.8" stroke-dasharray="7 9" stroke-linecap="round" fill="none"/></svg><img src="/images/plane.svg" width="310" height="208" alt=""><i>✦</i><i>✦</i><i>✧</i></div>`;
const hero = `<div class="hero"><section class="glass intro">
${flight}<div class="introcopy"><div class="eyebrow"><svg width="21" height="21" viewBox="-12 -12 24 24" aria-hidden="true">${[0, 72, 144, 216, 288].map((d) => `<path transform="rotate(${d})" d="M0 0Q-7-6-1.7-11L0-9 1.7-11Q7-6 0 0" fill="#e978a6"/>`).join("")}<circle r="2" fill="#fff"/></svg> SAKURA SKY <em>·</em> 樱空漫游</div>
<h1>选机场，<span>先算月账。</span></h1><p>看懂实付金额、每月流量与使用周期，<br>找到适合自己预算的机场套餐。</p>
<div class="actions">${a("/compare/", ico("ArrowLeftRight") + "开始对比", "btn primary")}${a("/brands/", ico("LayoutGrid") + "浏览品牌库", "btn")}</div>
<div class="shortcuts">${a("/recommend/", `<b>${brands.length}</b> 家推荐`)}${a("/plans/", `<b>${plans.length}</b> 个报价`)}${a("/coupons/", `<b>${couponBrands.length}</b> 家优惠码`)}</div></div></section>
<section class="glass pick"><div class="badge">${ico("Sparkles", 16)} 本期推荐</div>${mark(b, 90)}
<h2>${b.name}<span>TRUST CLOUD</span></h2>
<div class="price"><b><sup>¥</sup>${p.priceCny}</b> / 年 <i></i><span>折合 <strong>¥${monthly(p)}</strong>/月</span><span>每月 <strong>${p.monthlyTrafficGB}GB</strong></span></div>
<div class="claims">${ico("CircleCheck", 16)} 每30天刷新 ${ico("CircleCheck", 16)} IEPL 专线 ${ico("CircleCheck", 16)} 多设备</div>
${copyCode(b, coupon.code)}
<div class="actions">${signup(b)}${a(b.url + "#plans", "查看套餐", "btn")}${a(b.url, "品牌详情" + ico("ChevronRight", 15), "btn plain")}</div>
<small>来源为品牌资料 · ${a("/disclosure/", "推广链接可能产生佣金")}，以实际页面为准</small></section></div>
<form class="glass quick" action="/tools/budget-calculator/"><h2>${ico("Calculator", 28)}预算试算</h2>
<label>月均预算 <input name="budget" type="number" min="0" max="100000000" step="any" required value="25" aria-label="月均预算">元</label>
<label>每月流量 <input name="demand" type="number" min=".001" max="100000000" step="any" required value="100" aria-label="每月流量">GB</label>
<label>付款周期 <select name="cycle" aria-label="付款周期">${cycleOptions}</select></label>
<button class="btn">查看匹配 ${ico("ArrowRight", 19)}</button></form>`;
const quickBrands =
  heading("品牌速览", "Layers", "/brands/", "查看全部 34 家品牌") +
  `<div class="five" id="quick-brands">${brands
    .slice(0, 5)
    .map((x, i) => {
      const plan = plans[i];
      const rate =
        plan.billingType === "年付"
          ? "折合 ¥" + Number(monthly(plan)!.toFixed(2)) + "/月"
          : "约 ¥" + (plan.priceCny / plan.totalTrafficGB).toFixed(2) + "/GB";
      return `<article class="glass lift mini">
      <a href="${x.url}" class="mini-detail">${mark(x, 48)}
        <div><h3>${x.name}${ico("ChevronRight", 15)}</h3><span>${short(plan)}</span><small>${rate}</small></div>
      </a>
      ${couponBlock(x)}
      ${signup(x)}
      <small class="mini-note">推广链接 · 购买可能产生佣金</small>
    </article>`;
    })
    .join("")}</div>`;
export const guides =
  heading("选购指南", "BookOpen", "/guides/", "更多指南") +
  `<div class="mag">
<a class="glass lift feature" href="/guides/annual-vs-monthly/"><img loading="lazy" src="/images/train.webp" width="1200" height="600" alt="夕阳下穿过樱花林的电车与纸飞机"><div><span>精选专题</span><h3>年付和月付怎么选？</h3>阅读全文 ${ico("ArrowRight", 18)}</div></a>
${[
  [
    "/guides/60gb-usage/",
    "60GB 够用多久？",
    "按视频时长估算月用量",
    "calendar",
  ],
  ["/clients/", "客户端怎么选？", "从设备和系统开始筛选", "devices"],
]
  .map(([url, n, d, icon]) =>
    a(
      url,
      `<div><h3>${n}</h3>${d}</div><img src="/images/${icon}.svg" width="96" height="96" alt="" loading="lazy">`,
      "glass lift story",
    ),
  )
  .join("")}</div>`;
export const home: Page = {
  url: "/",
  name: "一元机场",
  title: "一元机场｜便宜机场推荐、套餐价格对比与选购指南",
  category: "首页",
  desc: "一元机场整理机场品牌、套餐价格、月均成本、流量额度与客户端使用指南，提供预算试算、年付月付比较及不同使用场景的选购参考。",
  body:
    hero +
    quickBrands +
    guides +
    newReading +
    `<div class="pair">${[
      ["按预算选择", budgets],
      ["按使用场景选择", scenes],
    ]
      .map(
        ([n, l]) =>
          `<section class="glass block"><h2>${n}</h2>${links(l as Pair[])}</section>`,
      )
      .join("")}</div>
${heading("原创价格研究", "ChartNoAxesCombined", "/research/", "研究中心")}
<div class="grid studies">${[
      ["price-index", "品牌价格观察", "ChartColumn"],
      ["annual-cost", "年付与月付实付", "Scale"],
      ["cost", "每 GB 价格分布", "ChartScatter"],
      ["budget-distribution", "预算与流量供给", "ChartBar"],
      ["traffic-utilization", "套餐闲置成本", "ChartLine"],
      ["packs", "一次性包使用模型", "PackageOpen"],
    ]
      .map(([u, n, i]) =>
        a(
          "/research/" + u + "/",
          ico(i, 25) + n + ico("ArrowUpRight", 17),
          "glass lift",
        ),
      )
      .join("")}</div>
<section class="glass block">${heading("客户端中心", "MonitorSmartphone", "/clients/")}${links(["Windows", "macOS", "Android", "iOS", "Linux", "Router"].map((s) => ["/clients/" + s.toLowerCase() + "/", s === "Router" ? "路由器及其他" : s]))}</section>
<section class="glass block"><h2>更多专题</h2>${links(topics)}</section>
<section class="glass block">${heading("最新内容与更新记录", "History", "/updates/", "全部记录")}<p>发布与首次整理 · ${date}</p>${links(
      [
        ["/research/price-index/", "34 家品牌价格快照"],
        ["/guides/first-purchase/", "首次购买核对清单"],
        ["/plans/", "套餐数据库"],
      ],
    )}</section>`,
  faq: questions,
};
