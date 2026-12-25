import type { Metadata } from "next";
import { getCmsPage } from "@/lib/cms-store";
import { buildNextMetadata } from "@/lib/site-data";
import { DynamicPageFaqSection } from "@/components/DynamicPageFaqSection";
import { InquiryForm } from "@/components/InquiryForm";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { getPublicTurnstileConfig } from "@/lib/turnstile";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getCmsPage("catering");
  return buildNextMetadata("/catering/", {
    title: page.seoTitle,
    description: page.seoDescription,
    image: page.ogImage || page.heroImage || undefined,
  });
}

export default async function CateringPage() {
  const [page, initialTurnstile] = await Promise.all([
    getCmsPage("catering"),
    getPublicTurnstileConfig(),
  ]);
  const intro = page.sections[0];
  const benefits = page.benefits || [];
  const faqs = page.faqs || [];

  return (
    <>
      {/* Hero Banner */}
      <PageHeroBanner
        title="Catering"
        backgroundImage="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.09-AM.jpeg"
      />

      {/* Top Cream Intro Band (#FFFAF3) */}
      <section className="bg-[#FFFAF3] py-12 sm:py-14">
        <div className="mx-auto max-w-[1140px] px-5 text-center">
          <span className="inline-block rounded-full bg-[#FF9C00]/20 px-4 py-1 text-xs font-semibold tracking-wider text-[#b86e00] uppercase">
            Catering Packages From Around $50 Per Person
          </span>
          <h2 className="font-display mt-3 text-2xl leading-snug text-black uppercase sm:text-[36px] sm:leading-[46px]">
            {intro?.heading || "Relish Indian Flavours at Your Event in Windang & Illawarra!"}
          </h2>
          <p className="mx-auto mt-4 max-w-4xl text-sm leading-[28px] text-black sm:text-base">
            {intro?.body}
          </p>
          <p className="mx-auto mt-4 max-w-4xl text-sm leading-[28px] text-black sm:text-base">
            From intimate family birthdays and weddings to corporate lunches across Windang,
            Warilla, Lake Illawarra, Port Kembla, and Shellharbour—our chefs prepare bespoke
            vegetarian (V), vegan, gluten-free (GF), and tandoori spreads fresh for your event.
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
              We cater events of all sizes with generous portions, dietary flexibility, and reliable
              delivery or setup. Once your menu is finalized, our kitchen handles every detail.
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
              initialTurnstile={initialTurnstile}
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
