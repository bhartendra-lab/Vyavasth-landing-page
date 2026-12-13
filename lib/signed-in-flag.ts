// lib/signed-in-flag.ts — is this browser signed in to the delivery web app?
// The app (delivery repo, lib/signed-in-flag.ts, which sets and removes the
// cookie) shares a "1" on vyavasth.in; the session itself never leaves the
// app's own host. Same names in both repos.

import { APP_URL } from "./app-url.ts";

export const APP_HOSTNAME = new URL(APP_URL).hostname;

/** Dev has its own name: both environments share the vyavasth.in domain. */
export function signedInFlagName(appHostname: string): string {
  return appHostname === "dev.deliver.vyavasth.in" ? "vy_signed_in_dev" : "vy_signed_in";
}

/** The domain the flag is shared on; none off vyavasth.in (local, preview), where it stays on the host. */
export function signedInFlagDomain(appHostname: string): string | undefined {
  return appHostname.endsWith(".vyavasth.in") ? "vyavasth.in" : undefined;
}

export function hasSignedInFlag(cookies: string, appHostname: string): boolean {
  return cookies.split("; ").includes(`${signedInFlagName(appHostname)}=1`);
}

/* ── "Offers off": the second flag ─────────────────────────────────────────
 * Set once the dashboard learns this studio is an existing customer or was
 * referred (company.offer_audience), so neither the website's banner and
 * pop-up nor the login page's slides ever offer it a free first event.
 * Unlike the signed-in flag it is NOT removed on sign-out: a customer who
 * signs out must still see no offers. It is never cleared: a studio does not go
 * back to being new. Same names and rules in both repos' lib/signed-in-flag.ts. */

/** One year: renewed every time the dashboard sets it. */
export const NO_OFFERS_FLAG_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

/** Dev has its own name, as the signed-in flag does. */
export function noOffersFlagName(appHostname: string): string {
  return appHostname === "dev.deliver.vyavasth.in" ? "vy_no_offers_dev" : "vy_no_offers";
}

/** The Set-Cookie / document.cookie value: "1", on vyavasth.in exactly as the signed-in flag is, for a year. */
export function noOffersFlagCookie(appHostname: string, secure: boolean): string {
  const domain = signedInFlagDomain(appHostname);
  return `${noOffersFlagName(appHostname)}=1; Max-Age=${NO_OFFERS_FLAG_MAX_AGE_SECONDS}; Path=/;${domain ? ` Domain=${domain};` : ""} SameSite=Lax${secure ? "; Secure" : ""}`;
}

export function hasNoOffersFlag(cookies: string, appHostname: string): boolean {
  return cookies.split("; ").includes(`${noOffersFlagName(appHostname)}=1`);
}

/* ── Which offers: set by the web dashboard ─────────────────────────────────
 * The codes of the offers the signed-in studio may be shown (its
 * company.offer_codes), shared on vyavasth.in by the dashboard's
 * lib/signed-in-flag.ts, URI-encoded and comma separated. Kept after sign-out.
 * Same names in both repos. */

/** Dev has its own name, as the other flags do. */
export function offerCodesFlagName(appHostname: string): string {
  return appHostname === "dev.deliver.vyavasth.in" ? "vy_offer_codes_dev" : "vy_offer_codes";
}

/** The codes the cookie holds (possibly none), or null when this browser has no such cookie. */
export function readOfferCodesFlag(cookies: string, appHostname: string): string[] | null {
  const prefix = `${offerCodesFlagName(appHostname)}=`;
  const entry = cookies.split("; ").find((part) => part.startsWith(prefix));
  if (entry == null) return null;
  const value = entry.slice(prefix.length);
  if (!value) return [];
  return value
    .split(",")
    .map((part) => {
      try {
        return decodeURIComponent(part).trim().toUpperCase();
      } catch {
        return "";
      }
    })
    .filter(Boolean);
}

/**
 * Run inline before the page paints: marks <html> so CSS (globals.css) keeps
 * the server-rendered offer strip from flashing up while the page loads.
 *  - data-signed-in: the signed-in flag is present (as before).
 *  - data-no-offers: the offers-off flag is present, or this visit came with a
 *    ?ref= referral, or one was kept earlier in this visit (sessionStorage).
 * Each check is on its own so one failing (blocked storage) never skips the other.
 */
export function offersBootstrapScript(appHostname: string): string {
  const signedIn = JSON.stringify(`${signedInFlagName(appHostname)}=1`);
  const noOffers = JSON.stringify(`${noOffersFlagName(appHostname)}=1`);
  return (
    `(function(){var d=document.documentElement,c=document.cookie.split("; ");` +
    `if(c.indexOf(${signedIn})>-1)d.setAttribute("data-signed-in","");` +
    `var h=c.indexOf(${noOffers})>-1||/[?&]ref=[A-Za-z0-9+_-]{2,24}(&|$)/.test(location.search);` +
    `if(!h)try{h=!!sessionStorage.getItem("vy_ref")}catch(e){}` +
    `if(h)d.setAttribute("data-no-offers","")})()`
  );
}

export const SIGNED_IN_BOOTSTRAP_SCRIPT = offersBootstrapScript(APP_HOSTNAME);
