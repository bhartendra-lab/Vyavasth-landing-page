import { test } from "node:test";
import assert from "node:assert/strict";
import { eventPriceSentence } from "./feature-price.ts";
import type { Plan } from "./plans.ts";

const plan: Plan = {
  _id: "e",
  service_type: "Event-based",
  event_unit_price: 410,
  gst_inclusive: false,
  photo_cap: 12000,
  photo_cap_addon_size: 5000,
  photo_cap_addon_price: 99,
};
const TAIL = "with album selection, face search and studio branding included.";

test("the price and the limit come from the plan", () => {
  assert.equal(eventPriceSentence([plan]), `It costs \u20b9410 + GST per event for up to 12,000 photos, ${TAIL}`);
});

test("a GST-inclusive plan never says plus GST", () => {
  assert.equal(eventPriceSentence([{ ...plan, gst_inclusive: true }]), `It costs \u20b9410 per event, GST included, for up to 12,000 photos, ${TAIL}`);
});

test("a missing limit or no plans at all still reads correctly", () => {
  assert.equal(eventPriceSentence([{ ...plan, photo_cap: undefined }]), `It costs \u20b9410 + GST per event, ${TAIL}`);
  assert.equal(eventPriceSentence([]), `You pay per event, ${TAIL}`);
});
