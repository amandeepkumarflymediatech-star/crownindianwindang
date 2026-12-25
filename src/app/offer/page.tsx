import type { Metadata } from "next";
import { getCmsMedia, getCmsPage, getCmsSiteSettings } from "@/lib/cms-store";
import { buildNextMetadata } from "@/lib/site-data";
import { DynamicPageFaqSection } from "@/components/DynamicPageFaqSection";
import { ImageLightboxGrid } from "@/components/ImageLightboxGrid";
import { PageHeroBanner } from "@/components/PageHeroBanner";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getCmsPage("offer");
  return buildNextMetadata("/offer/", {
    title: page.seoTitle,
    description: page.seoDescription,
    image: page.ogImage || page.heroImage || undefined,
  });
}

export default async function OfferPage() {
  const [page, media, settings] = await Promise.all([
    getCmsPage("offer"),
    getCmsMedia(),
    getCmsSiteSettings(),
  ]);

  const offerImages = media.offers
    .filter((o) => o.active !== false)
    .map((o) => {
      const isDineInOnly =
        o.title.toLowerCase().includes("thali") ||
        (o.caption || "").toLowerCase().includes("dine-in only");
      return {
        src: o.image,
        alt: o.alt || o.title,
        title: o.title,
        caption: o.caption || "",
        ctaLabel: isDineInOnly ? "Book Dine-In Table" : "Order Online",
        ctaHref: isDineInOnly ? "/book-a-table/" : settings.orderOnlineUrl,
      };
    });

  return (
    <>
      <PageHeroBanner
        title={page.heading === "Special Offers" ? "Offer" : page.heading}
        backgroundImage="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.13-AM-2.jpeg"
      />

      <section className="bg-white py-12">
        <div className="mx-auto max-w-[1140px] px-4">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="font-display text-2xl tracking-wide text-[#1A2D1F] uppercase sm:text-3xl">
              Takeaway Deals &amp; Dine-In Specials
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#54595F] sm:text-sm">
              Save on Indian curries, biryanis, naan &amp; party packs in Windang. Note: the
              Couple Party Takeaway Deal is honoured at the current menu price of{" "}
              <strong className="text-[#1A2D1F]">$44.90</strong>.
            </p>
          </div>

          <ImageLightboxGrid
            images={offerImages}
            columns="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            aspect="auto"
            rounded={false}
            gap="gap-5"
          />
        </div>
      </section>

      <DynamicPageFaqSection
        faqs={page.faqs}
        title={page.faqTitle || "FAQ"}
        subtitle={page.faqSubtitle}
        showFaqs={page.showFaqs}
        variant={page.faqVariant || "dark"}
      />
    </>
  );
}
