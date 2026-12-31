import { createHash } from "node:crypto";
import { brands } from "../data/db";
import { production } from "../site.config";

// Only public registration destinations. Never include account credentials.
const digest = "32b5a978c3ca5652b7a325e360b3017dceb404426b903c1439081397802110c3";
export function readLinks(raw: string): Record<string, string> {
  const invalid = new Error("YIYUAN_LINKS 缺失或与已核对的品牌清单不匹配");
  let record;
  try { record = JSON.parse(raw); } catch { throw invalid; }
  if (!record || typeof record !== "object" || Object.keys(record).length !== brands.length)
    throw invalid;
  const urls = brands.map(b => record[b.slug]);
  if (new Set(urls).size !== brands.length ||
      urls.some(url => typeof url !== "string" || !/^https:\/\/[\w.-]+\/#\/\?code=[a-zA-Z0-9]+$/.test(url)) ||
      createHash("sha256").update(brands.map((b,i) => b.name + " " + urls[i]).join("\n")).digest("hex") !== digest)
    throw invalid;
  return record;
}
export const promotionEnabled = production && process.env.PROMOTIONS !== "off";
export const registration = promotionEnabled ? readLinks(process.env.YIYUAN_LINKS ?? "") : {};
