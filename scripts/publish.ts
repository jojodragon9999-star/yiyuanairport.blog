import { robotsFile, excludeFromIndex } from "../src/lib/crawl";
import { stamp } from "../src/lib/modified";
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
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
save(
  ".htaccess",
  readFileSync("public/.htaccess", "utf8")
    .replace(
      "# PREVIEW",
      production ? "" : 'Header always set X-Robots-Tag "noindex, nofollow"',
    )
    .replace(
      "# CANONICAL",
      production
        ? `RewriteCond %{HTTPS} !=on [OR]
 RewriteCond %{HTTP_HOST} !^${new URL(domain).hostname.replaceAll(".", "\\.")}$ [NC]
 RewriteRule ^ ${domain}%{REQUEST_URI} [R=301,L]`
        : "",
    ),
);
copyFileSync("dist/404/index.html", "dist/404.html");
console.log(
  "Mode",
  production ? "production" : "private preview",
  "routes",
  pages.length,
);
// Preview stays private on Apache even if someone copies it into a public root.
if (!production) {
  const current = readFileSync("dist/.htaccess", "utf8");
  save(
    ".htaccess",
    current +
      `
<IfModule mod_authz_core.c>
 <IfModule mod_authz_host.c>
  Require local
 </IfModule>
</IfModule>
`,
  );
}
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
