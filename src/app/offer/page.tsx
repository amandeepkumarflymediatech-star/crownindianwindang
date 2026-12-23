import type { Metadata } from "next";
import { getCmsMedia, getCmsPage } from "@/lib/cms-store";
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
  const [page, media] = await Promise.all([
    getCmsPage("offer"),
    getCmsMedia(),
  ]);

  const offerImages = media.offers
    .filter((o) => o.active !== false)
    .map((o) => ({
      src: o.image,
      alt: o.alt || o.title,
    }));

  return (
    <>
      <PageHeroBanner
        title={page.heading === "Special Offers" ? "Offer" : page.heading}
        backgroundImage="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.13-AM-2.jpeg"
      />

      <section className="bg-white py-12">
        <div className="mx-auto max-w-[1140px] px-4">
          <ImageLightboxGrid
            images={offerImages}
            columns="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            aspect="auto"
            rounded={false}
            gap="gap-4"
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
