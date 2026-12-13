import { test } from "node:test";
import assert from "node:assert/strict";
import { BULK_SALE_LABEL, DEFAULT_CLAIM_LABEL, eventOfferTag, liveBulkOffer, mainCta } from "./promo.ts";
import { LOGIN_URL } from "./app-url.ts";

const NOW = Date.UTC(2026, 11, 14);
const firstOnUs = { code: "FIRSTONUS", valid_until: NOW + 86_400_000, headline: "Your first event, free!", subline: null, cta_label: "Claim my free event", exclusive: true };
const tier = {
  code: "TIER",
  reward_type: "bonus_events" as const,
  bonus_tiers: [{ min_quantity: 10, bonus_events: 3 }, { min_quantity: 5, bonus_events: 2 }],
  audience: "event" as const,
  headline: "Buy more, get more free",
  valid_until: NOW + 86_400_000,
};

test("mainCta: claims the exclusive offer only while it is live, else See pricing", () => {
  assert.deepEqual(mainCta(firstOnUs, NOW), { label: "Claim my free event", href: LOGIN_URL, kind: "claim" });
  assert.equal(mainCta({ ...firstOnUs, cta_label: null }, NOW).label, DEFAULT_CLAIM_LABEL);
  assert.deepEqual(mainCta(null, NOW), { label: "See pricing", href: "/pricing", kind: "pricing" });
  assert.equal(mainCta({ ...firstOnUs, valid_until: NOW - 1 }, NOW).kind, "pricing", "ended");
  assert.equal(mainCta(null, NOW, { onPricingPage: true }).label, "Get started");
});

test("eventOfferTag: a tiered offer's first step, else the headline, else nothing", () => {
  assert.equal(eventOfferTag([tier], NOW), "Buy 5 get 2 free");
  assert.equal(eventOfferTag([{ code: "S5", audience: "storage", headline: "5% off" }, tier], NOW), "Buy 5 get 2 free");
  assert.equal(eventOfferTag([{ code: "X", audience: "event", reward_type: "percent_off", percent_off: 10, headline: "10% off events" }], NOW), "10% off events");
  assert.equal(eventOfferTag([{ ...tier, valid_until: NOW - 1 }], NOW), null);
  assert.equal(eventOfferTag([], NOW), null);
  assert.equal(eventOfferTag(null, NOW), null);
});

test("mainCta: the home page announces a bulk sale and sends to sign in; the free event and the pricing page come first", () => {
  assert.deepEqual(mainCta(null, NOW, { bulkSale: true }), { label: BULK_SALE_LABEL, href: LOGIN_URL, kind: "bulk" });
  assert.equal(BULK_SALE_LABEL, "Bulk Event Sale is Live");
  assert.equal(mainCta(firstOnUs, NOW, { bulkSale: true }).kind, "claim", "a live exclusive offer wins");
  assert.equal(mainCta(null, NOW, { bulkSale: true, onPricingPage: true }).kind, "start");
  assert.equal(mainCta(null, NOW, { bulkSale: false }).kind, "pricing", "TIER switched off: See pricing again");
});

test("liveBulkOffer: a showcased tiered event offer, live, and allowed for this browser", () => {
  assert.equal(liveBulkOffer([tier], NOW)?.code, "TIER");
  assert.equal(liveBulkOffer([tier], NOW, ["TIER"])?.code, "TIER", "a pay per event studio");
  assert.equal(liveBulkOffer([tier], NOW, []), null, "a storage studio, or one that redeemed it");
  assert.equal(liveBulkOffer([{ ...tier, valid_until: NOW - 1 }], NOW), null);
  assert.equal(liveBulkOffer([{ ...tier, exclusive: true }], NOW), null);
  assert.equal(liveBulkOffer([{ code: "S5", audience: "storage", reward_type: "percent_off", percent_off: 5 }], NOW), null);
  assert.equal(liveBulkOffer([{ ...tier, bonus_tiers: [] }], NOW), null);
  assert.equal(liveBulkOffer(null, NOW), null);
});
