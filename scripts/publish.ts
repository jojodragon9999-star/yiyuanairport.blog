import { robotsFile, excludeFromIndex } from "../src/lib/crawl";
import { stamp } from "../src/lib/modified";
import { writeFileSync, copyFileSync } from "node:fs";
import { domain, production } from "../src/site.config";
import { pages } from "../src/lib/pages";
const save = (name: string, s: string) => writeFileSync("dist/" + name, s);
const visible = pages.filter((p) => !excludeFromIndex(true, p.url));
save(
  "sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    visible
      .map(
        (p) =>
          `<url><loc>${domain + p.url}</loc><lastmod>${stamp(p).date}</lastmod></url>`,
      )
      .join("") +
    "</urlset>",
);
save("robots.txt", robotsFile(production, domain));
save(
  "rss.xml",
  `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>一元机场</title><link>${domain}/</link><description>选购指南与研究</description>${visible
    .filter((p) => p.type === "Article")
    .map(
      (p) =>
        `<item><title>${p.name}</title><link>${domain + p.url}</link><guid>${domain + p.url}</guid><description>${p.desc}</description>${stamp(p).publishedAt ? "<pubDate>" + new Date(stamp(p).publishedAt!).toUTCString() + "</pubDate>" : ""}</item>`,
    )
    .join("")}</channel></rss>`,
);
copyFileSync("dist/404/index.html", "dist/404.html");
save("_headers", [
  "/*",
  "  X-Content-Type-Options: nosniff",
  "  Referrer-Policy: strict-origin-when-cross-origin",
  "  Permissions-Policy: camera=(), microphone=(), geolocation=()",
  "  Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'",
  ...(production ? [
    "https://yiyuanairport-blog.pages.dev/*",
    "  X-Robots-Tag: noindex",
    "https://:deployment.yiyuanairport-blog.pages.dev/*",
    "  X-Robots-Tag: noindex",
    "https://www.yiyuanairport.blog/*",
    "  X-Robots-Tag: noindex",
  ] : ["  X-Robots-Tag: noindex, nofollow"]),
  "/_astro/*",
  "  Cache-Control: public, max-age=31536000, immutable",
  "/robots.txt",
  "  Content-Type: text/plain; charset=utf-8",
  "/sitemap.xml",
  "  Content-Type: application/xml; charset=utf-8",
  "/search-index.json",
  "  X-Robots-Tag: noindex",
  ""
].join("\n"));
console.log(production ? "Production candidate" : "Private preview", pages.length);
import { chmodSync, readdirSync, mkdirSync } from "node:fs";
chmodSync("dist", 0o755);
for (const entry of readdirSync("dist", {
  recursive: true,
  withFileTypes: true,
})) {
  chmodSync(
    entry.parentPath + "/" + entry.name,
    entry.isDirectory() ? 0o755 : 0o644,
  );
}
if (!production && process.env.PROMOTIONS !== "off") {
  const history = "growth/history";
  mkdirSync(history, { recursive: true });
  writeFileSync(
    history + "/lastmod.json",
    JSON.stringify(
      Object.fromEntries(pages.map((p) => [p.url, stamp(p)])),
      null,
      2,
    ),
  );
}
