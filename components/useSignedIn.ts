"use client";

import { useSyncExternalStore } from "react";
import { APP_HOSTNAME, hasSignedInFlag } from "@/lib/signed-in-flag";

// Cookies have no change event, so look again when the visitor comes back to
// this tab (after signing in or out in another one) or restores it with Back.
function subscribe(onChange: () => void) {
  window.addEventListener("focus", onChange);
  window.addEventListener("pageshow", onChange);
  return () => {
    window.removeEventListener("focus", onChange);
    window.removeEventListener("pageshow", onChange);
  };
}

export const readSignedIn = () => hasSignedInFlag(document.cookie, APP_HOSTNAME);

/** Is this browser signed in to the web app? The server never knows, so the HTML is the signed-out page and the browser corrects it. */
export function useSignedIn(): boolean {
  return useSyncExternalStore(subscribe, readSignedIn, () => false);
}
