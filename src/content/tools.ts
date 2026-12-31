import { listings as plans } from "../data/market";
import { couponBrands } from "../data/coupons";
import { primary, annual, basic, pack } from "../data/db";
import { amount, perGB, monthly } from "../lib/math";
import {
  a,
  links,
  cycleOptions,
  options,
  panel,
  planTable,
  type Page,
  type Pair,
  brandGrid,
} from "../lib/ui";
const f = (
  key: string,
  title: string,
  value: number,
  min = 0,
  max = 1e8,
  step = "any",
) =>
  `<label>${title}<input type="number" name="${key}" value="${value}" min="${min}" max="${max}" step="${step}" required></label>`;
const price = f("price", "周期实付（元）", annual.priceCny),
  months = f("months", "计费月数", 12, 1, 1200, "1"),
  gb = f("gb", "每月额度（GB）", annual.monthlyTrafficGB!, 0.001);
const selector = `<label>指定套餐<select name="plan">${plans.map((p) => `<option value="${p.id}">${p.brand} · ${p.name} · ${amount(p)}</option>`).join("")}</select></label>`;
const tools = [
  [
    "budget-calculator",
    "预算计算器",
    "同时检查月均预算和单次支付能力。一次性包按用完所需时间折算，至少覆盖一个月用量。",
    f("budget", "月均预算（元）", 25) +
      f("cap", "最大一次支出（元）", 150) +
      f("demand", "每月流量（GB）", 100, 0.001) +
      `<label>付款周期<select name="cycle">${cycleOptions}</select></label><label>设备需求<select name="devices">${options(["不限", "品牌注明多设备", "品牌明确注明可同时使用"])}</select></label><label>数据范围<select name="sample"><option value="all">全部 ${plans.length} 档报价</option><option value="fixed">复算 39 档研究样本（仅周期档）</option></select></label>`,
    "周期价格除以月数，再比月均预算。实际扣款与单次上限单独核对。一次性报价不保证没有期限，多设备与同时在线分开筛选，限部分套餐或没有明确说明的档位列入待核对。声明不代表实测或允许共享。研究模式从 39 档中排除整包，复算交叉表时月均上限请设为不低于首付上限，其他条件保持不限。",
    "/research/budget-distribution/",
  ],
  [
    "monthly-cost",
    "真实月均成本",
    "把结算页的实付金额换算成月均支出，流量按月展示。",
    price + months + gb,
    "实付金额 ÷ 计费月数。提前放弃且无退款时，把月数改为实际使用月数。",
    "/research/annual-cost/",
  ],
  [
    "cost-per-gb",
    "每 GB 名义成本",
    "把不同付款周期的额度换成同一单位后再比较。",
    price + months + gb,
    "周期实付 ÷（每月额度 × 月数）。这是名义总量，不能据此推断可以结转。",
    "/research/cost/",
  ],
  [
    "actual-cost",
    "实际每 GB 支出",
    "用同一周期的付款和实耗量复盘，未使用时不计算单价。",
    price + f("used", "周期内实耗（GB）", 240),
    "实际支付金额 ÷ 实际用量。若有加购，应在实付栏加入加购支出。",
    "/research/traffic-utilization/",
  ],
  [
    "idle-rate",
    "套餐闲置率",
    "检查本期还剩多少流量，超出额度时单列缺口。",
    f("quota", "本周期额度（GB）", annual.monthlyTrafficGB!, 0.001) +
      f("used", "本周期实耗（GB）", 20),
    "闲置率 = 剩余额度 ÷ 可用额度。达到上限后，使用率按 100% 展示。",
    "/research/traffic-utilization/",
  ],
  [
    "unlimited-time",
    "不限时套餐估算",
    "估算一个流量包能用多久，按均匀用量计算月均开支。",
    f("price", "一次性价格（元）", pack.priceCny) +
      f("total", "总流量（GB）", pack.totalTrafficGB, 0.001) +
      f("demand", "月均用量（GB）", 5, 0.001),
    "总量 ÷ 月用量得到理论月数，再用实付除以月数。未考虑到期、停服、倍率与提前补包，不表示可以分期付款。",
    "/research/packs/",
  ],
  [
    "traffic-calculator",
    "流量需求计算器",
    "按相同设备的播放时长和传输文件估算一个使用周期。",
    f("hours", "每台每天视频时长（小时）", 1, 0, 24) +
      f("days", "使用天数", 30, 1, 366, "1") +
      f("rate", "平均视频码率（Mbps）", 4) +
      f("files", "每台全期文件传输（GB）", 6) +
      f("devices", "设备数量", 1, 1, 1000, "1") +
      '<label>流量口径<select name="basis"><option value="raw">按任务估算实际传输</option><option value="bill">直接录入已计费流量</option></select></label>' +
      f("factor", "流量倍率", 1, 0.001, 1000) +
      f("billed", "已计费流量（GB）", 10),
    "每台视频 GB = 小时 × 天数 × 3600 × Mbps ÷ 8000。加上每台文件量后乘设备数。1 GB = 10⁹ 字节，1 GiB = 2³⁰ 字节。实际传输乘倍率得到计费流量。若直接录入账单数值，不再乘倍率。默认值是演算假设，不含重传。",
    "/guides/traffic-calculation/",
  ],
  [
    "annual-vs-monthly",
    "年付与月付选择",
    "按相同使用时长比较累计扣款。年付提前停止不预设退款。",
    f("year", "年费（元）", annual.priceCny) +
      f("month", "月费（元）", basic.priceCny),
    "差额 = 年费 − 月费 × 使用月数。默认引用可信云年包及基础版，两者流量不同，需先确认都够用。",
    "/research/annual-cost/",
  ],
  [
    "coupon-calculator",
    "优惠码计算器",
    "根据结算页输入已确认的优惠，默认不减免。",
    selector +
      `<label>优惠方式<select name="method">${options(["百分比减免", "固定减免（元）"])}</select></label>` +
      f("value", "减免值（如减 10% 填 10）", 0) +
      f("limit", "最低消费（元）", 0) +
      '<label>截止日（选填）<input name="expiry" type="date"></label><label>其他条件<select name="condition"><option>尚未核实</option><option>已核实且满足</option><option>不满足</option></select></label>',
    "仅模拟符合条件的折扣。固定减免不能超过原价。截止日按本机日期含当天计算，未填则不判断期限。",
    "/coupons/",
  ],
  [
    "mixed-cycle",
    "月付与季付组合试算",
    "按连续使用月数，比较整季购买、逐月续费与混合购买的总支出。",
    f("duration", "连续使用（月）", 5, 1, 120, "1") +
      f("single", "月付（元）", 18, 0, 100000, "0.01") +
      f("quarter", "季付（元）", 45, 0, 100000, "0.01"),
    "枚举从零到足够覆盖全程的季付次数，缺少的月份用月付补齐。同价优先减少空置月。假定两档额度均够用、按整月衔接且可自由切换，未计首单优惠。",
    "/guides/mixed-cycle/",
  ],
  [
    "peak-gap",
    "逐月流量缺口计算",
    "检查三个月用量不均时，不结转的月包会在哪个月提前用尽。",
    f("quota", "每月额度（GB）", 100, 0, 100000, "0.01") +
      ["一", "二", "三"]
        .map((m, i) =>
          f(
            "use" + i,
            "第" + m + "个月计费用量（GB）",
            [55, 160, 65][i],
            0,
            100000,
            "0.01",
          ),
        )
        .join(""),
    "各月独立计算超额与结余，再分别求和。共享池缺口按三个月总用量减三倍额度，最低为零。输入已计费流量，无需再次乘倍率。共享池仅供模拟。",
    "/guides/peak-gap/",
  ],
];
export const toolLinks: Pair[] = [
  ...tools.map(([id, n]): Pair => ["/tools/" + id + "/", n]),
  ["/compare/", "品牌对比台"],
];
export const toolPages: Page[] = [
  {
    url: "/tools/",
    name: "实用工具",
    category: "工具",
    desc: "从预算筛选到实际用量复盘，所有计算均在本机完成。",
    body: panel("选择计算任务", links(toolLinks)),
  },
  ...tools.map(([id, name, desc, fields, help, ref], i): Page => ({
    url: toolLinks[i][0],
    name,
    category: "工具",
    desc,
    body:
      `<form class="glass paper calc" data-tool="${id}" novalidate><div class="fields">${fields}</div><div class="actions"><button type="button" class="btn primary copy">复制结果</button><button class="btn" type="reset">重置</button></div><div class="result" role="status"></div></form>` +
      panel("计算方法", "<p>" + help + "</p>") +
      panel(
        "代入套餐核对",
        planTable([annual, basic, pack]) +
          `<p>${a(primary.url, "可信云")}年包月均 ${monthly(annual)} 元，名义每 GB 约 ${perGB(annual).toFixed(4)} 元。若只用掉一半额度，平均每 GB 的实际开销就会翻倍。</p>`,
      ),
    related: [
      [ref, "延伸阅读"],
      ["/plans/", "查看全部套餐"],
      ["/tools/", "其他工具"],
    ],
  })),
];
export const library: Page = {
  url: "/brands/",
  name: "品牌库",
  category: "品牌",
  desc: "34 家品牌，按单次实付和流量筛选全部报价。点击优惠码复制，折扣及适用范围以结算页为准。",
  aliases: ["机场导航"],
  body: `<form class="glass paper" id="filters"><div class="fields"><label>品牌名称<input name="q" type="search" placeholder="名称或优惠码"></label>
    <button class="btn" type="button" id="more-filters" hidden aria-controls="advanced" aria-expanded="false">更多筛选</button>
    <div id="advanced"><label>实付上限（元）<input type="number" name="cap" min="0" step="any" placeholder="不限"></label><label>至少流量（GB）<input type="number" name="gb" min="0" step="any" placeholder="不限"></label><label>计费周期<select name="cycle">${cycleOptions}</select></label><label>排序<select name="sort">${options(["推荐顺序", "实付从低到高", "月均从低到高", "每 GB 从低到高"])}</select></label></div></div><div class="actions"><label class="coupon-toggle"><input name="hasCode" type="checkbox">有优惠码（${couponBrands.length} 家）</label><button type="reset" class="btn">清除条件</button><button type="button" id="layout" class="btn">切换列表</button>${a("/compare/", "前往对比", "btn primary")}<span id="count" role="status"></span></div></form><div class="grid" id="brands">${brandGrid}</div><div id="pager" class="actions"></div>`,
};
export const compare: Page = {
  url: "/compare/",
  name: "套餐对比",
  category: "工具",
  aliases: ["品牌对比台", "机场价格比较"],
  desc: "最多选择四个品牌，每家可单独切换套餐。一次性包仅列总量，设备和线路采用品牌资料口径。",
  body:
    `<section class="glass paper" id="compare"><h2>选择品牌</h2><small>下表订阅入口为推广链接，购买可能为本站带来佣金，价格及条件以实际页面为准。</small><div class="fields"></div><div class="actions"><button class="btn primary copy">复制结果</button><button id="reset" class="btn">恢复示例</button><button id="clear" class="btn">清空</button>${a("/brands/", "从品牌库选择 →")}</div><div class="result" role="status"></div></section>` +
    panel(
      "对比口径",
      `<p>先检查周期实付和每月流量，再比较单位成本。周期月均为价格除以月数，每 GB 成本按总名义额度计算。完整报价可在${a("/plans/", "套餐数据库")}查阅。本站部分链接为推广链接，通过链接购买可能为本站带来佣金，以实际订阅页面为准。</p>` +
        planTable(plans.slice(0, 3), "初始示例 · 不随上方选择变化"),
    ),
  related: [
    ["/research/cost/", "单位成本分布"],
    ["/tools/monthly-cost/", "月均成本计算"],
    ["/guides/annual-vs-monthly/", "周期选择"],
  ],
};
