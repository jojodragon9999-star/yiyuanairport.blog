import { promotionEnabled } from "./promotion";
import { offersFor } from "../data/coupons";
import * as icons from "lucide";
import {
  annual,
  primary,
  plans,
  brands,
  type Brand,
  type Plan,
} from "../data/db";
import { monthly, amount, traffic, fmt, perGB } from "./math";
import { disclosure } from "../site.config";
export function ico(key: string, size = 20) {
  const nodes = icons[key as keyof typeof icons] as [
    string,
    Record<string, string>,
  ][];
  if (!Array.isArray(nodes)) throw Error(key);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${nodes
    .map(
      ([el, attrs]) =>
        `<${el} ${Object.entries(attrs)
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ")}/>`,
    )
    .join("")}</svg>`;
}
export const a = (url: string, label: string, cls = "") =>
  `<a class="${cls}" href="${url}">${label}</a>`;
export const heading = (
  name: string,
  icon: string,
  url: string,
  more = "查看全部",
) =>
  `<div class="heading"><h2>${ico(icon, 26)}${name}</h2>${a(url, more + ico("ChevronRight", 17))}</div>`;
export const external = (b: Brand, label = "查看当前价格") =>
  !promotionEnabled
    ? `<span class="btn" aria-disabled="true">注册暂未开放</span>`
    : `<a href="${b.affiliateUrl}" target="_blank" rel="nofollow sponsored noopener" title="推广链接，在新窗口打开" class="btn primary">${label}${ico("ArrowUpRight", 17)}<span class="sr">推广链接，新窗口</span></a>`;
export const signup = (b: Brand) =>
  external(b, `立即注册<span class="sr"> · ${b.name} · </span>`);
export const copyCode = (b: Brand, code: string) =>
  `<button type="button" data-code="${code}" class="code" aria-label="复制优惠码 ${code} · ${b.name}" title="点击复制优惠码">${ico("Ticket", 17)} 优惠码 <strong>${code}</strong>${ico("Copy", 15)}</button>`;
export function couponBlock(b: Brand) {
  const list = offersFor(b);
  return list.length
    ? `<div class="coupons">${list.map(({ code, note }) => `<div class="voucher">${copyCode(b, code)}<small>${note}</small></div>`).join("")}</div>`
    : "";
}
export const mark = (b: Brand, size = 62) =>
  `<img class="mark" src="${b.icon}" alt="${b.name}本站设计图标" width="${size}" height="${size}">`;
export const add = (b: Brand) =>
  `<button class="add" data-add="${b.slug}">＋ 加入对比</button>`;
export const table = (
  cols: string[],
  data: (string | number)[][],
  caption: string,
) =>
  `<div class="scroll" tabindex="0" role="region" aria-label="${caption}"><table><caption>${caption}</caption><thead><tr>${cols.map((c) => '<th scope="col">' + c + "</th>").join("")}</tr></thead><tbody>${data.map((row) => "<tr>" + row.map((cell, i) => (i ? "<td>" + cell + "</td>" : '<th scope="row">' + cell + "</th>")).join("") + "</tr>").join("")}</tbody></table></div>`;
export const planTable = (
  set: Plan[] = plans,
  caption = "套餐档案 · 项目资料快照",
) =>
  set.length
    ? table(
        ["品牌", "套餐", "实付", "流量", "折合月均", "元/GB"],
        set.map((p) => [
          a(p.url, p.brand),
          p.name,
          amount(p),
          traffic(p),
          p.billingMonths
            ? (p.approx ? "约" : "") + "¥" + fmt(monthly(p)!)
            : "按用量估算",
          perGB(p).toFixed(4),
        ]),
        caption,
      )
    : "<p>当前样本没有符合条件的套餐。可以放宽预算，或试算一次性包的预计使用时间。</p>";
export type Pair = [string, string];
export type QA = [string, string, string];
export const faq = (list: QA[]) =>
  list
    .map(
      ([q, r, u]) =>
        `<details><summary>${q}</summary><p>${r} ${a(u, "查看相关资料 →")}</p></details>`,
    )
    .join("");
export const links = (list: Pair[]) =>
  '<div class="links">' +
  list.map(([u, l]) => a(u, l + ico("ChevronRight", 16))).join("") +
  "</div>";
export const panel = (title: string, body: string, slug = "") =>
  `<section class="glass paper" ${slug ? 'id="' + slug + '"' : ""}><h2>${title}</h2>${body}</section>`;
export const basicLinks: Pair[] = [
  ["/compare/", "套餐对比"],
  ["/tools/budget-calculator/", "预算试算"],
  ["/plans/", "全部套餐"],
  ["/research/price-index/", "价格研究"],
];
export interface Page {
  url: string;
  name: string;
  category: string;
  desc: string;
  body: string;
  title?: string;
  faq?: QA[];
  related?: Pair[];
  type?: string;
  aliases?: string[];
  extra?: Record<string, unknown>;
}
export const short = (p: Plan) =>
  `${amount(p)} <i>·</i> ${traffic(p).replace("/月", "")}`;
export const promo = `<div class="offer">${mark(primary, 48)}<b>${primary.name} · ${annual.name}</b> ${amount(annual)} ${traffic(annual)} ${a(primary.url, "查看套餐 →", "btn")}</div>`;
export const adNote = `<small>${disclosure}</small>`;
export const options = (items: string[]) =>
  items.map((t) => "<option>" + t + "</option>").join("");
export const cycleOptions =
  '<option value="">不限周期</option>' + options(["月付", "季付", "年付", "一次性"]);
export const brandGrid = brands
  .map(
    (b) =>
      `<article class="glass brand lift" data-brand="${b.id}"><div class="brand-info">
        ${a(b.url, mark(b, 44) + "<h2>" + b.name + "</h2><span>查看详情" + ico("ChevronRight", 15) + "</span>")}
        <small class="chosen-plan"></small><div class="quote"><p>${amount(plans[b.recommendationOrder - 1])} · ${traffic(plans[b.recommendationOrder - 1])}</p><span class="unit-price"></span></div>
      </div>
      ${couponBlock(b) || `<small class="no-code">${ico("Ticket", 17)} 暂未收录优惠码</small>`}
      <div class="brand-cta"><div class="actions">${add(b)}${signup(b)}</div><small>推广链接 · 购买可能产生佣金</small></div></article>`,
  )
  .join("");
