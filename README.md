# 一元机场 · 网站源码

Astro 静态站，包含品牌库、套餐对比、预算计算器、选购指南、研究与站内搜索。默认构建为禁止索引的预览版。Cloudflare Pages 正式构建需要显式配置。

## 在本机运行

使用 Node.js 24、npm 和 Python 3。在仓库根目录运行

```sh
npm ci
npm run check
npm test
npm run audit:icons
npm run build
npm run preview -- 3000
```

打开 http://127.0.0.1:3000/ 。预览服务只监听本机，静态页和响应头都禁止索引。构建时先生成并复算研究数据，再生成页面和站内搜索。

预览运行时可在另一终端执行 `npm run test:preventive`。默认使用 /usr/bin/chromium，可用 BROWSER 指定浏览器可执行文件。

## 资料与配置

- src/content 保存文章和专题，src/data 保存供页面使用的结构化品牌、套餐和优惠信息。资料报价及优惠条件不代表已经核实在售。
- 数据范围可切换全部报价及固定研究样本。设备筛选区分多设备声明与同时使用声明。
- 公开仓库不含推广地址和私人联系方式。预览关闭注册。正式构建缺少完整核验信息时直接失败。不要把私人配置、原始清单或访问凭据提交到仓库。
- 原始图片、内部研究底稿、审计报告、历史数据及构建产物未随源码提供。首次本地构建会生成更新记录，不把构建时间写作正式首发日期。
- 字体及图标许可见 public 下的许可文件。品牌识别图为项目绘制，非官方标志。

## Cloudflare Pages

构建命令为 `npm run build`，输出目录为 `dist`，生产分支为 `main`，根目录留空，Node.js 版本为 24。仅在准备正式上线时配置 Production 环境。

| 变量 | 用途 |
|---|---|
| NODE_VERSION | 24 |
| SITE_MODE | production |
| YIYUAN_LINKS | 单行 JSON 对象，键为品牌 slug，值为完整的公开注册链接。只在生产环境配置，禁止提交到仓库。 |

链接和品牌顺序须与已核对的清单匹配。链接会随页面公开，不能含账户密钥。需要停用推广时设置 PROMOTIONS 为 off。Preview 环境不配置生产变量。非 main 的 Pages 构建强制使用预览策略。

本地准备好 YIYUAN_LINKS 后，执行 `npm run build:production` 可生成候选文件。构建本身不上传。两种模式都检查页面规范地址、站点地图、抓取规则和注册入口。正式版根域名允许抓取，搜索和错误页保留 noindex。Pages 备用域名及 www 使用响应头排除索引。404.html 提供自定义错误页。预览的 noindex 不能代替访问控制。

本地可用 `wrangler pages dev dist --ip 127.0.0.1` 检查 Pages 响应。正式上线前检查主机名与脚本中的 Pages 项目名一致，按实际内容更新时间维护 src/site.config.ts 中的数据日期。更新源码而不触发 Pages 构建时，提交消息以 `[CF-Pages-Skip]` 开头。

<!-- 正式上线 -->
