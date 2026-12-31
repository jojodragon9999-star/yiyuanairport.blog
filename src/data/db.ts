import {deviceClaim} from "../data/devices";
import { z } from "zod";
import { date } from "../site.config";
import rows from "./snapshot.json";
import { notes } from "./notes";
export const evidence = z.enum([
  "项目提供资料",
  "品牌公开说明",
  "已人工核实",
  "本站实际测试",
  "数学计算结果",
  "待核实",
  "资料冲突",
  "已过期",
  "历史记录",
]);
export const performanceRecord = z.object({
  time: z.iso.datetime(),
  network: z.string(),
  node: z.string(),
  sampleCount: z.number().int().positive(),
  method: z.string(),
  results: z.array(z.number()).nonempty(),
});
const source = "项目提供资料",
  pending = "待核实";
const shape = z.object({
  slug: z.string().regex(/^[a-z0-9]+$/),
  name: z
    .string()
    .min(1)
    .regex(/^[\p{Script=Han}A-Za-z0-9 ]+$/u),
  price: z.number().positive(),
  gb: z.number().positive(),
  cycle: z.enum(["年付", "月付", "一次性"]),
  approx: z.boolean(),
  affiliateUrl: z.url().regex(/^https:\/\/[\w.-]+\/#\/\?code=[a-zA-Z0-9]+$/).optional(),
});
const samples = z.array(shape).length(34).parse(rows);
for (const key of ["slug", "name"] as const)
  if (new Set(samples.map((x) => x[key])).size !== 34) throw Error(key);
export const coupon = {
  code: "kexin888",
  discount: null,
  validUntil: null,
  sourceId: "KX",
  verificationStatus: pending,
};
export const brands = samples.map(({ slug, name, affiliateUrl }, i) => ({
  id: slug,
  slug,
  name,
  aliases: i ? [slug] : ["TRUST CLOUD", "kexinyun", "可信云机场"],
  description: z.string().min(8).parse(notes[i]),
  icon: "/images/" + slug + ".svg",
  affiliateUrl: affiliateUrl ?? "",
  recommendationOrder: i + 1,
  officialClaims: i
    ? []
    : [
        "IEPL 专线",
        "全节点 1 倍倍率",
        "原生 IP",
        "单节点峰值最高 2.5Gbps",
        "60+ 节点",
        "2024 年开业",
      ],
  regions: i
    ? []
    : [
        ["香港", 20],
        ["台湾", 5],
        ["日本", 10],
        ["新加坡", 10],
        ["美国", 10],
        ["马来西亚", 2],
      ],
  protocols: i
    ? pending
    : "资料冲突，概览未明确，另有 VLESS 介绍，适用套餐待核实",
  deviceLimit: deviceClaim(slug).text + "（品牌资料，未实测）",
  paymentMethods: i ? pending : "支付宝、微信、USDT",
  clientSupport: i ? pending : "自有客户端，平台待核实",
  sourceIds: i ? ["LIST"] : ["KX", "LIST"],
  verificationStatus: evidence.parse(source),
  lastVerifiedAt: null,
  updatedAt: date,
  url: "/brands/" + slug + "/",
}));
const extra = [
  ["基础版 Basic", 25, 150],
  ["标准版 Standard", 50, 300],
  ["专业版 Pro", 100, 600],
  ["旗舰版 Ultimate", 200, 1500],
  ["轻量不限时包", 50, 50],
] as const;
export const plans = [
  ...samples.map((s, i) => ({
    ...s,
    label: i ? s.cycle + "样本" : "年费小礼包",
    sample: true,
  })),
  ...extra.map(([label, price, gb], i) =>
    shape
      .extend({ label: z.string(), sample: z.boolean() })
      .parse({
        ...samples[0],
        price,
        gb,
        label,
        sample: false,
        cycle: i === 4 ? "一次性" : "月付",
      }),
  ),
].map(({ slug, price, gb, cycle, approx, label, sample }, i) => {
  const months = cycle === "年付" ? 12 : cycle === "月付" ? 1 : null;
  const brand = brands.find((b) => b.id === slug)!;
  return {
    id: sample ? slug : "kx" + (i - 33),
    brandId: slug,
    brand: brand.name,
    url: brand.url,
    name: label,
    approx,
    sample,
    priceCny: price,
    billingType: cycle,
    billingMonths: months,
    monthlyTrafficGB: months ? gb : null,
    totalTrafficGB: gb * (months || 1),
    trafficUnit: "GB",
    resetPolicy:
      i === 0
        ? "每 30 天刷新流量"
        : !sample && !months
          ? "资料标注永久有效"
          : pending,
    durationDays: null,
    trafficMultiplier: slug === "kexinyun" ? 1 : null,
    couponEligibility: !months && !sample ? "不参与活动" : pending,
    serviceStatus: pending,
    sourceId: slug === "kexinyun" ? "KX" : "LIST",
    verificationStatus: evidence.parse(source),
    capturedAt: date,
    validFrom: null,
    validUntil: null,
  };
});
export type Plan = Omit<(typeof plans)[number], "billingType" | "billingMonths"> & {billingType:"年付"|"季付"|"月付"|"一次性";billingMonths:number|null};
export type Brand = (typeof brands)[number];
export const primary = brands[0],
  annual = plans[0],
  basic = plans.find((p) => p.id === "kx1")!,
  pack = plans.find((p) => p.id === "kx5")!;
export const catalog = (b: Brand) => plans.filter((p) => p.brandId === b.id);
export const brandOf = (p: Plan) => brands.find((b) => b.id === p.brandId)!;
