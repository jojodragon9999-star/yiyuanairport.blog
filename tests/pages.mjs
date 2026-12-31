import assert from "node:assert/strict";
import {readFileSync, readdirSync, existsSync} from "node:fs";
import {JSDOM} from "jsdom";
const root="dist/";
const get=path=>readFileSync(root+path,"utf8");
const domain="https://yiyuanairport.blog";
const prod=process.env.SITE_MODE==="production" && (process.env.CF_PAGES !== "1" || process.env.CF_PAGES_BRANCH==="main");
const links=prod && process.env.PROMOTIONS!=="off" ? JSON.parse(process.env.YIYUAN_LINKS || "{}") : {};
const urls=Object.values(links);
const fail=(ok, info)=>{if(!ok)throw Error(info)};
if(prod && process.env.PROMOTIONS!=="off")assert.equal(urls.length,34);
assert.equal(get("robots.txt"),"User-agent: *\n"+(prod?"Allow: /\nSitemap: "+domain+"/sitemap.xml\n":"Disallow: /\n"));
assert(!existsSync(root+".htaccess"));
const xml=new JSDOM(get("sitemap.xml"),{contentType:"application/xml"}).window.document;
assert.equal(xml.documentElement.namespaceURI,"http://www.sitemaps.org/schemas/sitemap/0.9");
const map=[...xml.querySelectorAll("loc")].map(n=>n.textContent);
const files=readdirSync(root,{recursive:true}).filter(f=>f.endsWith("index.html"));
let seen=0;
const desired=[];
for(const file of files){
 const path="/"+file.slice(0,-10);
 const doc=JSDOM.fragment(get(file));
 const dest=domain+path;
 const included=!["/404/","/search/"].includes(path);
 if(included)desired.push(dest);
 assert.equal(doc.querySelector('link[rel="canonical"]').href,dest);
 assert.equal(doc.querySelector('meta[name=robots]').content,prod&&included?"index, follow":"noindex, nofollow");
 const anchors=[...doc.querySelectorAll("a[rel~=sponsored]")];
 for(const a of anchors){
  fail(urls.includes(a.getAttribute("href")),path);
  assert.equal(a.rel,"nofollow sponsored noopener");
  assert.equal(a.target,"_blank");
  fail(a.parentElement.parentElement.textContent.includes("佣金"),path);
 }
 seen+=anchors.length;
 if(["/recommend/","/brands/"].includes(path)){
  assert.equal(anchors.length,urls.length);
  assert.equal(new Set(anchors.map(x=>x.href)).size,urls.length);
  assert.equal(doc.querySelectorAll("[data-code]").length,22);
 }
 if(links[path.split("/")[2]] && path.startsWith("/brands/")){
  fail(anchors.length===1 && anchors[0].href===links[path.split("/")[2]],path);
 }
}
assert.deepEqual(map.sort(),desired.sort());
assert.equal(new Set(map).size,142);
assert.equal(seen,urls.length?108:0);
assert.equal(get("404.html"),get("404/index.html"));
assert(!get("search-index.json").includes("#/?code="));
console.log({prod,pages:files.length,sitemap:map.length,registrations:seen});
