// lib/conversion-cta.ts, PURE. No React, no fetch. The words, links and
// tracking params behind components/ConversionCta.tsx, and the src tag on the
// home page's sign-up buttons. No price and no offer is written here: prices
// come from the plans API and offers from the coupons API (lib/promo.ts).

import { LOGIN_URL } from "./app-url.ts";
import { isShowableOffer, type ExclusiveCoupon } from "./exclusive-offer.ts";
import { eventPlanOf, formatListPrice, gstInclusiveOf, type Plan } from "./plans.ts";
import { liveBulkOffer, type PublicCoupon } from "./promo.ts";

export type CtaPageType = "compare" | "price_post" | "blog" | "feature";
export type CtaPlacement = "top" | "inline" | "end";
export type CtaCompetitor = { name: string; slug: string };
export type CtaVideo = { id: string; title: string };

export const SIGNUP_LABEL = "Start your next event";
/** LOGIN_URL is also the sign-up page, so every button that goes there says so. */
export const SIGNUP_NOTE = "New here? This also creates your studio account.";

/** The album selection demo, shown on compare pages and competitor price posts. */
export const ALBUM_SELECTION_DEMO: CtaVideo = { id: "_CI7dCjtYBQ", title: "Album selection on Vyavasth" };

const COMPARE_PREFIX = "vyavasth-vs-";
const MAX_SLUG = 28;

/** "vyavasth-vs-kwikpic" -> "kwikpic". Long slugs are cut at a hyphen, never mid-word. */
export function shortSlug(slug: string): string {
  const s = slug.startsWith(COMPARE_PREFIX) ? slug.slice(COMPARE_PREFIX.length) : slug;
  if (s.length <= MAX_SLUG) return s;
  const cut = s.lastIndexOf("-", MAX_SLUG);
  return s.slice(0, cut > 0 ? cut : MAX_SLUG);
}

/** The ?src= value: "compare_kwikpic_top". */
export function srcTag(pageType: CtaPageType, pageSlug: string, placement: CtaPlacement): string {
  return `${pageType}_${shortSlug(pageSlug)}_${placement}`;
}

/** Adds ?src= to the sign-up page's link. Any other link (such as /pricing) is returned as it is. */
export function withSignupSrc(href: string, src: string): string {
  return href === LOGIN_URL ? `${LOGIN_URL}?src=${encodeURIComponent(src)}` : href;
}

export function ctaHeadline(competitor?: CtaCompetitor): string {
  return competitor
    ? `Switching from ${competitor.name}? Bring your next event to Vyavasth.`
    : "Deliver your next wedding on Vyavasth.";
}

/**
 * "₹X + GST per event, every feature included.", with the price as the plan
 * lists it. No figure at all when the plans API gave none.
 */
export function ctaPriceLine(plans: Plan[]): string {
  const plan = eventPlanOf(plans);
  if (typeof plan?.event_unit_price !== "number") return "Every feature included.";
  return `${formatListPrice(plan.event_unit_price, gstInclusiveOf(plan))} per event, every feature included.`;
}

/** The live offer's own headline: the exclusive offer first, then a showcased bulk offer. Null when none is live. */
export function ctaOfferLine(
  exclusive: ExclusiveCoupon | null | undefined,
  coupons: readonly PublicCoupon[] | null | undefined,
  now: number,
  offerCodes: readonly string[] | null = null,
): string | null {
  if (isShowableOffer(exclusive, now)) return exclusive.headline?.trim() || null;
  return liveBulkOffer(coupons, now, offerCodes)?.headline?.trim() || null;
}

/** The prefilled WhatsApp message. `topic` is the post's title or the feature's name. */
export function whatsappPrefill(pageType: CtaPageType, opts: { competitor?: CtaCompetitor; topic?: string } = {}): string {
  const { competitor, topic } = opts;
  if (pageType === "compare" || pageType === "price_post") {
    return `Hi, I found you on Google. I am comparing Vyavasth with ${competitor?.name ?? "other photo sharing apps"}.`;
  }
  if (pageType === "blog" && topic) return `Hi, I read your post: ${topic}`;
  return `Hi, I want to know more about ${topic ?? "Vyavasth"}`;
}

/** The params both clicks share. `competitor` is left out, not sent empty, when there is none. */
export function ctaParams(
  pageType: CtaPageType,
  pageSlug: string,
  placement: CtaPlacement,
  competitor?: CtaCompetitor,
): Record<string, string> {
  return {
    location: placement,
    page_type: pageType,
    page_slug: pageSlug,
    ...(competitor ? { competitor: shortSlug(competitor.slug) } : {}),
  };
}

/** The demo a CTA shows when the page passes none. Not at the end, where it would repeat the one above it. */
export function defaultCtaVideo(pageType: CtaPageType, placement: CtaPlacement): CtaVideo | null {
  const comparing = pageType === "compare" || pageType === "price_post";
  return comparing && placement !== "end" ? ALBUM_SELECTION_DEMO : null;
}
