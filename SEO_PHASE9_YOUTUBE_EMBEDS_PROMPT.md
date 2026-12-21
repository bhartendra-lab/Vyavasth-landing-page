# SEO Phase 9: YouTube embeds on feature pages and blog posts

Repo: `Vyavasth-landing-page`. Read `AGENTS.md` first.

Goal: show our YouTube demo videos on the pages they explain, as lazy-loaded iframes, with `VideoObject` JSON-LD so Google can show video results for these pages.

## Working rules

- Do NOT run the dev server, open a browser or take screenshots. No new dependencies. No em dashes in visible text. Do not commit, push or deploy.
- Keep `export const dynamic = "force-dynamic"` on dynamic routes.
- Read only: `middleware.ts` (if any), `app/robots.ts` (or wherever robots.txt is made), `scripts/build-blog.mjs`, `app/blog/[slug]/page.tsx`, `app/blog/blog.module.css`, `app/features/[slug]/page.tsx`, `app/features/feature.module.css`, `lib/feature-pages.ts` (types + the entries named below), `lib/feature-pages.test.ts`. Nothing else unless a build error needs it.

## 1. One embed, used everywhere

A responsive 16:9 box with a plain iframe:

```html
<figure class="video">
  <div class="video-frame">
    <iframe src="https://www.youtube-nocookie.com/embed/{id}?rel=0" title="{title}" loading="lazy"
      allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
  </div>
  <figcaption>{caption}</figcaption>
</figure>
```

- `.video-frame`: `position: relative; aspect-ratio: 16 / 9; border-radius` and border matching the existing figure/image frames; iframe `position:absolute; inset:0; width:100%; height:100%; border:0`.
- Same max width as the reading column. No autoplay.
- If a `Content-Security-Policy` exists anywhere (headers, middleware, next.config), allow `frame-src https://www.youtube-nocookie.com`. If none exists, add nothing.

## 2. Blog: a shortcode in markdown

In `scripts/build-blog.mjs`, before `marked.parse`, replace any line that is exactly

```
{{youtube ID | Title | YYYY-MM-DD | Caption}}
```

with the HTML above (escape attributes). Collect each one into the post's data as `videos: { id, title, uploadDate, caption }[]` in `posts.generated.ts`.

In `app/blog/[slug]/page.tsx`, add one `VideoObject` per video to the page's JSON-LD:
`name` = title, `description` = caption, `thumbnailUrl` = `https://i.ytimg.com/vi/{id}/hqdefault.jpg`, `uploadDate` = date, `embedUrl` = `https://www.youtube.com/embed/{id}`, `contentUrl` = `https://www.youtube.com/watch?v={id}`, `publisher` = `{ "@id": "https://vyavasth.in/#organization" }`.

## 3. Feature pages: a `youtube` field

New optional field in `lib/feature-pages.ts`:

```ts
/** Demo video on YouTube, shown as an embed after the steps. */
youtube?: { id: string; title: string; uploadDate: string; caption: string; alt?: { id: string; label: string } };
```

Render it as its own section right after the "How it works" steps: h2 "Watch it in action", the embed, and when `alt` exists a text link under it, for example "Watch in Hindi", to `https://www.youtube.com/watch?v={alt.id}`. Add a `VideoObject` to the page JSON-LD built the same way as in step 2 (do not change the existing `video` hero logic). Test: every `youtube.uploadDate` matches `/^\d{4}-\d{2}-\d{2}$/` and every id matches `/^[A-Za-z0-9_-]{11}$/`.

## 4. Fill the data

Feature pages (`lib/feature-pages.ts`):

| slug | youtube |
|---|---|
| `album-selection` | `{ id: "_CI7dCjtYBQ", title: "Album selection on Vyavasth", uploadDate: "2026-12-07", caption: "How couples and families select album photos in the Vyavasth gallery, and how the studio shortlists them.", alt: { id: "r2I-WlzH6LY", label: "Watch in Hindi" } }` |
| `live-photo-delivery` | `{ id: "eWUci5v03eY", title: "How to deliver your events on Vyavasth", uploadDate: "2026-12-10", caption: "Uploading an event and sharing the gallery with guests, step by step." }` |

Blog posts (add the shortcode line in the place given):

| post | shortcode | where |
|---|---|---|
| `how-to-select-photos-for-wedding-album.md` | `{{youtube _CI7dCjtYBQ \| Album selection on Vyavasth \| 2026-12-07 \| See the whole selection flow in under four minutes.}}` | at the start of "How studios can use this" |
| `why-album-selection-takes-months.md` | same as above | before the FAQ heading |
| `how-to-deliver-wedding-photos-to-clients-india.md` | `{{youtube eWUci5v03eY \| How to deliver your events on Vyavasth \| 2026-12-10 \| Uploading an event and sharing it with guests, step by step.}}` | before the FAQ heading |
| `same-day-photo-delivery-at-weddings.md` | same as the line above | before the FAQ heading |
| `qr-code-for-wedding-photos.md` | `{{youtube 7XEKSTewBLA \| Creating an event on Vyavasth \| 2026-12-01 \| Creating an event, from names and dates to the gallery link and QR.}}` | before the FAQ heading |

Then run `node scripts/build-blog.mjs`.

## 5. Keep dev.vyavasth.in out of Google

Google is showing `https://dev.vyavasth.in/blog/...` pages in results next to the real ones. Every response served on a host that starts with `dev.` must carry `X-Robots-Tag: noindex, nofollow`, and `robots.txt` on a `dev.` host must be `User-Agent: *` / `Disallow: /`. Do it by request host (middleware or the robots route), not by build env, so the same build behaves correctly on both hosts. Production (`vyavasth.in`) must be unchanged: add a test that proves the production robots output is the same as today.

## Verification (short output)

1. `npx tsc --noEmit 2>&1 | tail -20`
2. `npm test 2>&1 | grep -E "^# (pass|fail)"`
3. `npm run build 2>&1 | grep -E "Error|blog|features" | head -10`
4. `grep -c "youtube-nocookie" lib/blog/posts.generated.ts` prints 5.
5. `grep -rn "—" app/features app/blog scripts/build-blog.mjs | head` prints nothing.

Reply with the changed files and the outputs.
