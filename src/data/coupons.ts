import { brands, coupon, type Brand } from "./db";

// 资料为用户提供的 V2.2 清单。行号对应原件，保留大小写，不推算抵扣金额。
type Offer = { code: string; note: string; line: number };
const records: Record<string, Offer[]> = {
  kexinyun: [{ code: coupon.code, note: "轻量不限时包不参与", line: 4 }],
  twilight: [{ code: "mm88", note: "8 折 · 年包不适用", line: 575 }],
  breezenet: [{ code: "weifengse", note: "9 折 · 适用套餐待确认", line: 115 }],
  flycat: [{ code: "flycatess", note: "8 折 · 适用套餐待确认", line: 289 }],
  dalaoyun: [{ code: "dly88", note: "8 折 · 适用套餐待确认", line: 683 }],
  firefly: [{ code: "firefly", note: "8 折 · 年付版不适用", line: 79 }],
  worryfree: [
    { code: "wuyou666", note: "8 折 · 年付 MINI 链接不适用", line: 154 },
  ],
  flashleap: [
    { code: "shanyue", note: "部分套餐 8 折 · 年付版不适用", line: 188 },
  ],
  civet: [{ code: "lingmao", note: "8 折 · 年付小包不适用", line: 221 }],
  kuajie: [{ code: "kuajie", note: "8 折 · 适用套餐待确认", line: 255 }],
  v2yun: [
    {
      code: "rabbit",
      note: "9 折 · 年付加强专线和年付版限量款除外",
      line: 327,
    },
  ],
  u1s1: [{ code: "U1S1", note: "8 折 · 部分年付包不适用", line: 361 }],
  guangsu: [
    { code: "AMM", note: "优惠信息原文 · 代码及折扣待确认", line: 398 },
  ],
  sogo: [{ code: "sogo10000", note: "9 折 · 适用套餐待确认", line: 435 }],
  xingdao: [{ code: "nmw88s", note: "9 折 · 年付小包不适用", line: 471 }],
  yifan: [{ code: "1FLYYUN", note: "9 折 · 适用套餐待确认", line: 538 }],
  global: [{ code: "988", note: "8 折 · 截图识别，代码待确认", line: 614 }],
  invisible: [{ code: "moonse", note: "8 折 · 适用套餐待确认", line: 651 }],
  shenxing: [
    { code: "yjx888", note: "8 折 · 部分档位与首单价待确认", line: 879 },
  ],
  yunjiexian: [{ code: "yjx888", note: "8 折 · 首单价待确认", line: 919 }],
  edge: [
    { code: "by668", note: "极界标准套餐 · 折扣待确认", line: 1243 },
    {
      code: "xk808",
      note: "8 折 · 专享、进阶、高级、极限和限时年付小包",
      line: 1263,
    },
  ],
};
export const offersFor = (brand: Brand): Offer[] => records[brand.slug] ?? [];
export const couponBrands = brands.filter((b) => offersFor(b).length);
