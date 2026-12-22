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
  const page = getCmsPage("catering");
  return buildNextMetadata("/catering/", {
    title: page.seoTitle,
    description: page.seoDescription,
    image: page.ogImage || page.heroImage || undefined,
  });
}

export default function CateringPage() {
  const page = getCmsPage("catering");
  const jsonLd = getJsonLdForRoute("/catering/");
  const intro = page.sections[0];
  const benefits = page.benefits || [];
  const faqs = page.faqs || [];

  return (
    <>
      <JsonLd items={jsonLd} />

      {/* Hero Banner */}
      <PageHeroBanner
        title="Catering"
        backgroundImage="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.09-AM.jpeg"
      />

      {/* Top Cream Intro Band (#FFFAF3) */}
      <section className="bg-[#FFFAF3] py-12 sm:py-14">
        <div className="mx-auto max-w-[1140px] px-5 text-center">
          <h2 className="font-display text-2xl leading-snug text-black uppercase sm:text-[36px] sm:leading-[46px]">
            {intro?.heading || "Relish Indian Flavours at Your Event with Crown Indian Cuisine!"}
          </h2>
          <p className="mx-auto mt-4 max-w-4xl text-sm leading-[28px] text-black sm:text-base">
            {intro?.body}
          </p>
          <p className="mx-auto mt-4 max-w-4xl text-sm leading-[28px] text-black sm:text-base">
            From weddings to receptions to corporate events – Crown Indian Cuisine can become your
            trusted partner for catering any event. Choose the best Indian catering in Sydney and
            allow your guests to be thoroughly satisfied with the food today!
          </p>
        </div>
      </section>

      {/* White 2-Column Benefits & Form Band */}
      <section className="bg-white py-12 sm:py-14">
        <div className="mx-auto grid max-w-[1140px] items-start gap-10 px-5 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl leading-snug text-black uppercase sm:text-[36px] sm:leading-[46px]">
              Why Choose Crown Indian Cuisine?
            </h2>
            <p className="mt-4 text-sm leading-[28px] text-black sm:text-base">
              Crown Indian Cuisine thoroughly offers catering services for a variety of events in an
              extensive manner. Once the menu is decided, the rest is upon us, and you do not need
              to worry!
            </p>
            <p className="mt-4 text-sm font-semibold text-black sm:text-base">
              Crown Indian Cuisine makes sure that you can have:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-[26px] text-black sm:text-base">
              {benefits.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#1A2D1F]/15 bg-white p-6 shadow-sm sm:p-8">
            <InquiryForm
              formType="catering"
              includeDate
              submitLabel="Send Message"
              initialTurnstile={getPublicTurnstileConfig()}
            />
          </div>
        </div>
      </section>

      {/* Dark #1A2D1F + Smoke Texture FAQ Band */}
      <DynamicPageFaqSection
        faqs={faqs}
        title={page.faqTitle || "FAQ"}
        subtitle={page.faqSubtitle}
        showFaqs={page.showFaqs}
        variant={page.faqVariant || "dark"}
      />
    </>
  );
}
