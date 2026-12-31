import {decision} from "./brand-decisions";
import { listings as plans, offers } from "../data/market";
import { directory, scenarios } from "./market";
import { couponBrands } from "../data/coupons";
import { archive } from "./archive";
import {
  brands,
  primary,
  annual,
  pack,
  catalog,
  type Brand,
} from "../data/db";
import { amount, monthly, perGB, traffic, fmt } from "../lib/math";
import {
  a,
  add,
  basicLinks,
  couponBlock,
  signup,
  ico,
  links,
  mark,
  panel,
  planTable,
  table,
  type Page,
} from "../lib/ui";
import { date } from "../site.config";
import { budgets, scenes, questions } from "./home";
const detail = () =>
  panel(
    "证据与适用范围",
    table(
      ["资料项目", "证据状态", "购买前核对"],
      [
        ["价格与额度", "项目提供资料", "结算页的总价和期限"],
        ["折合月费和单价", "数学计算结果", "按十二期计算年包"],
        ["协议支持", "资料冲突", "所选档位可用格式"],
        ["线路与节点", "品牌描述，未实测", "地区与计费倍率"],
        ["优惠码", "待核实", "适用范围及实际抵扣"],
      ],
      "资料来源 KX · 不表示官方背书",
    ),
  ) +
  panel(
    "线路与节点的两种口径",
    `<p>品牌资料描述为${primary.officialClaims.join("、")}。峰值没有交代设备、时段或测试地点，不能用来推断日常速度。节点总数与分地区清单分开记录，下表只覆盖列出的地区。</p>` +
      table(
        ["地区", "列出节点数"],
        [
          ...primary.regions,
          ["合计", primary.regions.reduce((s, r) => s + Number(r[1]), 0)],
        ],
        "品牌资料 · 非在线监测",
      ) +
      `<p>协议${primary.protocols}。购买前请向服务方核对目标地区、系统和所选套餐。${a("/knowledge/iepl/", "如何阅读 IEPL 说明")}</p>`,
  ) +
  panel(
    "客户端、付款和活动",
    `<p>${primary.clientSupport}。设备说明为${primary.deviceLimit}。多人或多端同时使用前，应分别询问设备总数、并发连接数和共享限制。支持的付款方式记录为${primary.paymentMethods}，能否原路退款待确认。</p><p>代码的折扣、适用档位和有效期均未核实。轻量不限时包${pack.couponEligibility}，${pack.resetPolicy}。长期有效仍以持续提供服务为前提。</p>`,
  ) +
  panel(
    "哪一档值得先看？",
    `<p>年包的优势在于较低的折算金额，代价是先支付 ${annual.priceCny} 元，且${annual.resetPolicy}。若每期实际只用 10GB，全年只消费 120GB，实耗成本升至每 GB ${fmt(annual.priceCny / 120)} 元。刷新前未用完的部分能否结转，需要单独问清。</p><p>若月用量常超过 ${annual.monthlyTrafficGB}GB，不能把未来额度提前算进来。先比较月付档的余量，再核对峰值月份。旗舰版标注 1.5TB，本站按十进制折算。若几个月才用一次，可以把一次性包与同一时段的月付总额比较。</p><p>价格资料不含退款承诺或服务质量保障。为降低长期预付风险，请保留订单、计费规则和当日结算截图，并遮盖个人信息。</p>`,
  );
export const brandPages: Page[] = brands.map((b, i) => {
  const set = offers(b),
    p = set[0],
    q = p.monthlyTrafficGB;
  const score = (x: Brand) => {
    const o = offers(x)[0];
    return (
      Math.abs(o.priceCny - p.priceCny) +
      Math.abs(o.totalTrafficGB - p.totalTrafficGB) / 10
    );
  };
  const alt = brands
    .filter((x) => x !== b && catalog(x)[0].billingType === p.billingType)
    .sort((a, b) => score(a) - score(b))
    .slice(0, 2);
  const math = q
    ? `按每月 ${q}GB 算，${p.billingMonths} 个计费月的名义总量为 ${p.totalTrafficGB}GB，月均 ${fmt(monthly(p)!)} 元。若每月只用 ${q / 2}GB，实际单位成本约为 ${(perGB(p) * 2).toFixed(4)} 元/GB。`
    : `按每月用 10GB 假设，这一包理论上能用 ${p.totalTrafficGB / 10} 个月，摊为每月 ${fmt(perGB(p) * 10)} 元。只有在有效期允许用完的情况下才成立。`;
  return {
    url: b.url,
    name: b.name + "套餐与品牌档案",
    category: "品牌",
    desc: b.description,
    aliases: b.aliases,
    body:
      `<section class="glass paper" id="plans"><div class="actions">${mark(b)}<h2>${b.name} · ${amount(p)}</h2>${add(b)}${a("/compare/", "进入对比 →")}</div>${planTable([p], "代表套餐 · 价格与在售状态待确认")}<div class="brand-offers">${couponBlock(b)}${signup(b)}</div><small>优惠信息来自品牌清单，是否可用以结算页为准。推广链接可能产生佣金。</small><p>${math}</p></section>` +
      decision(b) + scenarios(b) + archive(b) +
      (i ? "" : detail()) +
      panel(
        "同周期的可替代选择",
        planTable(
          alt.map((x) => catalog(x)[0]),
          "按实付与总额度接近程度选择",
        ) +
          "<p>候选只比较账单条件。两个报价相同的套餐，刷新时间、可用设备和退款条件也可能不同。</p>",
      ) +
      panel(
        "资料与更新记录",
        `<p>${date} 首次整理 · ${b.sourceIds.join(" / ")} · ${b.verificationStatus}。${i ? "研究样本保留一档，其余明确报价可在套餐库对比。实际可购条件须向服务方核对。" : "品牌说明未经独立测试。"}原始采集日未知，未核实当前售价或在售状态。</p>`,
      ),
    faq: i
      ? [
          [
            b.name + "的样本能提供多少流量？",
            `资料列为 ${traffic(p)}，${amount(p)}。${q ? "按月提供的额度能否累积请核实。" : "一次性计费是否有期限请核实。"}`,
            q ? "/tools/cost-per-gb/" : "/tools/unlimited-time/",
          ],
        ]
      : [questions[4], questions[10]],
    related: [
      ...basicLinks.slice(1),
      ["/clients/", "客户端兼容性"],
      ["/faq/", "常见问题"],
    ],
  };
});
const periodic = plans
  .filter((p) => p.billingMonths)
  .sort((a, b) => monthly(a)! - monthly(b)!);
export const ranges = [0, 5, 10, 15, 25, 50, Infinity];
const budgetText = [
  "当前没有低至这一区间的周期报价。若只是偶发使用，先计算一次性包能否在期限内用完，别把分摊假设当成月付。",
  "低月均常以全年预付换取。学生可把全年生活费中能一次拿出的金额单列，确认假期是否仍有使用需求。",
  "适合从小额年包向上比较流量。若每月只多用几天，算清每多出一 GB 额度需要多付多少钱。",
  "实际月付选择增多。短项目优先按结束日计算需要续几次费，跨刷新日可能产生第二笔扣款。",
  "先确认是否真的需要增加流量。若问题出在某一时段的体验，购买更大额度也未必有帮助。",
  "大额套餐建议逐台汇总下载和同步量，另查设备并发限制。流量够用并不保证设备都能同时接入。",
];
export const commercial: Page[] = [
  {
    url: "/plans/",
    name: "套餐数据库",
    category: "套餐",
    desc:
      "34 家品牌共 " +
      plans.length +
      " 个报价样本。每 GB 成本按名义总量计算，1 TB 取 1000 GB，约价的派生值也为近似值。",
    body:
      directory,
    related: basicLinks.slice(0, 2),
  },
  {
    url: "/recommend/",
    name: "机场推荐",
    category: "专题",
    desc: `共收录 ${brands.length} 家机场。按名称或优惠码查找，点击代码复制。实际抵扣以结算页为准，展示顺序不代表服务质量排名。`,
    body:
      `<section class="glass paper" id="recommendations">
        <div class="rec-head">
          <h2>全部品牌</h2>
          <label class="rec-search" hidden>${ico("Search", 18)}<input id="rec-query" type="search" aria-label="搜索品牌" placeholder="品牌名称或优惠码"></label>
        </div>
        <div role="status" id="rec-status"></div>
        ${brands
          .map((b) => {
            const plan = catalog(b)[0];
            return `<article class="rec-entry" id="rec-${b.slug}">
            ${mark(b, 52)}
            <div class="rec-info">
              <div class="rec-title"><h3>${a(b.url, b.name)}</h3><span>${amount(plan)} · ${traffic(plan)}</span></div>
              <p>${b.description}</p>${couponBlock(b)}
            </div>
            <div class="rec-links">
              ${a(b.url, `查看套餐<span class="sr"> · ${b.name}</span>`, "btn")}
              ${signup(b)}
            </div>
            <small class="commission">推广链接 · 购买可能产生佣金</small>
          </article>`;
          })
          .join("")}
      </section>` + panel("从任务出发", links(scenes)),
    related: basicLinks,
  },
  {
    url: "/budget/",
    name: "按预算选择机场",
    category: "专题",
    desc: "按月均价格分组，左端不含、右端包含。年付需一次支付全年金额。",
    body:
      panel("选择月均区间", links(budgets)) +
      panel(
        "学生预算怎么拆？",
        "<p>把学期当作一个完整周期。假设每月能拿出 15 元，一个四个月学期可支配 60 元。此时年包就算折合低于 15 元，首次扣款超过 60 元也无法执行。先设付款上限，再估算考试周和假期两个用量极端，最后检查设备要求。</p>",
      ),
    related: basicLinks,
  },
  ...budgets.map(([url, label], i): Page => ({
    url,
    name: "月均 " + label + "的套餐",
    category: "预算",
    desc: budgetText[i],
    body:
      panel(
        "周期报价",
        planTable(
          periodic.filter(
            (p) => monthly(p)! > ranges[i] && monthly(p)! <= ranges[i + 1],
          ),
        ),
      ) + panel("其他预算区间", links(budgets.filter(([u]) => u !== url))),
    related: basicLinks,
  })),
  ...(["年付", "月付", "一次性"] as const).map((kind, i): Page => ({
    url: ["/annual/", "/monthly/", "/pay-as-you-go/"][i],
    name: [
      "年付机场与预付门槛",
      "月付机场与短期支出",
      "不限时套餐与一次性流量包",
    ][i],
    category: "专题",
    desc: [
      "先看全年扣款，再看月均成本。十二个月的名义总量可能分期发放。",
      "按月付费可缩短预付周期，购买时仍需确认是否自动续费及如何关闭。",
      "一次付款仅代表收费方式。当前只有可信云轻量包注明永久有效，其他样本的期限待核实。",
    ][i],
    body:
      panel(
        kind + "档案",
        planTable(
          plans
            .filter((p) => p.billingType === kind)
            .sort((a, b) => a.priceCny - b.priceCny),
        ),
      ) +
      panel(
        "购买前的判断",
        `<p>${["拿年费除以可能真正用到的月份。若无法确认多久后仍有需求，先比较前三个月的实际支出。注意刷新周期和服务到期时间可能不重合。", "把第一次扣款、预计最后一次续费和取消提醒记入日历。跨月项目应按订阅起止时间算账，不能直接按自然月数量推算。", "如果每月使用量差别很大，先画出旺季和淡季的消耗顺序。问清是否有激活期限、最低活跃要求以及补包后旧额度能否保留。"][i]}</p>`,
      ),
    faq: [questions[i === 2 ? 7 : 6]],
    related: [
      ...basicLinks,
      ["/research/" + (i === 2 ? "packs" : "annual-cost") + "/", "支出模型"],
    ],
  })),
  {
    url: "/coupons/",
    name: "机场优惠码资料",
    category: "专题",
    desc: `收录 ${couponBrands.length} 家品牌的优惠信息。点击代码即可复制，折扣和适用范围来自品牌清单 V2.2，有效期及当前可用性未核实。`,
    body:
      `<div class="grid coupon-directory">${couponBrands
        .map(
          (b) =>
            `<article class="glass brand"><div class="brand-info">${a(b.url, mark(b, 44) + "<h2>" + b.name + "</h2><span>查看套餐" + ico("ChevronRight", 15) + "</span>")}</div>${couponBlock(b)}</article>`,
        )
        .join("")}</div>` +
      panel(
        "如何核对优惠？",
        "<p>在付款前核对套餐名称和周期，输入代码后再比较原价、抵扣额和最终实付。确认是否仅限首单、能否叠加年付优惠，以及下次续费的金额。本站价格比较按未抵扣的报价计算。</p>" +
          links([
            ["/tools/coupon-calculator/", "试算优惠后价格"],
            ["/brands/", "前往品牌库"],
          ]),
      ),
  },
];
