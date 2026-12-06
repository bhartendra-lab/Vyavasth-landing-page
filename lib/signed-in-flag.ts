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

export function hasSignedInFlag(cookies: string, appHostname: string): boolean {
  return cookies.split("; ").includes(`${signedInFlagName(appHostname)}=1`);
}

/**
 * Run inline before the page paints: marks <html data-signed-in> so CSS
 * (globals.css) keeps the server-rendered offer strip from flashing up while
 * the page loads.
 */
export const SIGNED_IN_BOOTSTRAP_SCRIPT = `if(document.cookie.split("; ").indexOf(${JSON.stringify(`${signedInFlagName(APP_HOSTNAME)}=1`)})>-1)document.documentElement.setAttribute("data-signed-in","")`;
