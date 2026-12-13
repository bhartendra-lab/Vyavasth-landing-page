"use client";

import { useSyncExternalStore } from "react";
import { APP_HOSTNAME, hasNoOffersFlag, hasSignedInFlag, readOfferCodesFlag } from "@/lib/signed-in-flag";
import { keptRef, offersHidden, refFromSearch } from "@/lib/referral-visit";

// Cookies have no change event, so look again when the visitor comes back to
// this tab (after signing in or out in another one) or restores it with Back.
/** Fired by components/ReferralVisit.tsx once a ?ref= code has been kept, so the offer hides without a reload. */
export const REF_KEPT_EVENT = "vy:ref-kept";

function subscribe(onChange: () => void) {
  window.addEventListener("focus", onChange);
  window.addEventListener("pageshow", onChange);
  window.addEventListener(REF_KEPT_EVENT, onChange);
  return () => {
    window.removeEventListener("focus", onChange);
    window.removeEventListener("pageshow", onChange);
    window.removeEventListener(REF_KEPT_EVENT, onChange);
  };
}

export const readSignedIn = () => hasSignedInFlag(document.cookie, APP_HOSTNAME);

/** Is this browser signed in to the web app? The server never knows, so the HTML is the signed-out page and the browser corrects it. */
export function useSignedIn(): boolean {
  return useSyncExternalStore(subscribe, readSignedIn, () => false);
}

export const readNoOffers = () => hasNoOffersFlag(document.cookie, APP_HOSTNAME);

/** The referral code of this visit: kept earlier (sessionStorage), or in the address of this page. Null when none. */
export function readRef(): string | null {
  let kept: string | null = null;
  try {
    kept = keptRef(window.sessionStorage);
  } catch {
    /* storage blocked: the address is still read */
  }
  return kept ?? refFromSearch(window.location.search);
}

/** Is the offer hidden here for any reason other than being signed in: told to show none, or arrived with a referral link? */
export const readNoOffersOrRef = () => readNoOffers() || readRef() != null;

export const readOffersHidden = () => offersHidden({ signedIn: readSignedIn(), noOffers: readNoOffers(), ref: readRef() });

/**
 * Does this browser see no offer: signed in, told by the dashboard to show none
 * (an existing customer or a referred studio), or on a referral visit? The
 * server never knows, so the HTML is the offer page and the browser corrects it.
 */
export function useOffersHidden(): boolean {
  return useSyncExternalStore(subscribe, readOffersHidden, () => false);
}

/** The dashboard's offer codes for this browser, joined ("TIER"), "" for none, or null with no cookie. A string, so the snapshot is stable. */
const readOfferCodesKey = (): string | null => readOfferCodesFlag(document.cookie, APP_HOSTNAME)?.join(",") ?? null;

/**
 * The offers the dashboard says this browser's studio may be shown, or null
 * when it has not said (a new visitor). The server never knows: null there.
 */
export function useOfferCodes(): string[] | null {
  const key = useSyncExternalStore(subscribe, readOfferCodesKey, () => null);
  return key == null ? null : key ? key.split(",") : [];
}
