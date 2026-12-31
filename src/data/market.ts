import tiers from "./tiers.json";
import { brands, plans as fixed, type Brand, type Plan } from "./db";
const months = { 月付: 1, 季付: 3, 年付: 12, 一次性: null } as const;
type Listing = Plan & { line: number | null; fixed: boolean };
const quotes = new Map<string, Listing>();
const key = (p: Plan) =>
  [
    p.brandId,
    p.billingType,
    p.priceCny,
    p.monthlyTrafficGB ?? p.totalTrafficGB,
  ].join("|");
for (const p of fixed) quotes.set(key(p), { ...p, line: null, fixed: true });
for (const b of brands) {
  const base = fixed.find((p) => p.brandId === b.slug)!;
  for (const e of tiers[b.slug as keyof typeof tiers].entries) {
    if (
      !Object.hasOwn(months, e.cycle) ||
      !(e.price > 0 && e.gb > 0) ||
      /[<>"&]/.test(e.name)
    )
      throw Error(e.id);
    const billingType = e.cycle as keyof typeof months;
    const billingMonths = months[billingType];
    const p: Plan = {
      ...base,
      id: e.id,
      name: e.name,
      billingType,
      billingMonths,
      monthlyTrafficGB: billingMonths ? e.gb : null,
      totalTrafficGB: e.gb * (billingMonths || 1),
      priceCny: e.price,
      sample: false,
      approx: false,
      sourceId: "V22:" + b.slug,
      resetPolicy: "待核实",
      couponEligibility: "待核实",
      trafficMultiplier: null,
    };
    const k = key(p),
      old = quotes.get(k);
    if (old?.line) throw Error("重复报价 " + e.id);
    quotes.set(k, { ...(old ?? p), name: e.name, line: e.line, fixed: !!old });
  }
}
export const listings = [...quotes.values()];
export const offers = (b: Brand) => listings.filter((p) => p.brandId === b.id);
