# Launch prompt, 25 Dec 2026: login page, homepage text, QR page, studio details step

You are working in two repos, both on this Mac, both on branch `abhishek`:

- WEBSITE: `~/Documents/Vyavasth-landing-page` (vyavasth.in)
- APP: `~/Documents/delivery-promotional-page`, code in `frontend/` (deliver.vyavasth.in)

Do Parts 0 to 5 in order, without stopping between them. If one part is blocked, leave it
uncommitted, carry on with the parts that do not depend on it, and say so in the final report.

## Rules for every part
- Allowed: commit on `abhishek` and `git push origin abhishek`, in both repos.
- Not allowed: pushing to or merging into `main`, deploying, force pushing, rebasing pushed
  commits, `git reset --hard`, changing git config. Bharat merges to main and deploys.
- Do NOT run a dev server. Check with type checks, tests and lint.
- Never use `git add -A` or `git add .`. Stage only files named here or changed by you.
  Never commit `.claude/settings.local.json`, any .env file, or anything unrelated.
- Use the project's own checks. Do not weaken, skip or delete a test to make it pass.
- No em dashes in any copy, comment or commit message.
- Never write "free event", "free trial" or "try free" in new copy.
- Say "HD quality" and "4K quality", never bare "HD". No invented numbers or claims.
- Never say a competitor is better or praise its extras.
- WhatsApp number is +91 92039 57989, calling number is +91 75810 72329. Do not change either.
- These are small tweaks to existing pages. Do not rebuild a page or change its look.
- Read each repo's CLAUDE.md first. In APP, run `graphify update .` after code edits if graphify
  is installed; do not commit graphify output unless that repo already tracks it.

## Part 0. Check the starting point
1. In both repos: `git branch --show-current` must print `abhishek`. Run `git fetch origin`.
2. WEBSITE `git status` should show only: `components/home/Hero.tsx`,
   `components/home/Hero.module.css`, `SEO_PHASE12_QR_DELIVERY_SOFTWARE_PROMPT.md`, this file, and
   `.claude/settings.local.json`. APP should be clean, with commit 7dab8ff
   ("feat(login): say who it is for...") on top or in its history.
   If there are other changes, leave them alone and report them.
3. APP: delete two leftover empty files, if present:
   `.git/stale-HEAD-lock-*` and `.git/stale-maintenance-lock-*`. Delete nothing else in `.git`.
4. In both repos, if `origin/main` or `origin/abhishek` has commits this branch lacks, merge them
   in with a normal merge. On WEBSITE commit Part 2 first if the merge needs a clean tree.
   If there is a conflict you cannot resolve with certainty, run `git merge --abort` and report it.

## Part 1. APP: login page (already built and approved)
The owner has approved this design. Do not change how it looks or what it says.
1. Run in `frontend/`: `node_modules/.bin/tsc --noEmit`, `npm test`, and eslint on
   `app/(dashboard)/login/page.tsx` and `components/billing/TierLadder.tsx`.
2. Read `MobileOfferStrip` and the phone form once for real bugs only: no offer, the bulk offer,
   an exclusive offer, a referral visitor, and an incomplete number. Fix only a real bug, in its
   own commit, and explain it in the report.

## Part 2. WEBSITE: homepage text (already written)
1. Run `node_modules/.bin/tsc --noEmit` and `npm test`.
2. The h1 "Deliver more. This wedding season." is locked. Leave it.
3. Commit only the two Hero files: `copy(home): say it is for photography studios, steps describe the guest`

## Part 3. WEBSITE: QR photo delivery page
Follow `SEO_PHASE12_QR_DELIVERY_SOFTWARE_PROMPT.md` fully. This prompt replaces only its
"commit only if asked" and "do NOT push" lines. Run every check at its end.
Commit: `feat(seo): wedding QR photo delivery software page, Hinglish FAQs`
Include that prompt file and this one in the commit, as earlier phase prompts are tracked.

## Part 4. APP: studio details step
Why: from 26 Nov to 23 Dec, 391 people signed up and 100 (26%) left before finishing this step.
The owner says many are guests or other businesses who leave when asked for a studio name or city.
Goal: a real studio finishes faster, and a wrong visitor understands at once.
Files: `components/onboarding/StudioDetailsStep.tsx`, and `app/(dashboard)/onboarding/page.tsx`
only for tracking.

Copy and layout:
1. Remove the small uppercase "Set up your studio" line above the heading.
2. Heading: "Set up your photography studio".
3. Line under it when the number is already verified: "Two details and you are in."
   When `needsNumber` is true: "Your studio name, city and WhatsApp number." Then, as its helper
   text under the number field, keep the fact that delivery notifications and client replies go
   to that number.
4. At the bottom, below the button, one quiet centred line in the same style as the login page:
   "Wedding guest? Open your photographer's link."
5. "How did you hear about us" stays, optional, with every option and its saved value unchanged.
   Move it below the required fields if it is not there already.
6. Keep the referral code behaviour exactly as it is.

Button:
7. The submit button must not look switched off while fields are empty. Keep it disabled only
   while submitting. When tapped with something missing, show a short message under each missing
   field and move focus to the first one: "Enter your studio name.", "Enter your city.",
   "Choose your state.", "Enter your full WhatsApp number." Link messages to fields with
   aria-invalid and aria-describedby, and clear each message when its field changes.
   Browser `required` popups must not appear in place of these (use noValidate on the form).
   Never send a request while something required is missing.

Do not change: what is sent to the server, which fields are required, the state question rule,
the Studio Terms wording or box, the code step, or where the studio goes afterwards.

Tracking, so we can see where people leave:
8. Send `onboarding_step_viewed` with `{ step: "studio_details" }` once when the step is ready,
   and with `{ step: "whatsapp_verified" }` once when the code step opens. Guard against double
   sending on re-render. Keep `sign_up`, `onboarding_step_completed` and `onboarding_complete`
   exactly as they are. Send no studio name, city, phone number or typed text.

Put the missing-field logic in a small pure function in `lib/` with tests. Run tsc, npm test,
eslint on changed files, and `npm run lint:design` (compare with the count before your change; add
no new violations). Use existing design tokens and components.
Commit separately so it can be undone alone:
`feat(onboarding): clearer studio details step, say what is missing, track where people leave`

## Part 5. Push and report
1. In each repo run the full checks once more, and check your own diff for the em dash character.
2. If all checks pass, `git push origin abhishek` in both repos. If a check fails, do not push that
   repo; report the exact failure. If the push is rejected, fetch, merge `origin/abhishek`, rerun
   the checks and try once more. Never force.
3. Confirm with `git status -sb` that each branch matches `origin/abhishek`.
4. Finish with a short report in simple English:
   - what was done in each part, with commit ids
   - what was not done and why
   - anything the owner should look at
   - a message ready to paste to Bharat: which branch to merge in each repo, the commit ids, that
     both should go live together, and what to check after deploy: login on a phone, one new
     sign-up through studio details, the homepage, and
     https://vyavasth.in/features/wedding-qr-photo-delivery-software
