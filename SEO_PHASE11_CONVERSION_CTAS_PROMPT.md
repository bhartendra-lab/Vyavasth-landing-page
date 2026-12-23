# Phase 11: conversion CTAs and click tracking (compare pages, blog posts, home hero)

You are working in the Vyavasth marketing site (Next.js App Router, OpenNext on Cloudflare).
Goal: a studio that lands from a Google ad or a search (often right after a demo call) should
see one clear next step on every page and be able to act in one tap. Every click must be
tracked so Google Ads can learn from it.

## Rules (read first)
- Do NOT run a dev server. Do NOT push. Commit on the current branch only if asked.
- No em dashes anywhere in copy or comments you add.
- Competitor tone (owner's standing rule): never say a competitor is better or praise its
  extras. A feature Vyavasth lacks is "built for a use case Vyavasth does not serve yet",
  never a gap. Lead with what Vyavasth does best. Stay factual, no made-up claims.
- Nothing is free at signup any more (see lib/pricing-display.ts). Do NOT write
  "free event", "free trial" or "first event free". Offers only ever come from lib/promo.ts
  (the coupons API). The per-event price must be read from the existing plans data
  (lib/plans.ts / lib/pricing-display.ts), never hard coded as "399".
- Reuse what exists: whatsappUrl() in lib/site-legal.ts, LOGIN_URL in lib/app-url.ts,
  trackEvent() in lib/analytics.ts, TrackedLink in components/TrackedLink.tsx, and the
  YouTube embed component from Phase 9.
- LOGIN_URL is also the sign-up page (see EXCLUSIVE_CLAIM_URL in lib/exclusive-offer.ts,
  which tags it with ?src=). Tag every new sign-up link the same way.

## 1. One shared component: components/ConversionCta.tsx
Server compatible (client island only where a click handler is needed).
Props:
- `pageType`: "compare" | "price_post" | "blog" | "feature"
- `pageSlug`: string
- `placement`: "top" | "inline" | "end"
- `competitor?`: { name: string; slug: string }
Renders:
- A short headline:
  - with competitor: "Switching from {name}? Bring your next event to Vyavasth."
  - without: "Deliver your next wedding on Vyavasth."
- One line under it, built from real data: "{price} per event, every feature included." where
  {price} is the GST-exclusive per-event price formatted the way the pricing page formats it.
  If an offer from lib/promo.ts is live, show its own headline instead of inventing one.
- Primary button: "Start your next event" linking to
  `${LOGIN_URL}?src=${pageType}_${pageSlug}_${placement}` (slug trimmed to keep it short).
  Under it, small text: "New here? This also creates your studio account."
- Secondary button: "Chat on WhatsApp" using whatsappUrl() with a page-specific prefill:
  - compare / price_post with competitor: "Hi, I found you on Google. I am comparing Vyavasth with {name}."
  - blog: "Hi, I read your post: {post title}"
  - feature: "Hi, I want to know more about {feature name}"
- Optional `video` prop (YouTube id + title) that renders the Phase 9 lazy embed below the
  buttons. Default for compare and price posts: album selection demo `_CI7dCjtYBQ`.
Tracking (keep the existing event names so current GTM triggers keep working):
- Primary click: trackEvent("cta_click", { location: placement, cta: "signup", page_type, page_slug, competitor })
- WhatsApp click: trackEvent("contact_click", { method: "whatsapp", location: placement, page_type, page_slug, competitor })
Put the prefill text and the src tag in small pure functions in lib/conversion-cta.ts with
unit tests (lib/conversion-cta.test.ts), matching the style of the existing *.test.ts files.

## 2. Compare pages: app/compare/[slug]/page.tsx
- Hero: replace the current actions (WhatsApp primary, pricing secondary) with
  <ConversionCta pageType="compare" placement="top" competitor={...} /> so sign-up is primary
  and WhatsApp secondary. Keep the H1, the "checked on" line and the verdict as they are.
- Show the demo video right under the hero actions.
- End of page: <ConversionCta placement="end" ... /> replacing the plain WhatsApp link block
  if there is one (around line 310 today), without removing the footer links.
- The compare hub (app/compare/page.tsx): one ConversionCta (no competitor) at the end.

## 3. Blog posts: app/blog/[slug]/page.tsx and scripts/build-blog.mjs
- Add optional frontmatter `competitor: kwikpic` (slug from lib/compare-data.ts COMPETITORS).
  Set it on the competitor price posts (kwikpic-price-plans-india, fotoowl-price-india,
  camtom-price-plans, photon-weddifly-price) and on any post whose main subject is one competitor.
  Posts with `competitor` use pageType "price_post" and the "Switching from" headline.
- Inline CTA: support a `{{cta}}` shortcode in build-blog.mjs. If a post has no shortcode,
  insert the inline CTA automatically just before the second H2 (so it sits after the short
  answer and the first section). Never insert inside a table, list or FAQ block.
- End CTA: replace the current "Deliver your next wedding on Vyavasth." block (around line 200)
  with <ConversionCta placement="end" ... />, keeping the "See features" link next to it.
- Regenerate lib/blog/posts.generated.ts with `node scripts/build-blog.mjs`.

## 4. Home hero and closing band: components/home/Hero.tsx, components/CtaSection.tsx, lib/promo.ts
- Do not change the offer logic or labels in lib/promo.ts.
- Add the src tag to the main CTA href (hero_bulk, hero_claim, closing_bulk, etc.) without
  breaking the existing promo.test.ts expectations (update tests only where the href changes).
- When the main CTA goes to LOGIN_URL, add the same small line under it:
  "New here? This also creates your studio account."

## 5. Feature pages (app/features/*)
- One ConversionCta (pageType "feature", placement "end") per feature page, using the
  page's own YouTube video when Phase 9 gave it one.

## 6. Checks before you finish
- node_modules/.bin/tsc --noEmit
- npm test (all existing tests plus the new ones pass)
- node scripts/build-blog.mjs runs clean
- grep the diff for "free" and for the em dash character; neither may appear in new copy.
- List every page that now shows a ConversionCta and the src tag each placement produces.

## Not in code (already done on 24 Dec, do not redo)
- GA4: the existing GTM event `whatsapp_click` (fires on WhatsApp link clicks) is marked as a
  key event. Do NOT also mark `contact_click` as a key event, or one tap counts twice.
- Google Ads: `whatsapp_click` is imported as "Vyavasth Web (web) whatsapp_click", category
  Contacts, SECONDARY action. Keep the new WhatsApp buttons as real wa.me links so this GTM
  trigger keeps catching them; the contact_click dataLayer push is for reporting detail only.
- Still to check: GA4 cross-domain linking covers vyavasth.in and deliver.vyavasth.in so a
  sign-up after an ad click keeps its gclid.
