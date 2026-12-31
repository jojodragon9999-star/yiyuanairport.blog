import raw from "../data/tiers.json";
import { panel, table, a } from "../lib/ui";
import { fmt } from "../lib/math";
import type { Brand } from "../data/db";
interface Observation {
  id: string;
  name: string;
  cycle: string;
  price: number;
  gb: number;
  line: number;
}
const source: Record<
  string,
  {
    entries: Observation[];
    claims: Record<string, (string | number)[]>;
    line: number;
  }
> = raw;
export function archive(b: Brand) {
  const { entries, claims, line } = source[b.slug];
  const pairs = entries
    .filter((e) => e.cycle === "年付")
    .flatMap((y) =>
      entries
        .filter((m) => m.cycle === "月付" && m.gb >= y.gb)
        .map((m) => ({ y, m })),
    )
    .sort(
      (a, b) => a.m.gb - a.y.gb - (b.m.gb - b.y.gb) || a.m.price - b.m.price,
    );
  const months: Record<string, number> = { 月付: 1, 季付: 3, 年付: 12 };
  const periodic = entries
    .filter((e) => e.cycle === "月付")
    .sort((a, b) => a.gb - b.gb);
  const totals = entries.filter((e) => e.cycle === "一次性");
  const lines = Object.entries(claims).filter(
    ([, v]) => !String(v[0]).startsWith("截图未明确"),
  );
  const tip = String(claims["客户端"]?.[0] || "").includes("不提供订阅")
    ? "资料注明不提供订阅链接。需要第三方软件时，先确认是否允许导入，再决定是否付款。"
    : claims["设备限制"]?.[0] && String(claims["设备限制"][0]).includes("不限")
      ? "资料中的设备数量与同时在线、共享范围可能采用不同口径。请按目标设备数核对并发及使用条款。"
      : "缺少明确的设备或版本承诺时，先核对系统兼容性和同时在线限制。";
  let insight = "";
  if (pairs.length) {
    const { y, m } = pairs[0],
      n = Math.floor(y.price / m.price) + 1;
    insight = `每月用量不超过 ${y.gb} GB 时，可把${y.name}与${m.name}放在一起算。若两档均可续用、不可退款且价格不变，${n <= 12 ? `买 ${n} 期月付共 ${fmt(n * m.price)} 元，首次超过年付的 ${y.price} 元` : `买满十二期月付共 ${fmt(m.price * 12)} 元，仍未超过年费`}。${m.gb > y.gb ? `月付每期多出 ${fmt(m.gb - y.gb)} GB，超出年包额度后须另算补量。` : "两档月额度相同，优先核对退出和重置规则。"}`;
  } else if (periodic.length > 1) {
    const [lo, hi] = periodic;
    insight = `月付从${lo.name}换到${hi.name}，每月实付相差 ${fmt(hi.price - lo.price)} 元，可用额度相差 ${fmt(hi.gb - lo.gb)} GB。先核对忙月是否超过 ${lo.gb} GB，再考虑升档。`;
  } else if (totals.length)
    insight = `以${totals[0].name}为例，若每月计费 10 GB，${totals[0].gb} GB 理论上能用 ${fmt(totals[0].gb / 10)} 个月。须先核实到期条件。`;
  else
    insight =
      "大佬云仅提供约 19.99 元月付、每月 150 GB 的起步档说明。其余阶梯价格没有完整表格，无法计算升档差额。";
  return panel(
    b.name + "的档位选择",
    `<p>${insight}</p><p>${tip}</p><small>用户提供的品牌清单 V2.2 · 第 ${line} 行起。以下是资料摘录与演算，未验证在售。已按品牌、价格、周期和额度合并至套餐库，研究样本另行保留。</small>` +
      (entries.length
        ? `<form class="fields tier-lookup" hidden><label>单次上限（元）<input name="max" type="number" min="0" max="1000000" step="any" placeholder="不限"></label><label>最低额度（GB）<input name="min" type="number" min="0" max="1000000" step="any" placeholder="不限"></label><label>额度口径<select name="period"><option value="">分列全部</option><option value="month">每月发放</option><option value="total">一次性总量</option></select></label><button class="btn" type="reset">重置条件</button></form><small id="tier-summary" role="status"></small>` +
          table(
            [
              "档名",
              "周期",
              "实付（元）",
              "额度",
              "月均（元）",
              "名义元/GB",
              "资料行",
            ],
            entries.map((e) => [
              e.name,
              e.cycle,
              e.price,
              e.gb + (months[e.cycle] ? " GB/月" : " GB 总量"),
              months[e.cycle] ? fmt(e.price / months[e.cycle]) : "依用量",
              (e.price / e.gb / (months[e.cycle] || 1)).toFixed(4),
              e.line,
            ]),
            "价格明确的补充档位 · 1 TB 按 1000 GB 换算",
          )
        : "") +
      (lines.length
        ? table(
            ["字段", "资料中的说法", "资料行"],
            lines.map(([k, v]) => [k, String(v[0]), v[1]]),
            "品牌说明 · 非本站实测",
          )
        : "") +
      `<p>${a(pairs.length ? "/tools/annual-vs-monthly/" : "/tools/traffic-calculator/", pairs.length ? "用这两档复算付款差额" : "按任务换算计费量")}</p>`,
    "archive",
  );
}
