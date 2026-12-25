import type { Metadata } from "next";
import { getCmsMenu, getCmsPage } from "@/lib/cms-store";
import { buildNextMetadata } from "@/lib/site-data";
import { DynamicPageFaqSection } from "@/components/DynamicPageFaqSection";
import { MenuBrowser } from "@/components/MenuBrowser";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { SmartImage } from "@/components/SmartImage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getCmsPage("our-menu");
  return buildNextMetadata("/our-menu/", {
    title: page.seoTitle,
    description: page.seoDescription,
    image: page.ogImage || page.heroImage || undefined,
  });
}

export default async function OurMenuPage() {
  const [page, menu] = await Promise.all([
    getCmsPage("our-menu"),
    getCmsMenu(),
  ]);

  const dealIds = new Set(["everday-value-meal-deals", "deals"]);
  const dealCategories = menu.categories.filter((c) => dealIds.has(c.id));
  const mainCategories = menu.categories.filter((c) => !dealIds.has(c.id));

  return (
    <>
      {/* Hero Banner matching screenshot */}
      <PageHeroBanner
        title={page.heading}
        backgroundImage="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.13-AM-1.jpeg"
      />

      {/* Top 4-Card Deals Band (EVERDAY VALUE MEAL & DEALS + DEALS) */}
      {dealCategories.length > 0 && (
        <section className="bg-[#FFFAF3] py-12">
          <div className="mx-auto max-w-[1140px] px-4">
            <div className="grid gap-8 lg:grid-cols-2">
              {dealCategories.map((cat) => (
                <div key={cat.id}>
                  <h2 className="font-display mb-5 text-center text-lg tracking-wide text-[#1A2D1F] uppercase sm:text-xl">
                    {cat.title}
                  </h2>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {cat.items.map((item) => (
                      <article key={item.id} className="text-center">
                        {item.image && (
                          <div className="relative aspect-[5/4] overflow-hidden border border-[#1A2D1F]/10 bg-white shadow-xs">
                            <SmartImage
                              src={item.image}
                              alt={item.alt || item.name}
                              fill
                              sizes="(max-width: 640px) 100vw, 270px"
                              className="object-cover"
                            />
                          </div>
                        )}
                        <h3 className="font-display mt-3 text-sm tracking-wide text-[#1A2D1F] uppercase">
                          {item.name}
                        </h3>
                        {item.description && (
                          <p className="mt-1.5 text-xs leading-relaxed text-[#333]">
                            {item.description}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Main Menu Band on fg.png textured background */}
      <section
        className="bg-white bg-cover bg-top py-12 sm:py-14"
        // style={{ backgroundImage: "url(/wp-content/uploads/2025/09/fg.png)" }}
      >
        <div className="mx-auto max-w-[1140px] px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-display text-2xl tracking-wide text-[#1A2D1F] uppercase sm:text-3xl">
              FLAVORS THAT TELL A STORY
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#54595F] sm:text-sm">
              {page.subheading}
            </p>
          </div>

          <div className="mt-8">
            <MenuBrowser categories={mainCategories} />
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
