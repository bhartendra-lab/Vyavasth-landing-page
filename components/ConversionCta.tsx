import type { ReactNode } from "react";
import ConversionCtaLine from "@/components/ConversionCtaLine";
import TrackedLink from "@/components/TrackedLink";
import YoutubeEmbed from "@/components/YoutubeEmbed";
import { LOGIN_URL } from "@/lib/app-url";
import {
  SIGNUP_LABEL,
  SIGNUP_NOTE,
  ctaHeadline,
  ctaParams,
  ctaPriceLine,
  defaultCtaVideo,
  srcTag,
  whatsappPrefill,
  withSignupSrc,
  type CtaCompetitor,
  type CtaPageType,
  type CtaPlacement,
  type CtaVideo,
} from "@/lib/conversion-cta";
import { whatsappUrl } from "@/lib/site-legal";
import { getExclusiveCoupon, getPlans, getPublicCoupons } from "@/lib/vyavasth-api";
import styles from "./ConversionCta.module.css";

/**
 * The one next step on a page: sign up first, WhatsApp second, both tracked.
 * It reads the plans and coupons itself (cached for 5 minutes, and fetched once
 * however many of these a page shows), so a page only says where it is.
 */
export default async function ConversionCta({
  pageType,
  pageSlug,
  placement,
  competitor,
  topic,
  video = defaultCtaVideo(pageType, placement),
  children,
}: {
  pageType: CtaPageType;
  pageSlug: string;
  placement: CtaPlacement;
  competitor?: CtaCompetitor;
  /** The post's title or the feature's name, for the WhatsApp message. */
  topic?: string;
  video?: CtaVideo | null;
  /** An extra link beside the buttons. */
  children?: ReactNode;
}) {
  const [plans, exclusive, coupons] = await Promise.all([getPlans(), getExclusiveCoupon(), getPublicCoupons()]);
  const params = ctaParams(pageType, pageSlug, placement, competitor);

  return (
    <aside className={`${styles.cta} ${placement === "top" ? "" : styles.card}`} aria-label="Get started with Vyavasth">
      <p className={styles.headline}>{ctaHeadline(competitor)}</p>
      <p className={styles.line}>
        <ConversionCtaLine
          priceLine={ctaPriceLine(plans.ok ? plans.data.plans : [])}
          exclusive={exclusive}
          publicCoupons={coupons.ok ? (coupons.data.coupons ?? []) : []}
        />
      </p>
      <div className={styles.actions}>
        <TrackedLink
          className={styles.primary}
          href={withSignupSrc(LOGIN_URL, srcTag(pageType, pageSlug, placement))}
          event="cta_click"
          eventParams={{ ...params, cta: "signup" }}
        >
          {SIGNUP_LABEL}
        </TrackedLink>
        <TrackedLink
          className={styles.secondary}
          href={whatsappUrl(whatsappPrefill(pageType, { competitor, topic }))}
          target="_blank"
          rel="noopener noreferrer"
          event="contact_click"
          eventParams={{ ...params, method: "whatsapp" }}
        >
          Chat on WhatsApp
        </TrackedLink>
        {children}
      </div>
      <p className={styles.note}>{SIGNUP_NOTE}</p>
      {video && (
        <div className={styles.video}>
          <YoutubeEmbed id={video.id} title={video.title} />
        </div>
      )}
    </aside>
  );
}
