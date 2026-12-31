import { deviceClaim } from "../data/devices";
import type { Plan } from "../data/db";
export function num(value: unknown, min = 0, max = 1e8) {
  if (
    (typeof value !== "number" && typeof value !== "string") ||
    String(value).trim() === "" ||
    !Number.isFinite(+value) ||
    +value < min ||
    +value > max
  )
    throw Error("请填写 " + min + " 至 " + max + " 之间的数字");
  return +value;
}
export const fmt = (n: number, d = 2) => Number(n.toFixed(d));
export const monthly = (p: Plan) =>
  p.billingMonths ? p.priceCny / p.billingMonths : null;
export const perGB = (p: Plan) => p.priceCny / p.totalTrafficGB;
export const amount = (p: Plan) =>
  (p.approx ? "约" : "") +
  "¥" +
  p.priceCny +
  (p.billingType === "一次性" ? " 一次性" : "/" + p.billingType[0]);
export const traffic = (p: Plan) =>
  (p.monthlyTrafficGB ?? p.totalTrafficGB) +
  "GB" +
  (p.billingMonths ? "/月" : " 总量");
export function usage(price: number, quota: number, used: number) {
  num(price);
  num(quota, 0.001);
  num(used);
  return {
    unit: used ? price / used : null,
    idle: Math.max(0, 1 - used / quota),
    gap: Math.max(0, used - quota),
  };
}
export function project(price: number, total: number, demand: number) {
  num(price);
  num(total, 0.001);
  num(demand, 0.001);
  return { months: total / demand, cost: (price * demand) / total };
}
export function match(
  p: Plan,
  budget: number,
  cap: number,
  demand: number,
  cycle: string,
  multi: boolean | "concurrent",
) {
  num(budget);
  num(cap);
  num(demand, 0.001);
  const cost = monthly(p) ?? project(p.priceCny, p.totalTrafficGB, demand).cost;
  const delta = (p.monthlyTrafficGB ?? p.totalTrafficGB) - demand;
  const device = deviceClaim(p.brandId);
  const reasons = [
    cycle && cycle !== p.billingType ? "周期不符" : "",
    p.priceCny > cap ? "实付超限" : "",
    cost > budget ? "月均超预算" : "",
    delta < 0 ? "流量不足" : "",
    multi &&
    (device.kind === "unknown" ||
      device.kind === "limited" ||
      (multi === "concurrent" && device.kind !== "concurrent"))
      ? device.label
      : "",
  ].filter(Boolean);
  return { p, cost, delta, reasons };
}
export function volume(
  h: number,
  days: number,
  mbps: number,
  files: number,
  devices: number,
) {
  num(h, 0, 24);
  num(days, 1, 366);
  num(mbps);
  num(files);
  num(devices, 1, 1000);
  if (!Number.isInteger(devices) || !Number.isInteger(days))
    throw Error("天数与设备数请填整数");
  return ((h * days * 3600 * mbps) / 8000 + files) * devices;
}
export const periods = (year: number, month: number) =>
  [1, 3, 6, 9, 12].map((n) => [n, num(year), num(month) * n, year - month * n]);
export function discount(price: number, value: number, percent: boolean) {
  num(price);
  num(value, 0, percent ? 100 : price);
  return (
    Math.round(
      (price - (percent ? (price * value) / 100 : value) + 1e-9) * 100,
    ) / 100
  );
}
export const unitCost = (price: number, gb: number, months: number) =>
  num(price) / (num(gb, 0.001) * num(months, 1));
export const mean = (price: number, months: number) =>
  num(price) / num(months, 1);

export function billedVolume(
  gb: number,
  basis: "raw" | "bill",
  factor?: number,
) {
  num(gb);
  if (basis === "bill") return gb;
  if (basis !== "raw" || factor === undefined)
    throw Error("请确认流量口径与倍率");
  return gb * num(factor, 0.001, 1000);
}
