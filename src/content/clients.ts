import { a, panel, links, table, type Page, type Pair } from "../lib/ui";
import { date } from "../site.config";
export const platforms = [
  "Windows",
  "macOS",
  "Android",
  "iOS",
  "Linux",
  "路由器及其他",
];
const platformNotes = [
  "查看系统信息中的系统类型，区分 x64 与 ARM64。安装包和便携版的数据位置可能不同。遇到启动失败，先检查发行说明列出的运行库，再核对安全提示的签名来源。",
  "从“关于本机”确认处理器是 Apple 芯片还是 Intel。若系统提示签名或权限异常，先回到开发者页面核对版本。受管理的设备还需要管理员许可。",
  "从系统设置查看 Android 版本和存储空间。安装包需要与设备架构匹配。后台节电策略可能影响长时间任务，排查时先核对应用权限与系统通知。",
  "先核对商店地区、开发者和最低系统版本。付费下载通常是软件授权，服务订阅可能另计。更换设备前查清购买记录和配置数据是否分别迁移。",
  "区分发行版、包格式、桌面环境和处理器架构。桌面图形客户端可能依赖系统组件。更新后无法启动时，先看日志中的缺失依赖，再检查权限。",
  "核心程序能在某架构运行，不代表路由器有对应的图形界面或足够的内存。先核对型号、固件支持列表和恢复手段；没有明确支持时优先使用终端客户端。",
];
export const clients = [
  [
    "clash-verge-rev",
    "Clash Verge Rev",
    "Windows macOS Linux",
    "https://github.com/clash-verge-rev/clash-verge-rev/releases",
    "基于 Mihomo 的桌面图形客户端，适合希望在电脑上集中管理配置的用户。",
    "区分客户端和内核的版本号。界面能打开但配置检查失败时，应阅读内核给出的字段提示。",
    "CVR",
  ],
  [
    "mihomo",
    "Mihomo",
    "Windows macOS Linux 路由器及其他",
    "https://github.com/MetaCubeX/mihomo/releases",
    "为多种前端提供网络功能的核心程序，适合了解配置结构的维护者。",
    "压缩包中的二进制文件通常没有完整图形界面。误选架构可能出现无法执行的错误，嵌入式支持需逐机确认。",
    "Clash Meta",
  ],
  [
    "shadowrocket",
    "Shadowrocket",
    "iOS",
    "https://apps.apple.com/us/app/shadowrocket/id932747118",
    "Apple 设备上的网络管理应用，具体可购地区及授权以商店为准。",
    "在商店查看开发者、兼容性和版本历史。无法重新下载时先查购买账户及地区，勿向他人提供商店密码。",
    "小火箭",
  ],
  [
    "v2rayn",
    "v2rayN",
    "Windows macOS Linux",
    "https://github.com/2dust/v2rayN/releases",
    "图形化的多核心桌面工具，面向需要管理不同配置格式的用户。",
    "不同系统发行包所带组件可能有差别。出现缺失文件提示时，先核对包的说明和完整性，避免混用不同版本的组件。",
    "v2rayN",
  ],
  [
    "v2rayng",
    "v2rayNG",
    "Android",
    "https://github.com/2dust/v2rayNG/releases",
    "面向 Android 的移动客户端，适合在手机上管理个人网络配置。",
    "如果安装程序报告不兼容，先核对系统版本和 ABI。升级签名冲突时，先确认旧版本来自哪个渠道并备份必要数据。",
    "v2ray NG",
  ],
  [
    "sing-box",
    "sing-box",
    "Windows macOS Android iOS Linux 路由器及其他",
    "https://sing-box.sagernet.org/",
    "提供核心程序及多平台客户端的项目，各平台交付方式有所区别。",
    "跨大版本前先阅读迁移说明，旧配置项可能被移除。格式错误时先对照当前版本的配置文档，不能直接沿用其他核心的字段。",
    "singbox",
  ],
  [
    "stash",
    "Stash",
    "iOS macOS",
    "https://stash.ws/",
    "面向 Apple 平台的配置管理工具，适合重视图形化管理的用户。",
    "在购买前逐台确认商店列出的系统版本和授权覆盖范围。跨设备同步后若条目重复，先核对本地与云端副本。",
    "Stash",
  ],
  [
    "surge",
    "Surge",
    "macOS iOS",
    "https://nssurge.com/",
    "Apple 平台的网络调试和管理工具，可用来了解本机应用的连接情况。",
    "macOS 与移动版功能和许可可能不同。若所需功能不可用，先检查具体版本与授权范围，再决定是否购买升级。",
    "Surge Mac",
  ],
];
const platformsLinks: Pair[] = platforms.map((v, i) => [
  "/clients/" + (i === 5 ? "router" : v.toLowerCase()) + "/",
  v,
]);
const url = (id: string) => "/clients/" + id + "/";
export const clientPages: Page[] = [
  {
    url: "/clients/",
    name: "客户端选择与平台兼容",
    category: "客户端",
    desc: "先查设备和系统，再看配置格式与许可费用。表内为候选平台，核心可编译与有现成应用分开核对。",
    body:
      panel("按平台找客户端", links(platformsLinks)) +
      panel(
        "兼容性矩阵",
        table(
          ["软件", ...platforms],
          clients.map(([id, n, p]) => [
            a(url(id), n),
            ...platforms.map((v) => (p.split(" ").includes(v) ? "候选" : "—")),
          ]),
          "项目与商店资料 · 横线表示未列入，非不支持结论",
        ) +
          "<p>版本与系统要求会变化，打开各软件页面核对开发者发布记录。未做跨设备实测，不保证特定服务的配置可以直接使用。</p>",
      ),
  },
  ...platformsLinks.map(([u, n], i): Page => ({
    url: u,
    name: n + " 客户端选择",
    category: "平台",
    desc: platformNotes[i],
    body: panel(
      "可进一步核对的项目",
      clients
        .filter((c) => c[2].split(" ").includes(n))
        .map(
          ([id, title, , , intro]) =>
            "<h3>" + a(url(id), title + " →") + "</h3><p>" + intro + "</p>",
        )
        .join(""),
    ),
    related: [
      ["/guides/devices/", "多设备用量"],
      ["/clients/", "平台矩阵"],
    ],
  })),
  ...clients.map(([id, n, os, source, desc, tips, alias]): Page => ({
    url: url(id),
    name: n + " 使用与版本指南",
    category: "客户端",
    desc,
    aliases: [alias],
    type: "Article",
    body:
      panel(
        "用途与安装要求",
        `<p>适用平台候选为 ${os}。${a(source, "查看 " + n + " 官方项目或商店页面 ↗")}，先核对系统最低要求、硬件架构、安装空间和许可方式，再选择稳定发行版。本站不镜像安装包。</p><p>版本查询请以来源页面的发行记录为准。${date} 整理入口，未锁定版本号或测试特定版本。</p>`,
      ) +
      panel(
        "基础设置与常见错误",
        `<p>${tips}</p><p>初次使用先查看当前版本、界面语言和更新选项。比对服务商列出的客户端及格式，确认支持后再使用自己的配置。只保留必要的本地日志，日志可能含连接地址。</p>`,
      ) +
      panel(
        "卸载和数据管理",
        "<p>退出程序并恢复自己修改过的系统网络设置。按安装时使用的包管理器或系统应用管理界面卸载。确认无迁移需求后，单独检查残留配置、云同步副本及日志；删除软件后还需核实订阅是否已取消。</p>",
      ),
    faq: [
      [
        n + " 的版本号在哪里看？",
        "在应用的关于页面、包信息或发行记录中核对。核心版本和图形界面版本需分别记录。",
        "/clients/",
      ],
    ],
    related: platformsLinks.filter(([, v]) => os.split(" ").includes(v)),
  })),
];
