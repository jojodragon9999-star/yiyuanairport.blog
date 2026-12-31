import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { date, production } from "../site.config";
import type { Page } from "./ui";
type RecordDate = { hash: string; date: string; firstRecordedAt?: string };
const path = "growth/history/lastmod.json";
const history: Record<string, RecordDate> = !production && existsSync(path)
  ? JSON.parse(readFileSync(path, "utf8"))
  : {};
const publications: Record<string, string> = existsSync("growth/history/publications.json") ? JSON.parse(
  readFileSync("growth/history/publications.json", "utf8"),
) : {};
const today = new Date().toISOString().slice(0, 10);
export function deriveStamp(
  page: Page,
  old: RecordDate | undefined,
  day: string,
  publishedAt: string | null,
) {
  const hash = createHash("sha256").update(JSON.stringify(page)).digest("hex");
  if (
    publishedAt &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(publishedAt) ||
      new Date(publishedAt).toISOString().slice(0, 10) !== publishedAt ||
      publishedAt > day)
  )
    throw Error("首发日期无效 " + page.url);
  const modified = old?.hash === hash ? old.date : day;
  return {
    hash,
    date: publishedAt && modified < publishedAt ? publishedAt : modified,
    firstRecordedAt: old?.firstRecordedAt ?? day,
    publishedAt,
  };
}
export const stamp = (page: Page) =>
  deriveStamp(page, history[page.url], history[page.url] ? today : date, publications[page.url] ?? null);
