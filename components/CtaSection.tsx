"use client";

import { useState } from "react";
import Image from "next/image";
import TrackedLink from "@/components/TrackedLink";
import { useOfferCodes, useOffersHidden, useSignedIn } from "@/components/useSignedIn";
import { DASHBOARD_URL, LOGIN_URL } from "@/lib/app-url";
import { SIGNUP_NOTE, withSignupSrc } from "@/lib/conversion-cta";
import { type ExclusiveCoupon } from "@/lib/exclusive-offer";
import { liveBulkOffer, mainCta, type PublicCoupon } from "@/lib/promo";
import { type FirstPurchaseOffer } from "@/lib/plans";
import { whatsappUrl } from "@/lib/site-legal";
import styles from "./CtaSection.module.css";

/**
 * The closing band, shared by the home and pricing pages. `offer` is the
 * first-purchase offer from the plans API (see lib/pricing-display.ts), null
 * whenever it is not live, in which case nothing here mentions anything free.
 * The button follows the exclusive offer (lib/promo.ts mainCta). A signed-in
 * Studio gets the way to the dashboard instead.
 */
export default function CtaSection({
  offer,
  exclusive = null,
  onPricingPage = false,
  publicCoupons = [],
}: {
  offer: FirstPurchaseOffer | null;
  /** The live exclusive offer, or null: the button claims it while it is live (lib/promo.ts). */
  exclusive?: ExclusiveCoupon | null;
  /** On the pricing page the no-offer button is "Get started", not "See pricing". */
  onPricingPage?: boolean;
  /** GET /billing/coupons/public, on the home page: a showcased bulk offer makes the button "Bulk Event Sale is Live". */
  publicCoupons?: PublicCoupon[];
}) {
  const signedIn = useSignedIn();
  // Signed in, told to show no offers, or arrived with a referral link: no free event.
  const offersHidden = useOffersHidden();
  const [now] = useState(() => Date.now());
  // The exclusive offer is claimed only by a browser that may see it.
  const offerCodes = useOfferCodes();
  const bulkSale = liveBulkOffer(publicCoupons, now, offerCodes) != null;
  const main = mainCta(offersHidden ? null : exclusive, now, { onPricingPage, bulkSale });
  return (
    <section className={styles.cta5}>
      <div className={styles.band}>
        <h2>
          Start delivering with{" "}
          <span className={styles.lg}>
            <Image
              src="/vyavasth-full-logo.svg"
              alt="Vyavasth"
              width={124}
              height={26}
            />
          </span>
        </h2>
        <p>
          {signedIn
            ? "Every feature included."
            : offer && !offersHidden
              ? `Buy your first event and get ${offer.bonus_events} more free. Every feature included.`
              : "Every feature included from your first event."}
        </p>
        <TrackedLink
          className={styles.btn}
          href={signedIn ? DASHBOARD_URL : withSignupSrc(main.href, `closing_${main.kind}`)}
          event={signedIn ? "dashboard_click" : "cta_click"}
          eventParams={{ location: "bottom_cta", cta: main.kind }}
        >
          {signedIn ? "Go to Dashboard" : main.label}
          <span>
            <svg
              viewBox="0 0 18 18"
              fill="none"
              stroke="#fff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3.5 9h11M10 4.5L14.5 9 10 13.5" />
            </svg>
          </span>
        </TrackedLink>
        {!signedIn && main.href === LOGIN_URL && <div className={styles.note}>{SIGNUP_NOTE}</div>}
        <div className={styles.alt}>
          or{" "}
          <TrackedLink
            href={whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            event="contact_click"
            eventParams={{ method: "whatsapp", location: "bottom_cta" }}
          >
            chat with us on WhatsApp
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}
