import { createHash } from "node:crypto";
import { brands } from "../data/db";
// Registration requires a separately verified set of public referral links.
const verified = process.env.VERIFIED_LINKS_SHA256;
export const promotionEnabled =
  process.env.PROMOTIONS !== "off" &&
  !!verified &&
  brands.every(b => b.affiliateUrl) &&
  new Set(brands.map(b => b.affiliateUrl)).size === brands.length &&
  createHash("sha256")
    .update(brands.map(b => b.name + " " + b.affiliateUrl).join("\n"))
    .digest("hex") === verified;
