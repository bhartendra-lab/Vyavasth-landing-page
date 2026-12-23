"use client";

import { useState } from "react";
import { useOfferCodes, useOffersHidden } from "@/components/useSignedIn";
import { ctaOfferLine } from "@/lib/conversion-cta";
import type { ExclusiveCoupon } from "@/lib/exclusive-offer";
import type { PublicCoupon } from "@/lib/promo";

/**
 * The line under the headline: the live offer's own headline, else the price.
 * In the browser because an existing customer or a referred studio is shown no
 * offer, and only the browser knows (the same rule as the home hero).
 */
export default function ConversionCtaLine({
  priceLine,
  exclusive,
  publicCoupons,
}: {
  priceLine: string;
  exclusive: ExclusiveCoupon | null;
  publicCoupons: PublicCoupon[];
}) {
  const offersHidden = useOffersHidden();
  const offerCodes = useOfferCodes();
  const [now] = useState(() => Date.now());
  const offer = offersHidden ? null : ctaOfferLine(exclusive, publicCoupons, now, offerCodes);
  return <>{offer ?? priceLine}</>;
}
