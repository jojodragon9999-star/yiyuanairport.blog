import { mkdirSync } from "node:fs";
mkdirSync("reports/v6", { recursive: true });
import { chromium } from "playwright";
import assert from "node:assert/strict";
const host = process.env.BASE_URL || "http://127.0.0.1:3000";
assert.equal(new URL(host).hostname, "127.0.0.1");
const browser = await chromium.launch({
  executablePath: process.env.BROWSER || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 1000 },
  });
  p.setDefaultTimeout(12000);
  const open = async (route) => {
    const r = await p.goto(host + route);
    assert.equal(r.status(), 200);
    await p.evaluate(() => document.fonts.ready);
  };
  await open("/tools/budget-calculator/");
  const fill = async (g, cap) => {
    for (const [name, x] of Object.entries({ budget: cap, cap, demand: g }))
      await p.fill("[name=" + name + "]", String(x));
  };
  await p.selectOption("[name=sample]", "fixed");
  for (const [g, c, n, y] of [
    [60, 100, 24, 16],
    [61, 100, 9, 1],
    [60, 50, 7, 0],
    [100, 150, 8, 1],
  ]) {
    await fill(g, c);
    const vals = await p
      .locator(".result > .scroll tbody tr")
      .evaluateAll((rs) => rs.map((r) => r.cells[2].textContent));
    assert.equal(vals.length, n);
    assert.equal(vals.filter((x) => x.includes("/年")).length, y);
    console.log("fixed", g, c, n, y);
  }
  await p.selectOption("[name=sample]", "all");
  await fill(60, 100);
  for (const label of ["不限", "品牌注明多设备", "品牌明确注明可同时使用"]) {
    await p.selectOption("[name=devices]", { label });
    const paths = new Set(
      await p
        .locator(".result > .scroll tbody a")
        .evaluateAll((as) => as.map((a) => a.pathname)),
    );
    for (const slug of ["twilight", "u1s1", "lightning", "kexinyun"])
      assert(paths.has("/brands/" + slug + "/"));
    if (label !== "不限") {
      assert(!paths.has("/brands/universal/"));
      assert(!paths.has("/brands/breezenet/"));
      assert.match(
        await p.locator(".result details").first().innerText(),
        /待核对/,
      );
    }
    assert.equal(
      paths.has("/brands/firefly/"),
      label !== "品牌明确注明可同时使用",
    );
    console.log(label, paths.size);
  }
  await p
    .locator("form.calc")
    .evaluate((el) =>
      el.scrollIntoView({ block: "start", behavior: "instant" }),
    );
  await p.screenshot({ path: "reports/v6/budget.jpg", quality: 88 });
  await open("/plans/");
  await p.locator("[data-pick]").first().click();
  const read = () =>
    p.evaluate(
      () =>
        Object.keys(JSON.parse(localStorage.getItem("compare-plans") || "{}"))
          .length,
    );
  assert.equal(await read(), 1);
  await open("/compare/");
  await p.reload();
  assert.equal(await read(), 1);
  const choice = p.locator("select.plan").first();
  const oldPlan = await choice.inputValue();
  const nextPlan = await choice.locator("option").evaluateAll((opts, old) =>
    opts.map(o => o.value).find(v => v && v !== old), oldPlan);
  assert(nextPlan);
  await choice.selectOption(nextPlan);
  await p.reload();
  assert.equal(await choice.inputValue(), nextPlan);
  console.log("changed plan survived reload");
  await p.click("#clear");
  await p.reload();
  assert.equal(await read(), 0);
  assert.equal(
    await p.evaluate(() => JSON.parse(localStorage.getItem("compare")).length),
    0,
  );
  console.log("selection stored and cleared");
  for (const path of [
    "/images/",
    "/data/",
    "/.htaccess",
    "/missing-r6/",
    "/guides/not-here/",
  ]) {
    const r = await p.request.get(host + path);
    assert.equal(r.status(), 404);
    assert.match(await r.text(), /找不到/);
  }
  for (const path of [
    "/guides//",
    "/guides/index.html",
    "/guides",
    "/%67uides/",
  ]) {
    const r = await p.request.get(host + path + "?q=AI", { maxRedirects: 0 });
    assert.equal(r.status(), 301);
    assert.equal(r.headers().location, "/guides/?q=AI");
  }
  console.log("protected files, custom 404, single-hop routes OK");
} finally {
  await browser.close();
}
