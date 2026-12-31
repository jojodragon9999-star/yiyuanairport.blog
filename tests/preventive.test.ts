import { it, expect } from "vitest";
import { deriveStamp } from "../src/lib/modified";
import { robotsFile, excludeFromIndex } from "../src/lib/crawl";
import { listings } from "../src/data/market";
import { match } from "../src/lib/math";
import { deviceClaim } from "../src/data/devices";
import type { Page } from "../src/lib/ui";
it("按资料区分并发、设备数和部分套餐", () => {
  const ok = (id: string, mode: true | "concurrent") =>
    match(
      listings.find((x) => x.brandId === id)!,
      10000,
      10000,
      1,
      "",
      mode,
    ).reasons.length === 0;
  for (const id of ["twilight", "u1s1", "lightning", "kexinyun"])
    expect(ok(id, "concurrent")).toBe(true);
  expect(ok("firefly", true)).toBe(true);
  expect(ok("firefly", "concurrent")).toBe(false);
  expect(ok("universal", true)).toBe(false);
  expect(deviceClaim("universal").kind).toBe("limited");
  expect(deviceClaim("missing").kind).toBe("unknown");
});
it("固定研究库复现年付文章的四组输入", () => {
  for (const [g, cap, n, y] of [
    [60, 100, 24, 16],
    [61, 100, 9, 1],
    [60, 50, 7, 0],
    [100, 150, 8, 1],
  ]) {
    const rows = listings.filter(
      (p) =>
        p.fixed &&
        p.billingMonths &&
        !match(p, cap, cap, g, "", false).reasons.length,
    );
    expect([
      rows.length,
      rows.filter((x) => x.billingMonths === 12).length,
    ]).toEqual([n, y]);
  }
});
it("私有全禁，正式规则允许读取搜索页 noindex", () => {
  const host = "https://yiyuanairport.blog";
  expect(robotsFile(false, host)).toBe("User-agent: *\nDisallow: /\n");
  expect(robotsFile(true, host)).toBe(
    "User-agent: *\nAllow: /\nSitemap: " + host + "/sitemap.xml\n",
  );
  for (const path of ["/search/", "/search/?q=AI", "/404/"])
    expect(excludeFromIndex(true, path)).toBe(true);
  expect(excludeFromIndex(false, "/")).toBe(true);
  expect(excludeFromIndex(true, "/guides/")).toBe(false);
});
it("跨日空构建不改日期，单页编辑仅改变该页，首发独立", () => {
  const pages = ["/a/", "/b/"].map(
    (url) =>
      ({
        url,
        name: "测试",
        body: "正文",
        category: "测试",
        desc: "摘要",
      }) as Page,
  );
  const first = pages.map((p) => deriveStamp(p, undefined, "2026-10-01", null));
  expect(
    pages.map((p, i) => deriveStamp(p, first[i], "2026-10-02", null)),
  ).toEqual(first);
  const later = pages.map((p, i) =>
    deriveStamp(
      i ? p : { ...p, body: "修改" },
      first[i],
      "2026-10-03",
      "2026-10-02",
    ),
  );
  expect(later.map((p) => p.date)).toEqual(["2026-10-03", "2026-10-02"]);
  expect(later[0].publishedAt).toBe("2026-10-02");
  expect(
    deriveStamp(
      { ...pages[0], body: "再次修改" },
      later[0],
      "2026-10-04",
      "2026-10-02",
    ).publishedAt,
  ).toBe("2026-10-02");
  expect(() =>
    deriveStamp(pages[0], undefined, "2026-10-01", "2026-10-03"),
  ).toThrow();
});
