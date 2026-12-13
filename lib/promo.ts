// lib/promo.ts — which offer the marketing site promotes, decided by the
// database alone. PURE: no React, no fetch, no env. Every word and figure comes
// from the coupons API (GET /billing/coupons/exclusive and /public); switching
// a coupon's exclusive or showcase flag in the database changes the site within
// the 5 minute revalidation, with no deploy (backend docs/OFFERS.md).

import { LOGIN_URL } from "./app-url.ts";
import { isShowableOffer, type ExclusiveCoupon } from "./exclusive-offer.ts";

/** A showcased coupon as GET /billing/coupons/public sends it (the fields this site reads). */
export type PublicCoupon = {
  code: string;
  reward_type?: "percent_off" | "bonus_events" | null;
  percent_off?: number | null;
  bonus_tiers?: { min_quantity: number; bonus_events: number }[] | null;
  valid_until?: number | null;
  audience?: "event" | "storage" | null;
  headline?: string | null;
  exclusive?: boolean;
};

export type MainCta = { label: string; href: string; kind: "claim" | "bulk" | "pricing" | "start" };

/** The home page button while a bulk event offer (TIER) is showcased. */
export const BULK_SALE_LABEL = "Bulk Event Sale is Live";

/** What the button says while the exclusive offer carries no words of its own. */
export const DEFAULT_CLAIM_LABEL = "Claim your free event now!";

/**
 * The main call to action for a signed-out visitor (the home hero and the
 * closing band). While an exclusive offer is live it claims that offer, in the
 * offer's own words. Otherwise it sends the visitor to the pricing page, or,
 * on the pricing page itself, to sign up.
 */
export function mainCta(
  exclusive: ExclusiveCoupon | null | undefined,
  now: number,
  { onPricingPage = false, bulkSale = false }: { onPricingPage?: boolean; bulkSale?: boolean } = {},
): MainCta {
  if (isShowableOffer(exclusive, now)) {
    return { label: exclusive.cta_label?.trim() || DEFAULT_CLAIM_LABEL, href: LOGIN_URL, kind: "claim" };
  }
  if (onPricingPage) return { label: "Get started", href: LOGIN_URL, kind: "start" };
  // A bulk event offer is showcased (liveBulkOffer): the home page announces the sale and sends to sign in.
  if (bulkSale) return { label: BULK_SALE_LABEL, href: LOGIN_URL, kind: "bulk" };
  return { label: "See pricing", href: "/pricing", kind: "pricing" };
}

/**
 * The showcased bulk event offer (free events by quantity, TIER today) that is
 * live now and that this browser may be shown, or null. `offerCodes` is the
 * dashboard's per studio list (the vy_offer_codes cookie, set by the web
 * dashboard on vyavasth.in): when the browser has one, only a code in it counts,
 * so a storage plan studio, or one that already redeemed the offer, is not told
 * the sale is on. Null means the browser has no such cookie (a new visitor).
 */
export function liveBulkOffer(
  coupons: readonly PublicCoupon[] | null | undefined,
  now: number,
  offerCodes: readonly string[] | null = null,
): PublicCoupon | null {
  const allowed = offerCodes == null ? null : new Set(offerCodes.map((c) => c.toUpperCase()));
  for (const coupon of coupons ?? []) {
    if (coupon.exclusive || coupon.audience !== "event" || coupon.reward_type !== "bonus_events") continue;
    if (coupon.valid_until != null && coupon.valid_until < now) continue;
    if (!(coupon.bonus_tiers ?? []).some((t) => t.min_quantity > 0 && t.bonus_events > 0)) continue;
    if (allowed && !allowed.has(coupon.code.toUpperCase())) continue;
    return coupon;
  }
  return null;
}

/**
 * The label on the pricing page's pay per event card: the first showcased
 * event offer, as a tiered offer's first step ("Buy 5 get 2 free") or, for any
 * other offer, its headline. Null when no event offer is showcased.
 */
export function eventOfferTag(coupons: readonly PublicCoupon[] | null | undefined, now: number): string | null {
  for (const coupon of coupons ?? []) {
    if (coupon.audience !== "event") continue;
    if (coupon.valid_until != null && coupon.valid_until < now) continue;
    if (coupon.reward_type === "bonus_events") {
      const first = [...(coupon.bonus_tiers ?? [])]
        .filter((t) => t.min_quantity > 0 && t.bonus_events > 0)
        .sort((a, b) => a.min_quantity - b.min_quantity)[0];
      if (first) return `Buy ${first.min_quantity} get ${first.bonus_events} free`;
      continue;
    }
    const headline = coupon.headline?.trim();
    if (headline) return headline;
  }
  return null;
}
