import { test } from "node:test";
import assert from "node:assert/strict";
import { REF_STORAGE_KEY, keepRef, keptRef, normalizeRef, offersHidden, refFromSearch, withRef } from "./referral-visit.ts";

const APP = "https://deliver.vyavasth.in";
const store = (initial: Record<string, string> = {}) => {
  const data = { ...initial };
  return { data, getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => void (data[k] = v) };
};

test("a code is read from ?ref= and normalised like the dashboard does", () => {
  assert.equal(refFromSearch("?ref=pixl7k2q"), "PIXL7K2Q");
  assert.equal(refFromSearch("?utm_source=x&ref=PIXL7K2Q&y=1"), "PIXL7K2Q");
  assert.equal(refFromSearch("?ref=%3Cscript%3E"), null);
  assert.equal(refFromSearch("?ref="), null);
  assert.equal(refFromSearch("?ref=a"), null);
  assert.equal(refFromSearch(""), null);
  assert.equal(normalizeRef(" ab-12 "), "AB-12");
  assert.equal(normalizeRef(null), null);
  assert.equal(normalizeRef("x".repeat(25)), null);
});

test("the first code kept for the visit wins, and storage that throws is harmless", () => {
  const s = store();
  assert.equal(keepRef(s, "first1"), "FIRST1");
  assert.equal(keepRef(s, "second"), "FIRST1");
  assert.equal(s.data[REF_STORAGE_KEY], "FIRST1");
  assert.equal(keptRef(s), "FIRST1");
  assert.equal(keepRef(store(), "<bad>"), null);
  assert.equal(keepRef(null, "FIRST1"), null);
  const broken = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
  assert.equal(keptRef(broken), null);
  assert.equal(keepRef(broken, "FIRST1"), null);
});

test("links to the dashboard carry the code; other links are left alone", () => {
  assert.equal(withRef(`${APP}/login`, "PIXL7K2Q", APP), `${APP}/login?ref=PIXL7K2Q`);
  assert.equal(withRef(`${APP}/login?src=exclusive`, "PIXL7K2Q", APP), `${APP}/login?src=exclusive&ref=PIXL7K2Q`);
  assert.equal(withRef(`${APP}/dashboard`, "PIXL7K2Q", APP), `${APP}/dashboard?ref=PIXL7K2Q`);
  // Already carries one: kept as it is.
  assert.equal(withRef(`${APP}/login?ref=OTHER1`, "PIXL7K2Q", APP), `${APP}/login?ref=OTHER1`);
  // Not the dashboard.
  assert.equal(withRef("https://www.vyavasth.in/pricing", "PIXL7K2Q", APP), "https://www.vyavasth.in/pricing");
  assert.equal(withRef("https://wa.me/91999", "PIXL7K2Q", APP), "https://wa.me/91999");
  assert.equal(withRef("mailto:hello@vyavasth.in", "PIXL7K2Q", APP), "mailto:hello@vyavasth.in");
  assert.equal(withRef("/pricing", "PIXL7K2Q", APP), "/pricing", "a site-relative link is the website's, not the dashboard's");
  // No code: nothing changes.
  assert.equal(withRef(`${APP}/login`, null, APP), `${APP}/login`);
});

test("offers are hidden for a signed in browser, an offers-off one, or a referred visit, and shown otherwise", () => {
  assert.equal(offersHidden({ signedIn: false, noOffers: false, ref: null }), false);
  assert.equal(offersHidden({ signedIn: true, noOffers: false, ref: null }), true);
  assert.equal(offersHidden({ signedIn: false, noOffers: true, ref: null }), true);
  assert.equal(offersHidden({ signedIn: false, noOffers: false, ref: "PIXL7K2Q" }), true);
  assert.equal(offersHidden({ signedIn: true, noOffers: true, ref: "PIXL7K2Q" }), true);
});
