import type { Metadata } from "next";
import { getCmsMedia, getCmsPage } from "@/lib/cms-store";
import { buildNextMetadata, getJsonLdForRoute } from "@/lib/site-data";
import { JsonLd } from "@/components/JsonLd";
import { DynamicPageFaqSection } from "@/components/DynamicPageFaqSection";
import { ImageLightboxGrid } from "@/components/ImageLightboxGrid";
import { PageHeroBanner } from "@/components/PageHeroBanner";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = getCmsPage("gallery");
  return buildNextMetadata("/gallery/", {
    title: page.seoTitle,
    description: page.seoDescription,
    image: page.ogImage || page.heroImage || undefined,
  });
}

export default function GalleryPage() {
  const page = getCmsPage("gallery");
  const media = getCmsMedia();
  const jsonLd = getJsonLdForRoute("/gallery/");

  const images = media.gallery.map((g) => ({
    src: g.image,
    alt: g.alt || g.title,
  }));

  return (
    <>
      <JsonLd items={jsonLd} />

      <PageHeroBanner
        title={page.heading}
        backgroundImage="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.11-AM-1-1.jpeg"
      />

      <section className="bg-white py-12 sm:py-14">
        <div className="mx-auto max-w-[1140px] px-4">
          <ImageLightboxGrid
            images={images}
            columns="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            aspect="4/3"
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
