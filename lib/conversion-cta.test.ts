import { test } from "node:test";
import assert from "node:assert/strict";
import { LOGIN_URL } from "./app-url.ts";
import { BLOG_POSTS } from "./blog/posts.generated.ts";
import { CTA_MARKER } from "./blog/index.ts";
import { COMPETITORS, competitorBySlug } from "./compare-data.ts";
import {
  ALBUM_SELECTION_DEMO,
  ctaHeadline,
  ctaOfferLine,
  ctaParams,
  ctaPriceLine,
  defaultCtaVideo,
  shortSlug,
  srcTag,
  whatsappPrefill,
  withSignupSrc,
} from "./conversion-cta.ts";
import type { Plan } from "./plans.ts";

const NOW = Date.UTC(2026, 11, 24);
const kwikpic = { name: "Kwikpic", slug: "vyavasth-vs-kwikpic" };
const event = (extra: Partial<Plan>): Plan => ({ _id: "e", service_type: "Event-based", event_unit_price: 123, ...extra });
const exclusive = { code: "X", valid_until: NOW + 1000, headline: "Exclusive headline", subline: null, cta_label: null, exclusive: true };
const bulk = {
  code: "TIER",
  audience: "event" as const,
  reward_type: "bonus_events" as const,
  bonus_tiers: [{ min_quantity: 5, bonus_events: 2 }],
  headline: "Bulk headline",
  valid_until: NOW + 1000,
};

test("srcTag: page type, short slug and placement", () => {
  assert.equal(srcTag("compare", "vyavasth-vs-kwikpic", "top"), "compare_kwikpic_top");
  assert.equal(srcTag("feature", "album-selection", "end"), "feature_album-selection_end");
  assert.equal(shortSlug("how-to-deliver-wedding-photos-to-clients-india"), "how-to-deliver-wedding");
  assert.equal(shortSlug("x".repeat(40)).length, 28);
});

test("srcTag: no two posts or compare pages share a tag", () => {
  for (const slugs of [BLOG_POSTS.map((p) => p.slug), COMPETITORS.map((c) => c.slug)]) {
    assert.equal(new Set(slugs.map(shortSlug)).size, slugs.length);
  }
});

test("withSignupSrc: tags the sign-up link and nothing else", () => {
  assert.equal(withSignupSrc(LOGIN_URL, "hero_bulk"), `${LOGIN_URL}?src=hero_bulk`);
  assert.equal(withSignupSrc("/pricing", "hero_pricing"), "/pricing");
});

test("ctaHeadline: names the competitor when there is one", () => {
  assert.equal(ctaHeadline(kwikpic), "Switching from Kwikpic? Bring your next event to Vyavasth.");
  assert.equal(ctaHeadline(), "Deliver your next wedding on Vyavasth.");
});

test("ctaPriceLine: the plan's own price, or no figure", () => {
  assert.equal(ctaPriceLine([event({ gst_inclusive: false })]), "₹123 + GST per event, every feature included.");
  assert.equal(ctaPriceLine([event({ gst_inclusive: true })]), "₹123 per event, every feature included.");
  assert.equal(ctaPriceLine([]), "Every feature included.");
});

test("ctaOfferLine: a live offer's own headline, the exclusive one first", () => {
  assert.equal(ctaOfferLine(exclusive, [bulk], NOW), "Exclusive headline");
  assert.equal(ctaOfferLine(null, [bulk], NOW), "Bulk headline");
  assert.equal(ctaOfferLine(null, [bulk], NOW, []), null, "a studio the offer is not for");
  assert.equal(ctaOfferLine({ ...exclusive, valid_until: NOW - 1 }, [], NOW), null);
  assert.equal(ctaOfferLine(null, null, NOW), null);
});

test("whatsappPrefill: says which page the visitor came from", () => {
  const comparing = "Hi, I found you on Google. I am comparing Vyavasth with Kwikpic.";
  assert.equal(whatsappPrefill("compare", { competitor: kwikpic }), comparing);
  assert.equal(whatsappPrefill("price_post", { competitor: kwikpic, topic: "Kwikpic price" }), comparing);
  assert.equal(whatsappPrefill("blog", { topic: "A post" }), "Hi, I read your post: A post");
  assert.equal(whatsappPrefill("feature", { topic: "Face search" }), "Hi, I want to know more about Face search");
  assert.ok(!whatsappPrefill("compare").includes("undefined"));
});

test("ctaParams: competitor only when there is one", () => {
  assert.deepEqual(ctaParams("compare", kwikpic.slug, "top", kwikpic), {
    location: "top",
    page_type: "compare",
    page_slug: "vyavasth-vs-kwikpic",
    competitor: "kwikpic",
  });
  assert.ok(!("competitor" in ctaParams("blog", "a", "end")));
});

test("defaultCtaVideo: the demo on compare pages and price posts, once per page", () => {
  assert.equal(defaultCtaVideo("compare", "top"), ALBUM_SELECTION_DEMO);
  assert.equal(defaultCtaVideo("price_post", "inline"), ALBUM_SELECTION_DEMO);
  assert.equal(defaultCtaVideo("compare", "end"), null);
  assert.equal(defaultCtaVideo("blog", "inline"), null);
});

test("every built post has one inline CTA, outside lists, tables and the FAQ", () => {
  for (const p of BLOG_POSTS) {
    const parts = p.html.split(CTA_MARKER);
    assert.equal(parts.length, 2, p.slug);
    for (const tag of ["ul", "ol", "table", "blockquote", "pre"]) {
      const open = parts[0].split(`<${tag}>`).length;
      assert.equal(open, parts[0].split(`</${tag}>`).length, `${p.slug}: inside <${tag}>`);
    }
    assert.ok(!parts[0].includes('id="frequently-asked-questions"'), p.slug);
  }
});

test("a post's competitor has a compare page", () => {
  const withCompetitor = BLOG_POSTS.filter((p) => p.competitor);
  assert.equal(withCompetitor.length, 4);
  for (const p of withCompetitor) {
    assert.equal(competitorBySlug(`vyavasth-vs-${p.competitor}`)?.pricePost, p.slug);
  }
});
