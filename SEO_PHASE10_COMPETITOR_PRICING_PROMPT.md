# SEO Phase 10: competitor price searches, compare titles, album design list

Repo: `Vyavasth-landing-page`. Read `AGENTS.md` first. Run this after Phase 9 (or on its own; it does not touch the same files except `lib/blog/posts.generated.ts`, which is rebuilt).

## Why (Search Console, last 28 days to 20 Dec 2026)

Studios search for competitors' prices and we appear at position 7 to 8 with zero clicks, because our titles say "Vyavasth vs X" and they type "X price":

| Query | Impressions | Position |
|---|---|---|
| kwikpic | 176 | 6.6 |
| kwikpic subscription price | 104 | 7.8 |
| kwikpic pricing | 67 | 7.7 |
| kwikpic price | 65 | 8.5 |
| kwikpic plans / app charges / subscription | 37 | 6 to 8 |
| camtom price | 47 | 5.3 |
| photon weddifly (Keyword Planner, monthly searches) | 5,400 | not ranking |
| photo owl price in india / fotoowl pricing in india | 19 | 8.5 to 10 |
| /compare hub (all queries) | 1,025 | 7.5, CTR 0.8% |

And our best non-brand page is `album-design-software-for-photographers-india` (49 clicks, 1,177 impressions: "best album design software" position 5, "album design software" 8.2, "karizma album software price", "album design software for pc", "smart album price in india", "album xpress software price", "top 10 wedding album design software").

## Working rules

- Do NOT run the dev server or take screenshots. No new dependencies. Do not commit, push or deploy.
- No em dashes ("—") anywhere in visible text. No made-up numbers, quotes or facts. Every competitor fact must come from that company's own page; record the URL.
- **Competitor tone (owner's rule):** never say a competitor is better, cheaper overall, or praise its extras. Describe each competitor's plans and limits factually. A feature Vyavasth does not have is described as built for a different use case, never as our gap. Lead every post's conclusion with what Vyavasth does best. Camtom: describe only its plans and its order management / CRM features, not its AI or gallery features.
- Blog post format: copy the frontmatter shape of `content/blog/pay-per-event-photo-sharing-price-india.md` (title, seoTitle, description 110 to 160 characters, date, author, category). seoTitle plus " | Vyavasth" should stay within 65 characters.
- Share image for each new post: `python3 ai-tasks/tools/og.py "Title" "Category" public/blog/og/{slug}.png ai-tasks/tools/template.png`.
- Rebuild with `node scripts/build-blog.mjs` after content changes.

## 1. Verify prices first

Open each pricing page and re-read the prices. If a page cannot be read (some are rendered by JavaScript), use the values below and say so in your reply. Values as read on 21 November 2026, opened from India:

**Kwikpic** (https://www.kwikpic.in/landing/pricing). All plans 360 days validity, unlimited events, guests and face recognition, quarterly or annual billing. Photographer plans, per year plus GST (struck-out price in brackets): Basic ₹3,490 (₹5,050), store 20,000 photos, reuse up to 40,000, 1 GB video; Basic Plus ₹4,990 (₹7,200), 50,000 / 100,000; Standard ₹7,490 (₹10,800), 100,000 / 200,000, client favourites, portfolio website, watermark extra ₹1,000; Essential Lite ₹11,990 (₹17,250), 150,000 / 300,000, watermarks; Essential ₹14,990 (₹21,600), 200,000 / 400,000; Essential Ultra ₹21,990 (₹31,650), 300,000 / 600,000; Premium ₹28,990 (₹41,750), 500,000 uploads in total, instant upload from camera or folder, flipbook album; Premium Max ₹37,990 (₹54,700), 500,000, reuse up to 1,000,000. Personal user plans, per year plus GST: Basic ₹790 (5,000 photos), Standard ₹1,490 (10,000), Essential ₹2,990 (30,000), Premium ₹4,990 (50,000). Free plan: up to 1,000 photos.

**FotoOwl** (https://fotoowl.ai/pricing). Monthly price billed yearly: Rider free (1,000 images); Skater Small ₹494 a month (50 GB); Skater ₹916 (100 GB); Biker ₹1,250 (500 GB active + 200 GB passive); Pilot ₹2,083 (1 TB active + 300 GB passive). Half-yearly and monthly billing also offered. GST not stated. One Beam (camera upload) user on paid plans.

**Camtom** (https://www.camtom.in/). Elite Photographer ₹1,299 a year; Professional + AI ₹1,999 a year. GST not stated. Order management features listed: quotations, billing, order booking and calendar, client and team management, payment records and receipts, expenses, order PDFs.

**Photon by Weddifly** (https://photonweddifly.com/plans, read 21 December 2026; made by Bhagat Photo Art, Patna; site built by Givni Pvt. Ltd.). GST not stated on the page. Prices as listed (struck-out price in brackets):
- Photo selection only (no AI face recognition, every project valid 6 months, unlimited customers and photo upload, RAW supported, invoice and quotation, WhatsApp notifications extra): Basic ₹249 a month; Bronze ₹599 a quarter; Silver ₹899 a half-year; Gold ₹1,399 a year.
- All Access ₹1,999 a year: unlimited galleries, photo selection, digital album with QR, AI face recognition, invoices. The page states: photos are stored only on the studio's own Google Drive (Photon cloud storage disabled), FTP camera transfer not included, video not supported, "slower processing than other plans", WhatsApp credits not included, one studio profile.
- AI face recognition: Ai-Basic ₹699 for 1 month (₹1,199); Ai-Silver ₹2,999 for 6 months (₹7,499); Ai-Gold ₹4,999 for 12 months (₹15,999). Unlimited projects, uploads, searches and guests; every project valid 6 months; 250 WhatsApp credits on first purchase.
- Digital album (flipbook): Basic from ₹199 (1 month), Premium from ₹899 (12 months), Platinum Lab Access from ₹1,998 (12 months).

**Vyavasth** (https://vyavasth.in/pricing, read it live): pay per event ₹399 + GST, up to 20,000 photo uploads, live 3 months, extend 3 / 6 / 12 months for ₹249 / ₹399 / ₹599 + GST; storage plans with GST included: 75 GB ₹7,499, 200 GB ₹12,999, 500 GB ₹20,999, 1 TB ₹29,999, 4 TB ₹54,999 a year. Every feature on every plan; pay per event delivers HD or 4K, storage plans add original quality.

## 2. Three price posts

Each post: a short answer at the top, a table of every plan with the price including 18% GST where the company says GST is extra ("GST not stated" otherwise), what each plan limits, how billing and renewal work, then "If you deliver a few events a season" with Vyavasth's pay per event worked example, then FAQs written as the queries above. Link to the matching `/compare/vyavasth-vs-{slug}` page and to `/blog/pay-per-event-photo-sharing-price-india`.

| Slug | Title | seoTitle | Target queries |
|---|---|---|---|
| `kwikpic-price-plans-india` | Kwikpic price in 2026: every plan, with GST, explained | Kwikpic price 2026: every plan with GST | kwikpic price, kwikpic pricing, kwikpic subscription price, kwikpic plans, kwikpic app charges |
| `fotoowl-price-india` | FotoOwl price in India (2026): plans, storage and GST | FotoOwl price in India 2026: all plans | photo owl price in india, fotoowl pricing in india |
| `photon-weddifly-price` | Photon by Weddifly price in 2026: every plan explained | Photon Weddifly price 2026: all plans | photon weddifly, photon weddifly price, weddifly photo selection, photon app |
| `camtom-price-plans` | Camtom price in 2026: plans and what each includes | Camtom price 2026: plans explained | camtom price |

Kwikpic post specifics: explain photo counting (store N, reuse up to 2N in the 360 days), show what one 20,000-photo wedding costs on Kwikpic Basic (₹4,118 with GST, 360 days) next to Vyavasth (₹399 + ₹599 = ₹998 + GST = ₹1,178 for 15 months). Note the struck-out prices only as "listed against a higher struck-out price", nothing more.

Photon post specifics: it is sold as three separate products (photo selection, digital album, AI face recognition), so show what a studio pays to get selection plus face search for a year: Gold ₹1,399 + Ai-Gold ₹4,999 = ₹6,398 as listed, or All Access ₹1,999 with the conditions the page lists (own Google Drive storage, no FTP, no video, slower processing). Link to `/blog/google-drive-for-wedding-photos` where Google Drive storage comes up. Then Vyavasth: face search, live delivery and album selection with collections in one product, from ₹399 + GST per event or ₹7,499 a year with GST for 75 GB. Photon searches are 5,400 a month and it is the only competitor term converting in our Google Ads, so this post matters most.

Author: `abhishek`. Category: `studio-business`. Date: today.

## 3. Compare pages lead with the price

In `lib/compare-data.ts`:
- Change `vsTitle` to `(n) => \`${n} price 2026 vs Vyavasth: plans and GST\``. Check every resulting title is 65 characters or fewer.
- Rewrite each competitor's `metaDescription` to start with its entry price as listed, for example "Kwikpic plans start at ₹3,490 a year plus GST for 20,000 photos. Compare every plan with GST, album selection and pay per event at ₹399." (110 to 155 characters, facts only from section 1 or the existing data).
- Add a link from each compare page to its price post where one exists (a short line under the pricing table: "Every Kwikpic plan explained").

Add Photon as a full competitor in `COMPETITORS` (slug `vyavasth-vs-photon-weddifly`, name `Photon by Weddifly`, source https://photonweddifly.com/plans), following the shape and tone of the existing entries: plans from the Photon data above (`gstIncluded: null`), pricing note, rows (how you pay, face search, album selection, originals for the editor, upload during the event, where photos are stored, video, Google reviews from the gallery), `vyavasthIsBetterAt`, `chooseVyavasthIf`, FAQs ("Photon Weddifly price", "Does Photon Weddifly have face recognition?", "Where does Photon store photos?"). Rows where Vyavasth has nothing to offer are left out. Also add it to the /compare hub table, the footer Compare column and `public/llms.txt` if competitors are listed there. Update `CHECKED_ON` only for this entry's facts if the data model allows a per-competitor date; otherwise mention the date in its pricing note.

In `lib/page-meta.ts`, the `compare` entry:
- title: `Photo sharing app prices in India 2026: Kwikpic, FotoOwl and more`
- description: 110 to 155 characters naming Kwikpic, FotoOwl, Samaro, PicPapaya and FaceSnap and saying every price is shown with GST.

Update the existing tests if they assert old titles; add one that every compare title is at most 65 characters.

## 4. Album design list: from 4 tools to 8 to 10

Rewrite `content/blog/album-design-software-for-photographers-india.md` in place (same slug, add `updated:` today, keep the date):
- Title: "Best album design software for photographers in India (2026): {N} options", where N is the number you actually researched. No padding.
- Keep Karizma, DgFlick Album Xpress, SmartAlbums and Fundy Designer, and re-check their prices. Add tools Indian studios use for albums, for example Adobe Photoshop (Photography plan price in India), Lightroom Classic's Book module, Album DS, Canva, Affinity Publisher or Adobe InDesign, plus any Indian album software you find with a real website and price. Only include a tool if its own site confirms it designs albums or photo books.
- Answer the searches listed in "Why": price in rupees where published (SmartAlbums, Album Xpress, Karizma), "for PC" (Windows support for each), free options, automatic or AI layouts.
- Side-by-side table: tool, made for, price as listed (rupees, or US$ as listed), licence (yearly, monthly, one-time), Windows/Mac, automatic layouts yes/no.
- Keep the section on why selection must be final before design, linking to `/features/album-selection`, `/blog/how-to-select-photos-for-wedding-album` and `/blog/find-raw-files-from-client-selection`.
- FAQs: "best album design software", "album design software for PC", "free wedding album design software", "Karizma album software price", "SmartAlbums price in India".
- Regenerate its share image with the new title.

## Verification (short output)

1. `npx tsc --noEmit 2>&1 | tail -20`
2. `npm test 2>&1 | grep -E "^# (pass|fail)"`
3. `npm run build 2>&1 | grep -E "Error|compare|blog" | head -10`
4. `grep -rn "—" content/blog lib/compare-data.ts lib/page-meta.ts | head` prints nothing.
5. `node scripts/build-blog.mjs` reports 31 posts.

## Reply with

- Changed and new files.
- For every price: the value you used and whether you read it live today or kept the 21 November value.
- **Every number you estimated or could not confirm, as a separate list**, so the owner can check it.
- The outputs of the verification steps.
