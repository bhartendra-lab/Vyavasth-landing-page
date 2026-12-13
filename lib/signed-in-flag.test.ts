import { test } from "node:test";
import assert from "node:assert/strict";
import { hasSignedInFlag } from "./signed-in-flag.ts";

test("each environment reads only its own flag", () => {
  assert.equal(hasSignedInFlag("a=b; vy_signed_in=1", "deliver.vyavasth.in"), true);
  assert.equal(hasSignedInFlag("vy_signed_in_dev=1", "dev.deliver.vyavasth.in"), true);
  assert.equal(hasSignedInFlag("vy_signed_in_dev=1", "deliver.vyavasth.in"), false);
  assert.equal(hasSignedInFlag("vy_signed_in=", "deliver.vyavasth.in"), false);
  assert.equal(hasSignedInFlag("", "localhost"), false);
});

import {
  NO_OFFERS_FLAG_MAX_AGE_SECONDS,
  hasNoOffersFlag,
  noOffersFlagCookie,
  noOffersFlagName,
  offersBootstrapScript,
  signedInFlagDomain,
} from "./signed-in-flag.ts";

test("the offers-off flag has its own name per environment and is read like the signed-in one", () => {
  assert.equal(noOffersFlagName("deliver.vyavasth.in"), "vy_no_offers");
  assert.equal(noOffersFlagName("dev.deliver.vyavasth.in"), "vy_no_offers_dev");
  assert.equal(hasNoOffersFlag("a=b; vy_no_offers=1", "deliver.vyavasth.in"), true);
  assert.equal(hasNoOffersFlag("vy_no_offers_dev=1", "deliver.vyavasth.in"), false);
  assert.equal(hasNoOffersFlag("vy_no_offers=", "deliver.vyavasth.in"), false);
  assert.equal(hasNoOffersFlag("vy_signed_in=1", "deliver.vyavasth.in"), false);
});

test("the offers-off cookie is 1, on vyavasth.in, for a year, Lax, Secure on https", () => {
  assert.equal(signedInFlagDomain("deliver.vyavasth.in"), "vyavasth.in");
  assert.equal(signedInFlagDomain("localhost"), undefined);
  assert.equal(NO_OFFERS_FLAG_MAX_AGE_SECONDS, 31536000);
  assert.equal(noOffersFlagCookie("deliver.vyavasth.in", true), "vy_no_offers=1; Max-Age=31536000; Path=/; Domain=vyavasth.in; SameSite=Lax; Secure");
  assert.equal(noOffersFlagCookie("dev.deliver.vyavasth.in", false), "vy_no_offers_dev=1; Max-Age=31536000; Path=/; Domain=vyavasth.in; SameSite=Lax");
  assert.equal(noOffersFlagCookie("localhost", false), "vy_no_offers=1; Max-Age=31536000; Path=/; SameSite=Lax");
});

/** Runs the bootstrap script against a fake page and returns the attributes it set on <html>. */
function bootstrap({ cookie = "", search = "", stored = null as string | null, storageThrows = false, host = "deliver.vyavasth.in" }) {
  const attrs: string[] = [];
  const document = { cookie, documentElement: { setAttribute: (name: string) => void attrs.push(name) } };
  const location = { search };
  const sessionStorage = {
    getItem: () => {
      if (storageThrows) throw new Error("blocked");
      return stored;
    },
  };
  new Function("document", "location", "sessionStorage", offersBootstrapScript(host))(document, location, sessionStorage);
  return attrs;
}

test("the bootstrap marks signed-in exactly as before", () => {
  assert.deepEqual(bootstrap({ cookie: "x=1; vy_signed_in=1" }), ["data-signed-in"]);
  assert.deepEqual(bootstrap({ cookie: "x=1" }), []);
  assert.deepEqual(bootstrap({ cookie: "vy_signed_in_dev=1", host: "dev.deliver.vyavasth.in" }), ["data-signed-in"]);
});

test("the bootstrap marks no-offers for the flag, a ?ref= visit or a kept code", () => {
  assert.deepEqual(bootstrap({ cookie: "vy_no_offers=1" }), ["data-no-offers"]);
  assert.deepEqual(bootstrap({ search: "?utm_source=x&ref=PIXL7K2Q" }), ["data-no-offers"]);
  assert.deepEqual(bootstrap({ search: "?ref=pixl7k2q&x=1" }), ["data-no-offers"]);
  assert.deepEqual(bootstrap({ stored: "PIXL7K2Q" }), ["data-no-offers"]);
  assert.deepEqual(bootstrap({ cookie: "vy_signed_in=1; vy_no_offers=1" }), ["data-signed-in", "data-no-offers"]);
});

test("the bootstrap leaves a plain visit alone and survives blocked storage", () => {
  assert.deepEqual(bootstrap({}), []);
  assert.deepEqual(bootstrap({ search: "?preref=1&reference=2" }), []);
  assert.deepEqual(bootstrap({ search: "?ref=" }), []);
  assert.deepEqual(bootstrap({ storageThrows: true }), []);
  assert.deepEqual(bootstrap({ cookie: "vy_signed_in=1", storageThrows: true }), ["data-signed-in"]);
});

test("the offer codes cookie reads as the dashboard writes it", async () => {
  const { offerCodesFlagName, readOfferCodesFlag } = await import("./signed-in-flag.ts");
  assert.equal(offerCodesFlagName("deliver.vyavasth.in"), "vy_offer_codes");
  assert.equal(offerCodesFlagName("dev.deliver.vyavasth.in"), "vy_offer_codes_dev");
  assert.deepEqual(readOfferCodesFlag("a=1; vy_offer_codes=TIER,%2B1", "deliver.vyavasth.in"), ["TIER", "+1"]);
  assert.deepEqual(readOfferCodesFlag("vy_offer_codes=", "deliver.vyavasth.in"), []);
  assert.equal(readOfferCodesFlag("vy_no_offers=1", "deliver.vyavasth.in"), null);
});
