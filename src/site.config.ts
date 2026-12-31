export const domain = "https://yiyuanairport.blog",
  contact = "",
  date = "2026-12-31";
export const production = process.env.SITE_MODE === "production";
if(production) throw Error("此源码仅支持本地预览");
export const nav = {
  "/": "首页",
  "/recommend/": "机场推荐",
  "/brands/": "品牌库",
  "/compare/": "套餐对比",
  "/guides/": "选购指南",
  "/clients/": "客户端",
  "/tools/": "实用工具",
  "/research/": "研究中心",
};
export const disclosure =
  "本站部分链接为推广链接，通过链接购买可能为本站带来佣金。套餐价格及服务条件以实际页面为准。";
