const registration: Record<string, string> = JSON.parse(document.documentElement.dataset.registration || "{}");
import { deviceClaim } from "../data/devices";
import { listings as plans, offers as catalog } from "../data/market";
import { brands, brandOf, type Plan } from "../data/db";
import {
  num,
  amount,
  monthly,
  perGB,
  project,
  usage,
  volume,
  billedVolume,
  periods,
  discount,
  match,
  fmt,
  mean,
  unitCost,
  traffic,
} from "./math";
const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
const all = (s: string) =>
  Array.from(document.querySelectorAll<HTMLElement>(s));
let timer: number;
function toast(s: string) {
  $("#toast").textContent = s;
  clearTimeout(timer);
  timer = window.setTimeout(() => ($("#toast").textContent = ""), 2600);
}
async function copy(s: string) {
  try {
    await navigator.clipboard.writeText(s);
    toast("已复制到剪贴板");
  } catch {
    window.prompt("当前环境不支持直接复制，请手动复制", s);
  }
}
all("[data-code]").forEach((el) => (el.onclick = () => copy(el.dataset.code!)));
const result = $(".result");
if ($(".copy")) $(".copy").onclick = () => copy(result.innerText);
const table = (heads: string[], rows: (number | string)[][]) =>
  `<div class="scroll" tabindex="0" role="region" aria-label="计算结果"><table><thead><tr>${heads.map((n) => '<th scope="col">' + n + "</th>").join("")}</tr></thead><tbody>${rows.map((r) => "<tr>" + r.map((v, i) => (i ? "<td>" + v + "</td>" : '<th scope="row">' + v + "</th>")).join("") + "</tr>").join("")}</tbody></table></div>`;
const form = $<HTMLFormElement>(".calc");
if (form) {
  const params = new URLSearchParams(location.search);
  for (const key of ["budget", "demand", "cycle"])
    if (params.has(key) && form.elements.namedItem(key))
      (form.elements.namedItem(key) as HTMLInputElement).value =
        params.get(key)!;
  function calc() {
    const data = Object.fromEntries(new FormData(form)) as Record<
      string,
      string
    >;
    const n = (k: string) => num(data[k]);
    const { price, gb, months } = data;
    switch (form.dataset.tool) {
      case "budget-calculator": {
        const fixed = data.sample === "fixed";
        const pool = fixed
          ? plans.filter((p) => p.fixed && p.billingMonths)
          : plans;
        const matches = pool.map((p) =>
          match(
            p,
            n("budget"),
            n("cap"),
            n("demand"),
            data.cycle,
            data.devices === "品牌明确注明可同时使用"
              ? "concurrent"
              : data.devices !== "不限",
          ),
        );
        const good = matches
          .filter((m) => !m.reasons.length)
          .sort((a, b) => a.cost - b.cost || a.p.id.localeCompare(b.p.id));
        const pending = matches.filter(
          (m) =>
            m.reasons.length === 1 &&
            m.reasons[0] === deviceClaim(m.p.brandId).label,
        );
        const bad = matches.filter(
          (m) => m.reasons.length && !pending.includes(m),
        );
        const note = fixed ? "固定研究库 · 已排除整包" : "全部报价";
        const pendingHTML = pending.length
          ? `<details><summary>设备条件待核对（${pending.length}）</summary>${table(
              ["品牌", "套餐", "待核原因"],
              pending.map(({ p, reasons }) => [
                p.brand,
                p.name,
                reasons.join("、"),
              ]),
            )}</details>`
          : "";
        return (
          `<h2>${good.length ? "匹配 " + good.length + " 款套餐" : "暂无匹配，请调整预算或用量"}</h2><p>${note} · 按月均成本升序 · 项目提供资料，约价仅供估算。星号表示按用量估算。</p>` +
          (good.length
            ? table(
                [
                  "品牌",
                  "套餐",
                  "实付",
                  "月均",
                  "额度",
                  "首月余量",
                  "设备声明（未实测）",
                ],
                good.map(({ p, cost, delta }) => [
                  `<a href="${p.url}">${p.brand} →</a>`,
                  p.name,
                  amount(p),
                  "¥" + fmt(cost) + (p.billingMonths ? "" : "*"),
                  traffic(p),
                  fmt(delta) + "GB",
                  deviceClaim(p.brandId).label,
                ]),
              )
            : "") +
          pendingHTML +
          (bad.length
            ? `<details><summary>查看未匹配原因（${bad.length}）</summary>${table(
                ["品牌", "套餐", "原因"],
                bad.map((m) => [m.p.brand, m.p.name, m.reasons.join("、")]),
              )}</details>`
            : "")
        );
      }
      case "monthly-cost":
        return `月均 ¥${fmt(mean(+price, +months))} · 本次支付 ¥${+price} · 每月 ${+gb}GB`;
      case "cost-per-gb":
        return `名义成本 ¥${unitCost(+price, +gb, +months).toFixed(4)}/GB · 周期总额度 ${fmt(+gb * +months)}GB`;
      case "actual-cost": {
        const u = usage(+price, 1, n("used")).unit;
        return u === null
          ? "用量为零，无法计算实际成本"
          : "实际成本 ¥" + u.toFixed(4) + "/GB";
      }
      case "idle-rate": {
        const { idle, gap } = usage(0, n("quota"), n("used"));
        return `闲置率 ${fmt(idle * 100)}% · 使用率 ${fmt((1 - idle) * 100)}% · 缺口 ${fmt(gap)}GB`;
      }
      case "unlimited-time": {
        const r = project(+price, n("total"), n("demand"));
        return `预计使用 ${fmt(r.months, 4)} 个月 · 预计月均 ¥${fmt(r.cost, 4)} · 假定每月使用 ${n("demand")}GB`;
      }
      case "traffic-calculator": {
        if (data.basis === "bill")
          return (
            "已计费 " +
            fmt(billedVolume(n("billed"), "bill")) +
            " GB · 不再乘倍率"
          );
        const v = volume(
          n("hours"),
          n("days"),
          n("rate"),
          n("files"),
          n("devices"),
        );
        return `预计 ${fmt(v)} GB · 约 ${fmt((v * 1e9) / 2 ** 30)} GiB · 计费 ${fmt(billedVolume(v, "raw", n("factor")))} GB`;
      }
      case "mixed-cycle": {
        const months = n("duration");
        const combos = Array.from(
          { length: Math.ceil(months / 3) + 1 },
          (_, q) => {
            const m = Math.max(0, months - 3 * q);
            return [
              q,
              m,
              3 * q + m - months,
              q * Math.round(n("quarter") * 100) +
                m * Math.round(n("single") * 100),
            ];
          },
        ).sort((a, b) => a[3] - b[3] || a[2] - b[2]);
        const [q, m, , cost] = combos[0];
        return (
          `最低 ¥${cost / 100} · 季付 ${q} 次，月付 ${m} 次` +
          table(
            ["季付次数", "月付次数", "多买月数", "总额（元）"],
            combos.map(([q, m, idle, c]) => [q, m, idle, c / 100]),
          )
        );
      }
      case "peak-gap": {
        const quota = Math.round(n("quota") * 100);
        const usage = [0, 1, 2].map((i) => Math.round(n("use" + i) * 100));
        const gap = usage.reduce((s, x) => s + Math.max(0, x - quota), 0);
        const total = usage.reduce((s, x) => s + x, 0);
        return (
          `逐月缺口合计 ${gap / 100} GB · 共享池缺口 ${Math.max(0, total - 3 * quota) / 100} GB` +
          table(
            ["月份", "用量（GB）", "缺口（GB）", "结余（GB）"],
            usage.map((x, i) => [
              i + 1,
              x / 100,
              Math.max(0, x - quota) / 100,
              Math.max(0, quota - x) / 100,
            ]),
          )
        );
      }
      case "annual-vs-monthly":
        return table(
          ["月数", "年付实付（元）", "月付累计（元）", "差额（元）"],
          periods(n("year"), n("month")).map((r) => r.map((v) => fmt(v))),
        );
      case "coupon-calculator": {
        const p = plans.find((p) => p.id === data.plan)!;
        const today = new Date(),
          local = new Date(+today - today.getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 10);
        const reason =
          p.couponEligibility === "不参与活动"
            ? "资料标注不参与活动"
            : data.expiry && data.expiry < local
              ? "已过期"
              : n("limit") > p.priceCny
                ? "未达门槛"
                : data.condition !== "已核实且满足"
                  ? data.condition
                  : "";
        const cost = reason
          ? p.priceCny
          : discount(p.priceCny, n("value"), data.method === "百分比减免");
        return (
          p.brand +
          " · " +
          p.name +
          " · " +
          (reason
            ? reason + "，不套用优惠"
            : "模拟减免 ¥" + fmt(p.priceCny - cost)) +
          " · 预计支付 ¥" +
          cost
        );
      }
    }
    return "";
  }
  function render() {
    if (form.dataset.tool === "budget-calculator") {
      const cycle = form.querySelector<HTMLSelectElement>("[name=cycle]")!;
      const fixed =
        form.querySelector<HTMLSelectElement>("[name=sample]")!.value ===
        "fixed";
      for (const o of cycle.options)
        o.disabled = fixed && ["季付", "一次性"].includes(o.value);
      if (cycle.selectedOptions[0]?.disabled) cycle.value = "";
    }
    if (form.dataset.tool === "traffic-calculator") {
      const isBill =
        form.querySelector<HTMLSelectElement>("[name=basis]")!.value === "bill";
      for (const field of form.querySelectorAll<HTMLInputElement>("input")) {
        field.disabled = (field.name === "billed") !== isBill;
        field.parentElement!.hidden = field.disabled;
      }
    }
    const invalid = form.querySelector<HTMLInputElement>(":invalid");
    try {
      if (invalid)
        throw Error(
          (invalid.parentElement?.textContent ?? "") +
            " 请填写有效数字并检查范围",
        );
      result.innerHTML = calc();
      result.classList.remove("error");
    } catch (e) {
      result.textContent = (e as Error).message;
      result.classList.add("error");
    }
  }
  form.oninput = render;
  form.onsubmit = (e) => e.preventDefault();
  form.onreset = () => setTimeout(render);
  render();
}
function selected(): string[] | null {
  try {
    const ids = JSON.parse(localStorage.getItem("compare") || "null");
    if (Array.isArray(ids))
      return [
        ...new Set<string>(ids.filter((id) => brands.some((b) => b.id === id))),
      ].slice(0, 4);
  } catch {}
  return null;
}
let ids = selected() ?? [];
let picks: Record<string, string> = {};
try {
  const saved = JSON.parse(localStorage.getItem("compare-plans") || "{}");
  for (const id of ids)
    if (plans.some((p) => p.brandId === id && p.id === saved[id]))
      picks[id] = saved[id];
} catch {}
function save() {
  try {
    localStorage.setItem("compare", JSON.stringify(ids));
    localStorage.setItem(
      "compare-plans",
      JSON.stringify(Object.fromEntries(ids.map((id) => [id, picks[id]]))),
    );
  } catch {
    toast("无法保存，请在对比页直接选择");
  }
}
function updateAdds() {
  all("[data-add]").forEach((el) => {
    const id = el.dataset.add!;
    const other =
      ids.includes(id) &&
      el.dataset.plan &&
      el.dataset.plan !== (picks[id] ?? id);
    const has = ids.includes(id) && !other;
    el.classList.toggle("on", has);
    el.textContent = has
      ? "已加入 · 移除"
      : other
        ? "换此档对比"
        : "＋ 加入对比";
    el.setAttribute("aria-pressed", String(has));
  });
}
all("[data-add]").forEach(
  (el) =>
    (el.onclick = () => {
      const id = el.dataset.add!;
      if (
        ids.includes(id) &&
        el.dataset.plan &&
        el.dataset.plan !== (picks[id] ?? id)
      )
        picks[id] = el.dataset.plan;
      else if (ids.includes(id)) {
        ids = ids.filter((v) => v !== id);
        delete picks[id];
      } else if (ids.length === 4)
        return toast("最多同时对比四家，请先移除一家");
      else {
        ids.push(id);
        picks[id] = el.dataset.plan ?? id;
      }
      save();
      updateAdds();
      toast("已选择 " + ids.length + " 家品牌");
    }),
);
updateAdds();
function brandTerms(b: (typeof brands)[number], card: HTMLElement) {
  const codes = Array.from(
    card.querySelectorAll<HTMLElement>("[data-code]"),
    (el) => el.dataset.code,
  );
  return [b.name, ...b.aliases, ...codes].join(" ").toLowerCase();
}
const recQuery = $<HTMLInputElement>("#rec-query");
if (recQuery) {
  const rows = brands.map((b) => ({
    row: $("#rec-" + b.slug),
    terms: brandTerms(b, $("#rec-" + b.slug)),
  }));
  $(".rec-search").hidden = false;
  const filterRecommendations = () => {
    const q = recQuery.value.trim().toLowerCase();
    let count = 0;
    for (const { row, terms } of rows) {
      row.hidden = !terms.includes(q);
      if (!row.hidden) count++;
    }
    $("#rec-status").textContent = !q
      ? ""
      : count
        ? `找到 ${count} 家品牌`
        : "没有找到匹配的品牌，请换个名称试试。";
  };
  recQuery.addEventListener("input", filterRecommendations);
  filterRecommendations();
}
const filters = $<HTMLFormElement>("#filters");
if (filters) {
  const cards = all("[data-brand]"),
    grid = $("#brands");
  const terms = cards.map((card, i) => brandTerms(brands[i], card));
  const more = $("#more-filters");
  more.hidden = false;
  more.onclick = () => {
    const open = more.getAttribute("aria-expanded") !== "true";
    more.setAttribute("aria-expanded", String(open));
    more.textContent = open ? "收起筛选" : "更多筛选";
  };
  let index = 0;
  function render() {
    if (!filters.checkValidity()) {
      $("#count").textContent = "金额和流量不能为负，请更正";
      cards.forEach((el) => (el.hidden = true));
      $("#pager").replaceChildren();
      return;
    }
    const data = Object.fromEntries(new FormData(filters)) as Record<
      string,
      string
    >;
    const q = data.q.trim().toLowerCase();
    more.classList.toggle(
      "primary",
      !!(data.cap || data.gb || data.cycle || data.sort !== "推荐顺序"),
    );
    const rank = (p: Plan) =>
      data.sort.startsWith("实付")
        ? p.priceCny
        : data.sort.startsWith("月均")
          ? (monthly(p) ?? Infinity)
          : data.sort.startsWith("每")
            ? perGB(p)
            : 0;
    const list = brands
      .map((b, i) => {
        const set = catalog(b)
          .filter(
            (p) =>
              (!data.hasCode || cards[i].querySelector("[data-code]")) &&
              (!data.cycle || p.billingType === data.cycle) &&
              (!data.cap || p.priceCny <= +data.cap) &&
              (!data.gb ||
                (p.monthlyTrafficGB ?? p.totalTrafficGB) >= +data.gb) &&
              terms[i].includes(q),
          )
          .sort((a, b) => rank(a) - rank(b));
        return { el: cards[i], p: set[0] };
      })
      .filter((r) => r.p && Number.isFinite(rank(r.p)))
      .sort(
        (a, b) =>
          rank(a.p) - rank(b.p) ||
          (data.sort.startsWith("实付") ||
          data.sort.startsWith("每") ||
          data.sort.startsWith("月均")
            ? a.p.id.localeCompare(b.p.id)
            : 0),
      );
    cards.forEach((el) => (el.hidden = true));
    list.slice(index * 12, index * 12 + 12).forEach(({ el, p }) => {
      el.hidden = false;
      grid.append(el);
      el.querySelector(".chosen-plan")!.textContent = p.name;
      el.querySelector<HTMLElement>("[data-add]")!.dataset.plan = p.id;
      el.querySelector("p")!.textContent = amount(p) + " · " + traffic(p);
      el.querySelector(".unit-price")!.textContent =
        data.sort.startsWith("每") || !p.billingMonths
          ? "¥" + perGB(p).toFixed(4) + "/GB"
          : p.billingMonths > 1 || data.sort.startsWith("月均")
            ? "月均 ¥" + fmt(monthly(p)!)
            : "约 ¥" + fmt(perGB(p), 3) + "/GB";
    });
    updateAdds();
    $("#count").textContent =
      (list.length ? "共 " + list.length + " 家" : "没有符合条件的品牌") +
      (data.sort.startsWith("月均") ? "，不含一次性包" : "");
    $("#pager").innerHTML = Array.from(
      { length: Math.ceil(list.length / 12) },
      (_, i) =>
        `<button class="btn ${index === i ? "primary" : ""}" aria-label="第 ${i + 1} 页">${i + 1}</button>`,
    ).join("");
    all("#pager button").forEach(
      (el, i) =>
        (el.onclick = () => {
          index = i;
          render();
          filters.scrollIntoView();
        }),
    );
  }
  filters.oninput = () => {
    index = 0;
    render();
  };
  filters.onsubmit = (e) => e.preventDefault();
  filters.onreset = () => {
    index = 0;
    setTimeout(render);
  };
  $("#layout").onclick = () =>
    ($("#layout").textContent = grid.classList.toggle("list")
      ? "切换网格"
      : "切换列表");
  render();
}
const market = $<HTMLFormElement>("#market");
if (market) {
  const rows = all("#market-list [data-pick]").map((button) => {
    const p = plans.find((x) => x.id === button.dataset.pick)!;
    return { p, button, row: button.closest("tr")! };
  });
  function buttons() {
    for (const { p, button } of rows) {
      const chosen = ids.includes(p.brandId);
      const same = chosen && (picks[p.brandId] ?? p.brandId) === p.id;
      button.textContent = same ? "移除" : chosen ? "换此档" : "加入对比";
      button.classList.toggle("on", same);
      button.setAttribute(
        "aria-label",
        button.textContent + " · " + p.brand + " " + p.name,
      );
    }
  }
  for (const { p, button } of rows)
    button.onclick = () => {
      const id = p.brandId;
      if (ids.includes(id) && (picks[id] ?? id) === p.id) {
        ids = ids.filter((i) => i !== id);
        delete picks[id];
      } else {
        if (!ids.includes(id)) {
          if (ids.length >= 4) return toast("最多选择四家，请先移除一家");
          ids.push(id);
        }
        picks[id] = p.id;
      }
      save();
      buttons();
      toast("已选 " + ids.length + " 家，可打开对比台");
    };
  const tbody = rows[0].row.parentElement!;
  function filter() {
    const data = Object.fromEntries(new FormData(market)) as Record<
      string,
      string
    >;
    const q = data.q.trim().toLowerCase();
    const rank = (p: Plan) =>
      data.sort === "average"
        ? (monthly(p) ?? Infinity)
        : data.sort === "unit"
          ? perGB(p)
          : data.sort === "traffic"
            ? -(p.monthlyTrafficGB ?? p.totalTrafficGB)
            : p.priceCny;
    const valid = market.checkValidity();
    const shown = rows.filter(({ p, row }) => {
      row.hidden =
        !valid ||
        ![p.name, p.brand, ...brandOf(p).aliases]
          .join(" ")
          .toLowerCase()
          .includes(q) ||
        (!!data.cycle && p.billingType !== data.cycle) ||
        (!!data.cap && p.priceCny > +data.cap) ||
        (p.monthlyTrafficGB ?? p.totalTrafficGB) < +data.gb ||
        !Number.isFinite(rank(p));
      return !row.hidden;
    });
    shown.sort((a, b) => rank(a.p) - rank(b.p) || a.p.id.localeCompare(b.p.id));
    for (const item of shown) tbody.append(item.row);
    $("#market-count").textContent = valid
      ? `符合 ${shown.length} 档 · ${new Set(shown.map(({ p }) => p.brandId)).size} 家`
      : "请填写非负数";
  }
  market.oninput = filter;
  market.onsubmit = (e) => e.preventDefault();
  market.onreset = () => setTimeout(filter);
  buttons();
  filter();
}

if ($("#compare")) {
  const initial = brands.slice(0, 3).map((b) => b.id);
  ids = selected() ?? initial.slice();

  function render() {
    const set = ids.map(
      (id) =>
        plans.find((p) => p.brandId === id && p.id === picks[id]) ??
        plans.find((p) => p.brandId === id)!,
    );
    $("#compare .fields").innerHTML = [0, 1, 2, 3]
      .map(
        (i) =>
          `<div><label>品牌 ${i + 1}<select class="choose"><option value="">选择品牌</option>${brands.map((b) => `<option value="${b.id}" ${ids[i] === b.id ? "selected" : ids.includes(b.id) ? "disabled" : ""}>${b.name}</option>`).join("")}</select></label>${
            set[i]
              ? `<label>套餐<select class="plan" data-id="${ids[i]}">${catalog(
                  brandOf(set[i]),
                )
                  .map(
                    (p) =>
                      `<option value="${p.id}" ${p === set[i] ? "selected" : ""}>${p.name} · ${amount(p)} · ${traffic(p)}</option>`,
                  )
                  .join("")}</select></label>`
              : ""
          }</div>`,
      )
      .join("");
    all(".choose").forEach(
      (el, i) =>
        (el.onchange = () => {
          ids[i] = (el as HTMLSelectElement).value;
          ids = ids.filter(Boolean);
          save();
          render();
        }),
    );
    all(".plan").forEach(
      (el) =>
        (el.onchange = () => {
          picks[el.dataset.id!] = (el as HTMLSelectElement).value;
          save();
          render();
        }),
    );
    const row = (title: string, fn: (p: Plan) => string) => [
      title,
      ...set.map(fn),
    ];
    result.innerHTML = set.length
      ? table(
          [
            "比较项目",
            ...set.map((p) => `<a href="${p.url}">${p.brand} →</a>`),
          ],
          [
            row("实付", amount),
            row("折合月均", (p) =>
              p.billingMonths ? "¥" + fmt(monthly(p)!) : "取决于用量",
            ),
            row("流量", traffic),
            row("计费周期", (p) => p.billingType),
            row("名义元/GB", (p) => perGB(p).toFixed(4)),
            row("线路", (p) => brandOf(p).officialClaims[0] || "待核实"),
            row("客户端", (p) => brandOf(p).clientSupport),
            row("支付", (p) => brandOf(p).paymentMethods),
            row("设备", (p) => brandOf(p).deviceLimit),
            row("整期总量", (p) => p.totalTrafficGB + " GB"),
            row("用三个月的支出", (p) =>
              p.billingMonths
                ? (p.approx ? "约" : "") +
                  "¥" +
                  fmt(p.priceCny * Math.ceil(3 / p.billingMonths))
                : "取决于用量和有效期",
            ),
            row("资料来源", (p) => {
              const line = plans.find((t) => t.id === p.id)?.line;
              return line ? "清单第 " + line + " 行" : "项目约价";
            }),
            row("证据", (p) => p.verificationStatus),
            row("推广入口", (p) =>
              document.documentElement.dataset.promotions === "on" && registration[p.brandId]
                ? `<a href="${registration[p.brandId]}" target="_blank" rel="nofollow sponsored noopener" title="新窗口打开推广链接">立即注册 ↗</a>`
                : "注册暂未开放",
            ),
          ],
        )
      : "尚未选择品牌，请从上方添加。";
  }
  $("#reset").onclick = () => {
    ids = initial.slice();
    picks = {};
    save();
    render();
  };
  $("#clear").onclick = () => {
    ids = [];
    picks = {};
    save();
    render();
  };
  render();
}
const tierForm = $<HTMLFormElement>(".tier-lookup");
if (tierForm) {
  tierForm.hidden = false;
  const tierRows = all("#archive tbody tr").filter(
    (n) => n.children.length === 7,
  );
  function applyTiers() {
    const data = new FormData(tierForm),
      max = data.get("max"),
      min = data.get("min"),
      mode = data.get("period");
    const valid = tierForm.checkValidity();
    let shown = 0;
    for (const el of tierRows) {
      const cells = el.children,
        monthly = cells[3].textContent!.includes("/月");
      el.hidden =
        !valid ||
        Number(cells[2].textContent) > Number(max || Infinity) ||
        parseFloat(cells[3].textContent!) < Number(min || 0) ||
        !!(mode && monthly !== (mode === "month"));
      if (!el.hidden) shown++;
    }
    $("#tier-summary").textContent = valid
      ? `符合条件 ${shown} / ${tierRows.length} 档 · 名义单价为实付除以整期额度；总量包不折算固定月费。`
      : "金额与额度均须在 0 至 100 万之间。";
  }
  tierForm.oninput = applyTiers;
  tierForm.onsubmit = (e) => e.preventDefault();
  tierForm.onreset = () => setTimeout(applyTiers);
  applyTiers();
}
