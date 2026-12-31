import tiers from "./tiers.json";
type Support = "concurrent" | "multiple" | "limited" | "unknown";
export function deviceClaim(brandId: string) {
  const record = tiers[brandId as keyof typeof tiers]?.claims["设备限制"];
  const text = String(record?.[0] ?? "未明确");
  // Qualifiers win over general claims. No inference about account sharing.
  const kind: Support = /部分套餐|以套餐为准/.test(text)
    ? "limited"
    : /同时在线|同时连接|同时使用/.test(text)
      ? "concurrent"
      : /不限.*设备|不限制设备|支持多设备/.test(text)
        ? "multiple"
        : "unknown";
  const label = {
    concurrent: "声明可同时使用",
    multiple: "声明多设备，并发待核实",
    limited: "适用档位待确认",
    unknown: "设备支持未知",
  }[kind];
  return {
    kind,
    text,
    label,
    line: record?.[1] ?? null,
    verified: false,
    concurrentLimit: null,
    deviceCount: null,
  };
}
