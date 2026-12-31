import { it, expect } from "vitest";
import { annual, basic, pack, plans, brands } from "../src/data/db";
import {
  monthly,
  perGB,
  num,
  mean,
  unitCost,
  volume,
  discount,
  periods,
  usage,
  match,
  project,
} from "../src/lib/math";
it("完整档案", () => {
  expect(brands).toHaveLength(34);
  expect(plans).toHaveLength(39);
  expect(plans.filter((p) => p.sample)).toHaveLength(34);
});
it("公开版默认不包含推广地址", () => {
  expect(brands.every(b => !b.affiliateUrl)).toBe(true);
});
it("年包", () => {
  expect(monthly(annual)).toBe(8);
  expect(annual.monthlyTrafficGB).toBe(60);
  expect(mean(96, 12)).toBe(8);
});
it("基础版", () => {
  expect(monthly(basic)).toBe(25);
  expect(basic.monthlyTrafficGB).toBe(150);
});
it("一次性不参与无用量月均排序", () => {
  expect(pack.totalTrafficGB).toBe(50);
  expect(pack.priceCny).toBe(50);
  expect(monthly(pack)).toBeNull();
});
it("单价", () => {
  expect(perGB(annual)).toBeCloseTo(0.1333, 4);
  expect(unitCost(25, 150, 1)).toBeCloseTo(0.1667, 4);
});
it("预算独立约束", () => {
  expect(match(annual, 8, 95, 60, "", false).reasons).toEqual(["实付超限"]);
  expect(match(annual, 8, 96, 60, "月付", false).reasons).toEqual(["周期不符"]);
  expect(match(annual, 8, 96, 60, "年付", true).reasons).toEqual([]);
});
it("未知设备不推荐", () =>
  expect(match(plans.find(p=>p.brandId==="breezenet")!, 50, 100, 20, "", true).reasons).toContain(
    "设备支持未知",
  ));
it("流量不足", () =>
  expect(match(annual, 10, 150, 61, "", false).delta).toBe(-1));
it.each(["", -1, NaN, Infinity, null, "   "])("无效输入 %s", (v) =>
  expect(() => num(v)).toThrow(),
);
it("除零", () => {
  expect(usage(100, 20, 0).unit).toBeNull();
  expect(() => project(20, 20, 0)).toThrow();
  expect(() => mean(1, 0)).toThrow();
});
it("溢出及闲置", () => {
  expect(usage(20, 10, 15).gap).toBe(5);
  expect(usage(20, 10, 3).idle).toBe(0.7);
});
it("流量包", () => expect(project(50, 50, 5)).toEqual({ months: 10, cost: 5 }));
it("视频和文件", () => {
  expect(volume(1, 30, 4, 6, 2)).toBe(120);
  expect(() => volume(25, 2, 4, 0, 1)).toThrow();
});
it("累计支出", () => expect(periods(96, 25)[1]).toEqual([3, 96, 75, 21]));
it("优惠规则", () => {
  expect(discount(96, 10, true)).toBe(86.4);
  expect(discount(96, 10, false)).toBe(86);
  expect(() => discount(96, 100, false)).toThrow();
});
import { billedVolume } from "../src/lib/math";
it("已计费不能重复扣量", () => {
  expect(billedVolume(10, "raw", 2)).toBe(20);
  expect(billedVolume(20, "bill", 2)).toBe(20);
  expect(billedVolume(0, "raw", 1.5)).toBe(0);
  expect(billedVolume(0.25, "raw", 1.5)).toBe(0.375);
  for (const invalid of [-1, Infinity, NaN, 1e10])
    expect(() => billedVolume(invalid, "raw", 1)).toThrow();
  for (const invalid of [undefined, 0, NaN, -1, 1001])
    expect(() => billedVolume(1, "raw", invalid)).toThrow();
});
