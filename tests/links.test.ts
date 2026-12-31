import { expect, it } from "vitest";
import { readLinks } from "../src/lib/promotion";
import { brands } from "../src/data/db";
import { offersFor } from "../src/data/coupons";
it("缺失、错误或重复的推广地址不能进入正式构建", () => {
  const fake = Object.fromEntries(brands.map(b => [b.slug, "https://example.org/#/?code=sample"]));
  for (const raw of ["", "null", "{}", JSON.stringify(fake)]) {
    expect(() => readLinks(raw)).toThrow(/YIYUAN_LINKS/);
  }
});
it("只收录清单有记录的代码", () => {
  expect(brands.filter(b => offersFor(b).length)).toHaveLength(21);
  expect(brands.flatMap(offersFor)).toHaveLength(22);
});
