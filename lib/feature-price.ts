// lib/feature-price.ts, PURE. The live price sentence on a feature page
// (FeaturePage.showEventPrice). Every figure comes from the plans API; without
// one the sentence leaves that figure out and still reads correctly.

import { eventPlanOf, formatCount, formatListPrice, gstInclusiveOf, photoCapTermsOf, type Plan } from "./plans.ts";

const INCLUDED = "with album selection, face search and studio branding included.";

/** "It costs {price} + GST per event for up to {limit} photos, with album selection, ... included." */
export function eventPriceSentence(plans: Plan[]): string {
  const plan = eventPlanOf(plans);
  if (!plan) return `You pay per event, ${INCLUDED}`;
  const inclusive = gstInclusiveOf(plan);
  const price = `${formatListPrice(plan.event_unit_price as number, inclusive)} per event${inclusive ? ", GST included," : ""}`;
  const cap = photoCapTermsOf(plan)?.cap;
  if (!cap) return `It costs ${price}${inclusive ? "" : ","} ${INCLUDED}`;
  return `It costs ${price} for up to ${formatCount(cap)} photos, ${INCLUDED}`;
}
