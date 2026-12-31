import { home, questions } from "../content/home";
import { articles } from "../content/articles";
import { clientPages } from "../content/clients";
import { brandPages, commercial } from "../content/brands";
import { toolPages, library, compare } from "../content/tools";
import { research } from "../content/research";
import { links, panel, a, type Page, type Pair } from "./ui";
import { date, contact, disclosure } from "../site.config";
const policies = [
  [
    "about",
    "关于一元机场",
    "一元机场是独立的中文订阅消费参考门户。站名不表示套餐只售一元。",
    "我们从真实付款金额出发，把预付周期、每月额度和使用频率放在一张表里。本站不经营第三方订阅，也不代表品牌官方提供售后。",
  ],
  [
    "editorial-policy",
    "编辑政策",
    "每条报价保留来源和录入时间。优先呈现可以复算的金额与额度，性能声明单独归类。",
    "项目提供资料与品牌公开说明只表示信息出处。人工核实需要核对具体页面和时间，本站实测还需要可复核的原始记录。来源冲突时保留差异，缺失字段不填猜测值。发现错误后更正页面并保留修改原因，旧报价转为历史记录。",
  ],
  [
    "methodology",
    "研究方法",
    "分类比较周期报价与一次性包，金额以人民币计，内部计算保留精度，展示时再四舍五入。",
    "月均取周期实付除以月数，每 GB 名义成本取实付除以周期内的名义总量。年包按十二个月口径，不推断结转规则。一次性包没有默认月费。价格观察取每品牌一个样本，供给研究按套餐逐档纳入。约价会传递至派生结果，按金额筛选时同分使用稳定档案编号区分，默认展示遵循资料顺序。没有测试数据不推断质量。",
  ],
  [
    "disclosure",
    "商业披露",
    disclosure,
    "可信云为本期主推品牌，首页展示顺序与价格排序分离。推荐位置不代表独家合作、官方授权或服务质量排名。带箭头的订阅入口在新窗口打开，第三方页面的条款和隐私政策另行适用。",
  ],
  [
    "privacy",
    "隐私政策",
    "搜索和计算由浏览器完成，不要求注册或提供订阅凭证。",
    "浏览器在本机保存主题偏好、参与对比的品牌编号和选中的具体套餐编号，便于刷新或跨页后继续比较。这些记录通常保留至主动更改或清除。对比台的“清空”会移除已选品牌和套餐，保留主题。要删除全部记录，可在浏览器设置中清除此站点的数据。首页试算会把预算、流量和周期放入网址，可能留在历史记录及服务器访问日志中。未接入第三方统计。复制按钮只写入用户选择的结果。外部服务可能独立记录访问。",
  ],
  [
    "disclaimer",
    "免责声明",
    "本站整理的报价属于档案快照，不能保证当前仍在售或服务持续可用。",
    "购买决定和退款安排由用户与服务提供方确认。请遵守所在地法律、网络管理要求及应用许可。品牌与软件商标归各自权利人，本站用几何图形和名称首字绘制导航图标，未使用这些品牌的官方徽标。名称仅用于区分资料对象，不表示获得品牌授权或背书。转载原创文字和插画前请联系站长。",
  ],
  [
    "contact",
    "纠错反馈与联系",
    "发现价格、地址或兼容性描述有误时，请提供页面路径、公开出处、发现日期和需要修正的内容。",
    (contact ? "站长 Telegram " + a("https://t.me/" + contact, "@" + contact) : "本地预览未配置联系方式") +
      "。请先遮挡个人身份、订单和账户信息。不要发送密码、订阅地址、密钥或节点凭证。本站无法代办第三方退款。",
  ],
  [
    "updates",
    "更新记录",
    date + " · 首次发布记录",
    "建立 34 家品牌价格档案，分开记录可信云节点总量与地区明细。按最终来源更正灵猫网络及一翻云地址。同步发布比较工具、客户端索引和可复算研究。没有更早的价格历史。",
  ],
];
export const pages: Page[] = [
  home,
  library,
  ...brandPages,
  ...commercial,
  compare,
  ...toolPages,
  ...articles,
  ...clientPages,
  ...research,
  ...policies.map(([slug, name, desc, text]) => ({
    url: "/" + slug + "/",
    name,
    category: "站务",
    desc,
    body: panel(name + "说明", "<p>" + text + "</p>"),
    related: [
      ["/research/", "研究中心"],
      ["/brands/", "品牌库"],
    ] as Pair[],
  })),
  {
    url: "/faq/",
    name: "常见问题与答案",
    category: "问答",
    desc: "从预算、流量到付款风险，按问题查看直接答案和延伸资料。",
    body: "",
    faq: questions,
  },
  {
    url: "/search/",
    name: "全站搜索",
    category: "搜索",
    desc: "搜索品牌、套餐、软件、研究或知识条目，也可以按 Ctrl 或 ⌘ + K。",
    body: '<section class="glass paper searchbox"></section>',
  },
  {
    url: "/404/",
    name: "找不到页面",
    category: "帮助",
    desc: "请检查网址，或从首页重新选择。",
    body: '<a href="/" class="btn primary">返回首页</a>',
  },
];
pages.push({
  url: "/sitemap/",
  name: "站点地图",
  category: "站务",
  desc: "按主题浏览所有主要页面。",
  body: [...new Set(pages.map((p) => p.category))]
    .filter((k) => k !== "帮助")
    .map((k) =>
      panel(
        k,
        links(
          pages.filter((p) => p.category === k).map((p) => [p.url, p.name]),
        ),
      ),
    )
    .join(""),
});

import { deepen } from "../content/connect";
deepen(pages);
