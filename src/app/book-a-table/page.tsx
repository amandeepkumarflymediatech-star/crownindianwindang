import type { Metadata } from "next";
import { getCmsPage } from "@/lib/cms-store";
import { buildNextMetadata, getJsonLdForRoute } from "@/lib/site-data";
import { JsonLd } from "@/components/JsonLd";
import { DynamicPageFaqSection } from "@/components/DynamicPageFaqSection";
import { InquiryForm } from "@/components/InquiryForm";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { getPublicTurnstileConfig } from "@/lib/turnstile";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = getCmsPage("book-a-table");
  return buildNextMetadata("/book-a-table/", {
    title: page.seoTitle,
    description: page.seoDescription,
    image: page.ogImage || page.heroImage || undefined,
  });
}

export default function BookATablePage() {
  const page = getCmsPage("book-a-table");
  const jsonLd = getJsonLdForRoute("/book-a-table/");

  return (
    <>
      <JsonLd items={jsonLd} />

      <PageHeroBanner
        title={page.heading}
        backgroundImage="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.13-AM.jpeg"
      />

      <section className="bg-[#FFFAF3] py-14 sm:py-16">
        <div className="mx-auto max-w-[1140px] px-5">
          <h2 className="font-display text-center text-2xl leading-snug text-black uppercase sm:text-[43px] sm:leading-[56px]">
            {page.subheading || "Plan your visit — secure your table now."}
          </h2>

          <div className="mx-auto mt-8 max-w-2xl rounded-xl border border-[#1A2D1F]/10 bg-white p-6 shadow-sm sm:p-10">
            <InquiryForm
              formType="book-a-table"
              includeDate
              submitLabel="Send Message"
              initialTurnstile={getPublicTurnstileConfig()}
            />
          </div>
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
