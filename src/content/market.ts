import { listings, offers } from "../data/market";
import { type Brand } from "../data/db";
import { fmt, amount, traffic, monthly, perGB } from "../lib/math";
import { a, table, panel, cycleOptions } from "../lib/ui";
const sorted = [...listings].sort(
  (x, y) => x.priceCny - y.priceCny || x.id.localeCompare(y.id),
);
export const directory = panel(
  "查找套餐",
  `
<form class="fields" id="market">
<label>品牌或套餐<input name="q" type="search" placeholder="输入名称"></label>
<label>付款周期<select name="cycle">${cycleOptions}</select></label>
<label>实付上限（元）<input type="number" name="cap" min="0" step="any" placeholder="不限"></label>
<label>至少流量（GB）<input type="number" name="gb" min="0" step="any" placeholder="每月或整包"></label>
<label>排序<select name="sort"><option value="price">实付从低到高</option><option value="average">月均从低到高</option><option value="unit">每 GB 从低到高</option><option value="traffic">额度从高到低</option></select></label>
</form>
<div class="actions"><button type="reset" form="market" class="btn">重置</button>${a("/compare/", "打开对比台", "btn primary")}<b id="market-count" role="status"></b></div>
<p>周期档按每月额度筛选，一次性包按整包筛选。月均排序排除整包，按额度比较时建议先选周期。价格来自品牌清单，未验证在售，未计优惠。相同数值按档案编号排列。</p>
<div id="market-list">${table(
    ["品牌", "套餐", "实付", "额度", "月均", "元/GB", "操作"],
    sorted.map((p) => [
      a(p.url, p.brand),
      p.name,
      amount(p),
      traffic(p),
      p.billingMonths ? "¥" + fmt(monthly(p)!) + "/月" : "无固定月费",
      perGB(p).toFixed(4),
      `<button class="add" data-pick="${p.id}" aria-label="对比 ${p.brand} ${p.name}">加入对比</button>`,
    ]),
    "全部报价 · 同一品牌可选一档，最多四家",
  )}</div>`,
);
export function scenarios(b: Brand) {
  const set = offers(b);
  const rows = [30, 60, 100, 150, 300].map((g) => {
    const choices = [1, 3, 12].map((n) => {
      const valid = set
        .filter((p) => p.billingMonths && p.monthlyTrafficGB! >= g)
        .map((p) => ({ p, cost: p.priceCny * Math.ceil(n / p.billingMonths!) }))
        .sort((x, y) => x.cost - y.cost || x.p.priceCny - y.p.priceCny);
      const hit = valid[0];
      return hit
        ? `${hit.p.approx ? "约" : ""}¥${fmt(hit.cost)} · ${hit.p.name}`
        : "无匹配周期档";
    });
    return [g + " GB", ...choices];
  });
  const first = set
    .filter((p) => p.billingMonths)
    .sort((a, b) => a.priceCny - b.priceCny)[0];
  const text = first
    ? `以${first.name}为例，${amount(first)}，每月 ${first.monthlyTrafficGB} GB。若平时只用 ${fmt(first.monthlyTrafficGB! * 0.6)} GB，忙月用量翻倍，在不结转的前提下，当月还差 ${fmt(first.monthlyTrafficGB! * 0.2)} GB。选档前可先${a("/tools/peak-gap/", "按自己的用量检查缺口")}。`
    : "只有整包资料，无法核算按月刷新的费用。";
  return panel(
    b.name + "用一个月、一季或一年，分别要付多少？",
    `<p>${text}</p>` +
      table(
        ["每月需要", "用 1 个月", "用 3 个月", "用 12 个月"],
        rows,
        b.name + " · 按同一档连续购买的最低累计付款",
      ) +
      `<small>按每月相同需求、整期购买、同价续费且无退款演算。总支出为单次价格乘以向上取整的购买期数。试用或限购档能否续买需核实，未计一次性包、叠加与补量。</small>`,
  );
}
