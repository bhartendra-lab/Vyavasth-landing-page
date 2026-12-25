# Phase 12: "Wedding QR photo delivery software" page and Hinglish FAQ lines

You are working in the Vyavasth marketing site (Next.js App Router, OpenNext on Cloudflare).

Why: for "wedding qr delivery software" and "wedding qr delivery software ai", Google's AI
Overview lists about ten Indian tools with a one-line spec each, and Vyavasth is not among them.
For "wedding qr delivery" it is listed, but only for its reusable QR standee. We have no page
that plainly says we are QR photo delivery software for studios. This phase adds that page, with
first lines that work as a spec, and adds a few FAQ lines in the words studios actually use.

## Rules (read first)
- Do NOT run a dev server. Do NOT push. Commit on the current branch only if asked.
- No em dashes anywhere in copy or comments you add.
- Competitor tone (owner's standing rule): never say a competitor is better or praise its extras.
  A feature Vyavasth lacks is "built for a use case Vyavasth does not serve yet", never a gap.
  Lead with what Vyavasth does best. Stay factual, no made-up claims.
- Never write "free event", "free trial" or "try free". Nothing is free at signup.
- Never hard code the price, the photo limit or the validity. Read them from the plans data the
  way app/compare/[slug]/page.tsx and the pricing page do. If the plans API fails, the sentence
  must still read correctly without figures.
- Event validity counts from the FIRST UPLOAD, never from creating or buying the event.
- Say "HD quality" and "4K quality", never bare "HD".
- Guests need no APP, but they DO sign in with WhatsApp number or Google. Never write "no login".
- No star ratings, review counts, accuracy percentages or speed claims.
- Do NOT add "Vyavastha" as an alternateName, keyword or synonym. app/layout.tsx and
  public/llms.txt deliberately state we are not connected to it. Leave both statements as they are.
- The SoftwareApplication structured data with the real price already exists in app/page.tsx.
  Do not duplicate it; refer to it by @id as the feature pages do.

## 1. New feature page (lib/feature-pages.ts)
Add one entry to FEATURE_PAGES so the route, sitemap, nav list and ConversionCta come for free.
Check that a sixth entry does not break the nav layout or any test that counts pages. If the nav
gets crowded, keep the page out of the nav dropdown but in /features, the sitemap and the footer.

- slug: "wedding-qr-photo-delivery-software"
- navLabel: "QR photo delivery"
- title (65 characters or fewer): "Wedding QR photo delivery software for studios | Vyavasth"
- metaDescription (110 to 155 characters): "Guests scan one QR, take a selfie and get
  their wedding photos. One reusable QR for your studio, album selection included. Pay per event."
- h1: "Wedding QR photo delivery software for studios"
- summary, first two sentences written as a spec that can be quoted alone:
  "Vyavasth is QR photo delivery software for wedding photography studios in India. Guests scan
  one QR code, take a selfie in their phone's browser and see only the photos they are in, with
  no app to install." Then the live price sentence built from plans data, in this shape:
  "It costs {price} + GST per event for up to {limit} photos, with album selection, face search
  and studio branding included."
  If FeaturePage fields are plain strings, add a small optional field (for example
  `showEventPrice: true`) and render the price sentence in app/features/[slug]/page.tsx from the
  plans data. Do not turn the other pages' fields into functions.
- steps (reuse facts already on the face search and live delivery pages):
  1. Create the event and get its link and QR
  2. Place the QR on the standee, invitation or family WhatsApp group
  3. Guests scan, sign in, take one selfie and see My Photos
  4. The couple picks album photos in the same gallery
- sections:
  - "One studio QR, printed once": the branded studio QR points at whichever wedding is live, so
    the same standee works all season. Use the existing figure /blog/img/access-sharing.jpg.
  - "What the studio gets in every event": bullets for face search, album selection with
    bride's side and groom's side filters, locating original files, watermark and logo on every
    screen, Google review prompt, per-event switches for face search and downloads.
  - "From scan to final album list": lead with this, it is our strongest point. QR delivery
    usually ends when guests get photos; here the couple's album selection happens in the same
    gallery and the studio locates the originals. Link to /features/album-selection.
  - "What to check before you choose QR delivery software": 5 neutral checks (what a guest must
    do after scanning, whether one QR can be reused, how long the gallery stays live and from
    when it is counted, whether the price includes GST, whether album selection is included),
    each with a one-line Vyavasth answer. Name no competitor here.
- youtube: { id: "7XEKSTewBLA", title: "Creating an event on Vyavasth", uploadDate: "2026-12-01",
  caption: "Creating an event, from names and dates to the gallery link and QR." }
- quote: reuse an existing real quote constant. Do not write a new one.
- faqs (5 or 6), including:
  - "What is wedding QR photo delivery software?"
  - "Do guests need an app or a login?" (no app; they sign in with WhatsApp number or Google)
  - "Can I use the same QR for every wedding?"
  - "Can the couple select album photos from the same QR gallery?"
  - "QR wali photo delivery kaise kaam karti hai?" answered in simple Hinglish, 2 to 3 sentences
- compare: ["vyavasth-vs-kwikpic", "vyavasth-vs-fotoowl", "vyavasth-vs-samaro", "vyavasth-vs-facesnap"]
- related: ["face-search-photo-sharing", "album-selection", "live-photo-delivery"]
- whatsappText: "Hi, I want to know about QR photo delivery on Vyavasth"

## 2. Keep it from competing with our own pages
- /features/face-search-photo-sharing stays about the guest's selfie search. Do not retitle it.
- /blog/qr-code-for-wedding-photos stays the how-to for placing a QR. Do not retitle it.
- Add one contextual link to the new page from each of those two, from
  /blog/how-to-share-wedding-photos-with-all-guests and from
  /blog/best-photo-sharing-apps-for-weddings-india, using the anchor text "wedding QR photo
  delivery software" or a natural variation. Set `updated` on posts whose text changes.

## 3. Hinglish FAQ lines on existing pages
Roman script, simple words, true facts only. One new FAQ each:
- face-search-photo-sharing: "Face scan se photo kaise milti hai?"
- album-selection: "Album ke liye photo selection online kaise karein?"
Keep the existing FAQs. Make sure the FAQ structured data picks up the new entries, if the page
emits any.

## 4. llms.txt
Under "Product", add one line: QR photo delivery, one reusable studio QR that points at the
current wedding, linking to the new page. Change nothing else in that file.

## 5. Checks before you finish
- node_modules/.bin/tsc --noEmit
- npm test (update tests only where they count or list feature pages)
- node scripts/build-blog.mjs runs clean
- grep the diff for: the em dash character, "free", "no login", "Vyavastha", a hard coded 399.
  None may appear in new copy.
- Report the final title and description lengths and the rendered first paragraph.
