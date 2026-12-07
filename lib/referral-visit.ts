// lib/referral-visit.ts — a visitor who arrives with ?ref= (a studio's referral
// link). PURE: the browser parts (sessionStorage, the click listener) are in
// components/ReferralVisit.tsx and components/useSignedIn.ts.
//
// A referred visitor is never offered the free first event (its referrer would
// not be rewarded for a ₹0 first purchase), so the banner and pop-up stay off,
// and the "Log in / Get started" links carry the code on to the dashboard, which
// keeps it and attaches it in onboarding. The code is kept in sessionStorage
// (this visit only); the dashboard keeps it for 30 days.

/** The query parameter, and the sessionStorage key the code is kept under. */
export const REF_PARAM = "ref";
export const REF_STORAGE_KEY = "vy_ref";

/** Same pattern as the dashboard's lib/referral.ts, so a code kept here is one it accepts. */
const CODE_PATTERN = /^[A-Z0-9+_-]{2,24}$/;

/** A code as the backend stores it (trimmed, uppercased), or null when it cannot be one. */
export function normalizeRef(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const code = input.trim().toUpperCase();
  return CODE_PATTERN.test(code) ? code : null;
}

/** The code in a query string ("?ref=PIXL7K2Q"), or null. */
export function refFromSearch(search: string): string | null {
  try {
    return normalizeRef(new URLSearchParams(search).get(REF_PARAM));
  } catch {
    return null;
  }
}

type KeyValueStore = { getItem(key: string): string | null; setItem(key: string, value: string): void };

/** The code kept for this visit, or null. */
export function keptRef(store: KeyValueStore | null | undefined): string | null {
  try {
    return normalizeRef(store?.getItem(REF_STORAGE_KEY));
  } catch {
    return null;
  }
}

/** Keeps `raw` unless a code is already kept (first touch wins, as in the dashboard). Returns what is kept afterwards. */
export function keepRef(store: KeyValueStore | null | undefined, raw: unknown): string | null {
  const existing = keptRef(store);
  if (existing) return existing;
  const code = normalizeRef(raw);
  if (!code || !store) return null;
  try {
    store.setItem(REF_STORAGE_KEY, code);
    return code;
  } catch {
    return null;
  }
}

/**
 * `href` with ?ref= added when it points at the dashboard (`appOrigin`) and
 * carries no ref of its own; otherwise unchanged. Never touches a link to
 * anywhere else, an in-page link or a mailto.
 */
export function withRef(href: string, ref: string | null, appOrigin: string): string {
  if (!ref) return href;
  try {
    // Absolute links only: a relative one is the website's own page.
    const url = new URL(href);
    if (url.origin !== new URL(appOrigin).origin) return href;
    if (url.searchParams.has(REF_PARAM)) return href;
    url.searchParams.set(REF_PARAM, ref);
    return url.toString();
  } catch {
    return href;
  }
}

/**
 * Whether the website shows no offer to this browser: signed in to the
 * dashboard, told by the dashboard to show no offers (an existing customer, or
 * a referred studio), or arriving with a referral.
 */
export function offersHidden({ signedIn, noOffers, ref }: { signedIn: boolean; noOffers: boolean; ref: string | null }): boolean {
  return signedIn || noOffers || ref != null;
}
