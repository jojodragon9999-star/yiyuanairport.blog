import { table, a } from "../lib/ui";
import { listings } from "../data/market";
const eligible = listings.filter((p) => p.billingMonths && !p.approx);
const count = (rows: typeof eligible) =>
  new Set(rows.map((p) => p.brandId)).size;
const grid = [60, 100, 150, 300, 600].flatMap((g) =>
  [50, 100, 150].map((limit) => {
    const selected = eligible.filter(
      (p) => p.priceCny <= limit && p.monthlyTrafficGB! >= g,
    );
    return [
      g,
      limit,
      selected.length,
      count(selected),
      count(selected.filter((p) => p.priceCny / p.billingMonths! <= 25)),
    ];
  }),
);
if (
  eligible.length !== 169 ||
  count(eligible) !== 33 ||
  grid[6].join() !== "150,50,45,31,15" ||
  grid[7].join() !== "150,100,72,32,15" ||
  grid.slice(9, 12).some((r) => r[4])
)
  throw Error("报价已变动，请复核实付上限专题");
export const exhibits: Record<string, [number, string]> = {
  "payment-ceiling": [
    1,
    table(
      ["月需 GB", "实付上限（元）", "可选档数", "品牌数", "月均≤25元的品牌数"],
      grid,
      "单次上限与月度需求 · 15 组筛选结果",
    ) +
      "<p>数据来自" +
      a("/plans/", "套餐库的清单快照") +
      "。每组独立筛选，同一品牌可出现在多组，不能把各行相加。未核验当前在售情况。</p>",
  ],
  "evening-diagnosis": [
    4,
    table(
      ["晚间记录", "观察结果", "计入尝试", "按时完成"],
      [
        ["周一、周二", "8 秒、9 秒", 2, 2],
        ["周三", "缺测", 0, 0],
        ["周四、周五", "各等满 30 秒后停止", 2, 0],
        ["周六、周日", "11 秒、12 秒", 2, 2],
        ["合计", "按时完成率 66.7%", 6, 4],
      ],
      "七晚观察示例 · 假设记录，非实测",
    ),
  ],
  "meter-audit": [
    0,
    table(
      ["来源", "传输量 GB", "倍率", "计费量 GB"],
      [
        ["电脑普通下载", 12, 1, 12],
        ["电脑双倍下载", 8, 2, 16],
        ["平板上传", 2, 1, 2],
        ["合计", 22, "分段计费", 30],
      ],
      "阿禾的账单 · 假设两个方向都计费",
    ),
  ],
};
