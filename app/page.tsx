import type { Viewport } from "next";
import Nav from "@/components/Nav";
import Hero from "@/components/home/Hero";
import Workflow from "@/components/home/Workflow";
import Features from "@/components/home/Features";
import Proof from "@/components/home/Proof";
import CtaSection from "@/components/CtaSection";
import Footer from "@/components/Footer";
import WhatsAppFab from "@/components/WhatsAppFab";
import Link from "next/link";
import { getExclusiveCoupon, getPlans, getPublicCoupons } from "@/lib/vyavasth-api";
import { homeFigures } from "@/lib/pricing-display";

// The home hero is deep brown at the top, so the browser chrome matches it.
export const viewport: Viewport = { themeColor: "#2B140D" };

export default async function Home() {
  // Every figure on the home page (the first-purchase offer, per-event price,
  // the lowest storage plan) is derived from the plans API. If the fetch fails,
  // the price card renders without figures; nothing is hard-coded.
  // The exclusive offer decides the main button (lib/promo.ts). The same
  // request the layout makes for the banner, so it is fetched once.
  // The showcased coupons decide whether the button announces the bulk sale.
  const [plansResult, exclusive, couponsResult] = await Promise.all([getPlans(), getExclusiveCoupon(), getPublicCoupons()]);
  const publicCoupons = couponsResult.ok ? (couponsResult.data.coupons ?? []) : [];
  const figures = homeFigures(plansResult.ok ? plansResult.data.plans : []);

  // No free tier any more, so the structured data states the real entry price
  // (one event) and no offer at all when the price is unknown.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": "https://vyavasth.in/#software",
    name: "Vyavasth",
    url: "https://vyavasth.in",
    publisher: { "@id": "https://vyavasth.in/#organization" },
    applicationCategory: "BusinessApplication",
    description:
      "Wedding and event photo delivery software for Indian photography studios. Live delivery during the event, one-selfie face search for guests, album selection for couples, and one-click locating of original files.",
    operatingSystem: "Web, Android",
    featureList: [
      "Live photo delivery during the event",
      "Selfie-based face search for guests",
      "Album selection with likes and bride or groom side filters",
      "Locate original RAW files from selected photos",
      "Studio branding and watermark on every screen",
      "Google review prompts inside the gallery",
      "Resumable uploads and reusable storage",
    ],
    // As charged, GST included: what a structured-data price means.
    ...(figures.eventPriceWithGst !== null
      ? { offers: { "@type": "Offer", price: String(figures.eventPriceWithGst), priceCurrency: "INR" } }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Nav />
      <main style={{ background: "var(--page)" }}>
        <Hero offer={figures.firstPurchaseOffer} exclusive={exclusive} publicCoupons={publicCoupons} />
        <Workflow />
        <Features />
        <Proof figures={figures} />
        <p
          style={{
            margin: 0,
            padding: "0 clamp(14px, 5.3vw, 76px) clamp(40px, 5vw, 64px)",
            textAlign: "center",
            fontSize: 15,
            color: "var(--brown)",
          }}
        >
          Comparing tools?{" "}
          {["kwikpic", "samaro", "fotoowl", "pixieset"].map((slug) => (
            <span key={slug}>
              <Link
                href={`/compare/vyavasth-vs-${slug}`}
                style={{ color: "var(--terra)", fontWeight: 600, textDecoration: "underline" }}
              >
                Vyavasth vs {{ kwikpic: "Kwikpic", samaro: "Samaro", fotoowl: "FotoOwl", pixieset: "Pixieset" }[slug]}
              </Link>
              {" · "}
            </span>
          ))}
          <Link href="/compare" style={{ color: "var(--terra)", fontWeight: 600, textDecoration: "underline" }}>
            All comparisons
          </Link>
        </p>
        <CtaSection offer={figures.firstPurchaseOffer} exclusive={exclusive} publicCoupons={publicCoupons} />
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  );
}
