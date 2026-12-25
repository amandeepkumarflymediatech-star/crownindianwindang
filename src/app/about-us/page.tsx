import type { Metadata } from "next";
import { getCmsPage } from "@/lib/cms-store";
import { buildNextMetadata } from "@/lib/site-data";
import { DynamicPageFaqSection } from "@/components/DynamicPageFaqSection";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { SmartImage } from "@/components/SmartImage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getCmsPage("about-us");
  return buildNextMetadata("/about-us/", {
    title: page.seoTitle,
    description: page.seoDescription,
    image: page.ogImage || page.heroImage || undefined,
  });
}

export default async function AboutUsPage() {
  const page = await getCmsPage("about-us");

  const s1 = page.sections[0];
  const s2 = page.sections[1];
  const s3 = page.sections[2];

  const storyParagraphs = (s2?.body || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      {/* Section 1: Left-aligned Underlined ABOUT US Hero Banner */}
      <PageHeroBanner
        title={page.heading}
        backgroundImage="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.11-AM-2.jpeg"
      />

      {/* Section 2: Dark #080C09 + Smoke Texture + Mandala (matching screenshot) */}
      <section
        className="relative overflow-hidden bg-[#080C09] py-14 text-white sm:py-16"
        style={{
          backgroundImage:
            "url(/wp-content/uploads/2025/09/png-transparent-black-background-and-smoke-smoke-effect-smoke-wisp-of-smoke-thumbnail.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-[#080C09]/85" />

        <div className="relative mx-auto max-w-[1140px] px-5">
          {/* Top Centered Heading & Intro */}
          <div className="mx-auto max-w-[978px] text-center">
            <h2 className="font-display text-2xl leading-snug text-white uppercase sm:text-[38px] sm:leading-[48px]">
              {s1?.heading || "SAVORING THE FLAVOURS, BRINGING CONTENTMENT"}
            </h2>
            <p className="mt-4 text-sm leading-[28px] text-white/90 sm:text-base">
              {s1?.body}
            </p>
          </div>

          {/* 2-Column Image + ABOUT US Story */}
          <div className="mt-12 grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="relative h-[380px] overflow-hidden border border-[#FF9C00] shadow-xl sm:h-[500px]">
              <SmartImage
                src="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.14-AM-1.jpeg"
                alt="Authentic Indian dish served at Crown Indian Cuisine Windang"
                fill
                sizes="(max-width: 1024px) 100vw, 540px"
                className="object-cover"
              />
            </div>

            <div
              className="bg-contain bg-center bg-no-repeat py-2"
              style={{ backgroundImage: "url(/wp-content/uploads/2025/09/aas.png)" }}
            >
              <h2 className="font-display text-2xl text-white uppercase sm:text-[38px] sm:leading-[48px]">
                {s2?.heading || "ABOUT US"}
              </h2>
              <div className="mt-5 space-y-4 text-sm leading-[28px] text-white/90 sm:text-base">
                {(storyParagraphs.length > 0
                  ? storyParagraphs
                  : [
                      "At Crown Indian Cuisine, you are warmly welcome to taste the scrumptious food items, which can enhance your mood. The addition of traditional spices in Indian food in NSW makes you feel like you are on cloud nine. Each food item contains a heavenly taste that ultimately contributes to your great and unforgettable dining experience with your loved ones.",
                    ]
                ).map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: White Background + Spices/Vegetables Graphic Bottom-Right */}
      <section
        className="bg-white bg-no-repeat py-14 sm:py-16"
        style={{
          backgroundImage: "url(/wp-content/uploads/2025/09/pngwing.com-16.png)",
          backgroundPosition: "bottom right",
          backgroundSize: "26% auto",
        }}
      >
        <div className="mx-auto max-w-[1140px] px-5">
          <div className="max-w-[699px]">
            <h2 className="font-display text-2xl leading-snug text-black uppercase sm:text-[36px] sm:leading-[46px]">
              {s3?.heading || "HAND-PICK THE BEST ETHNIC INDIAN DISHES"}
            </h2>
            <p className="mt-4 text-sm leading-[28px] text-black sm:text-base">
              {s3?.body}
            </p>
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
