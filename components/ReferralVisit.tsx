"use client";

import { useEffect } from "react";
import { APP_URL } from "@/lib/app-url";
import { keepRef, refFromSearch, withRef } from "@/lib/referral-visit";
import { REF_KEPT_EVENT, readRef } from "./useSignedIn";

/**
 * A visitor who arrives from a studio's referral link (?ref=CODE):
 *  1. keeps the code for this visit (sessionStorage, first one wins) and tells
 *     the offer to stay away: a referred studio is never offered the free first
 *     event;
 *  2. adds ?ref= to the links that go to the dashboard ("Log in", "Get started"
 *     and the like) just before they are followed, so the dashboard can attach
 *     the referral. Links to anywhere else, and links that already carry a ref,
 *     are left alone.
 * Renders nothing. A visit without a referral does nothing at all.
 */
export default function ReferralVisit() {
  useEffect(() => {
    let kept: string | null = null;
    try {
      kept = keepRef(window.sessionStorage, refFromSearch(window.location.search));
    } catch {
      /* storage blocked: this page still has the code in its address */
    }
    if (kept) {
      document.documentElement.setAttribute("data-no-offers", "");
      window.dispatchEvent(new Event(REF_KEPT_EVENT));
    }

    // Capture phase, so it runs before the link is followed. click covers a tap,
    // Enter and a plain click; auxclick a middle click; contextmenu "copy link".
    const carryRef = (e: Event) => {
      const ref = readRef();
      if (!ref) return;
      const anchor = (e.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      const next = withRef(anchor.href, ref, APP_URL);
      if (next !== anchor.href) anchor.href = next;
    };
    const events = ["click", "auxclick", "contextmenu"] as const;
    for (const name of events) document.addEventListener(name, carryRef, true);
    return () => {
      for (const name of events) document.removeEventListener(name, carryRef, true);
    };
  }, []);

  return null;
}
