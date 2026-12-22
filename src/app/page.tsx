import Link from "next/link";
import type { Metadata } from "next";
import { getCmsMenu, getCmsPage, getCmsSiteSettings } from "@/lib/cms-store";
import { buildNextMetadata, getJsonLdForRoute } from "@/lib/site-data";
import { FEATURED_TRADITIONAL_DISHES } from "@/lib/home-data";
import { JsonLd } from "@/components/JsonLd";
import { DynamicPageFaqSection } from "@/components/DynamicPageFaqSection";
import { OccasionMenuTabs } from "@/components/HomeShowcase";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = getCmsPage("home");
  return buildNextMetadata("/", {
    title: page.seoTitle,
    description: page.seoDescription,
    image: page.ogImage || page.heroImage || undefined,
  });
}

export default function HomePage() {
  const page = getCmsPage("home");
  const settings = getCmsSiteSettings();
  const menu = getCmsMenu();
  const jsonLd = getJsonLdForRoute("/");

  const occasionCategories = menu.categories.filter((c) =>
    ["appetizers-vegetarian", "appetizers-non-vegetarian", "non-veg-mains", "veg-mains"].includes(
      c.id
    )
  );
  const tabCats = occasionCategories.length > 0 ? occasionCategories : menu.categories.slice(0, 4);

  const banners = page.heroBanners || [];
  const desktopHero = banners[0]?.src || "/wp-content/uploads/2026/07/20-web.jpg-1.jpeg";
  const desktopHeroAlt =
    banners[0]?.alt || "Crown Indian Cuisine Windang - Authentic Indian Food";
  const mobileBanners = banners.slice(1);

  const refined = page.sections.find((s) => s.id === "refined-dining");
  const whyChoose = page.sections.find((s) => s.id === "why-choose-us");
  const perfection = page.sections.find((s) => s.id === "wollongong-perfection");
  const dineIn = page.sections.find((s) => s.id === "dine-in-takeaway");

  const topRowDishes = FEATURED_TRADITIONAL_DISHES.slice(0, 3);
  const bottomRowDishes = FEATURED_TRADITIONAL_DISHES.slice(3, 6);

  return (
    <>
      <JsonLd items={jsonLd} />

      {/* Section 1: Centered Hero Flyer on White Background (matching live screenshot) */}
      <section className="bg-white pt-4 pb-6">
        <div className="mx-auto max-w-[1140px] px-4">
          <div className="hidden md:block">
            <img
              src={desktopHero}
              alt={desktopHeroAlt}
              className="mx-auto h-auto w-full object-contain"
            />
          </div>
          <div className="space-y-3 md:hidden">
            {(mobileBanners.length > 0 ? mobileBanners : banners).map((b, i) => (
              <img
                key={b.src + i}
                src={b.src}
                alt={b.alt}
                className="h-auto w-full rounded-xl object-cover"
              />
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: White Background - H1 + 4x2 (8-Tile) Grid matching live screenshot */}
      <section className="bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-[1140px] px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="font-display text-2xl tracking-wide text-[#1A2D1F] uppercase sm:text-3xl lg:text-[34px]">
              {page.heading}
            </h1>
            <h2 className="font-display mt-2 text-lg tracking-wide text-[#54595F] uppercase sm:text-xl">
              RELISH THE TRADITIONAL FLAVOURS
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#54595F] sm:text-sm">
              {page.subheading}
            </p>
          </div>

          {/* 4x2 Grid: 3 dishes + 1 tall interior photo, then 1 tall interior photo + 3 dishes */}
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {topRowDishes.map((dish) => (
              <article
                key={dish.name}
                className="flex flex-col overflow-hidden bg-[#1A2D1F] text-center text-white shadow-sm"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={dish.image}
                    alt={dish.alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="font-display text-sm tracking-wide text-white uppercase">
                      {dish.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/80">
                      {dish.description}
                    </p>
                  </div>
                  <p className="mt-3 font-serif-heading text-lg font-semibold text-[#FF9C00]">
                    {dish.price}
                  </p>
                </div>
              </article>
            ))}

            {/* Tile 4: Tall Interior Photo */}
            <div className="overflow-hidden shadow-sm">
              <img
                src="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.14-AM.jpeg"
                alt="Crown Indian Cuisine Windang restaurant interior"
                className="h-full min-h-[280px] w-full object-cover"
              />
            </div>

            {/* Tile 5: Tall Interior Photo */}
            <div className="overflow-hidden shadow-sm">
              <img
                src="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.13-AM.jpeg"
                alt="Crown Indian Cuisine Windang dining area"
                className="h-full min-h-[280px] w-full object-cover"
              />
            </div>

            {bottomRowDishes.map((dish) => (
              <article
                key={dish.name}
                className="flex flex-col overflow-hidden bg-[#1A2D1F] text-center text-white shadow-sm"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={dish.image}
                    alt={dish.alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="font-display text-sm tracking-wide text-white uppercase">
                      {dish.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/80">
                      {dish.description}
                    </p>
                  </div>
                  <p className="mt-3 font-serif-heading text-lg font-semibold text-[#FF9C00]">
                    {dish.price}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Dark Emerald #1A2D1F + Smoke Texture (EXPERIENCE REFINED INDIAN DINING) */}
      <section
        className="relative overflow-hidden bg-[#1A2D1F] py-16 text-white"
        style={{
          backgroundImage:
            "url(/wp-content/uploads/2025/09/png-transparent-black-background-and-smoke-smoke-effect-smoke-wisp-of-smoke-thumbnail.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-[#1A2D1F]/88" />

        <div className="relative mx-auto max-w-[1140px] space-y-14 px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-display text-2xl tracking-wide text-white uppercase sm:text-3xl">
              {refined?.heading || "EXPERIENCE REFINED INDIAN DINING"}
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-white/85 sm:text-sm">
              {refined?.body}
            </p>
          </div>

          {/* Row 1: WHY CHOOSE US (left) + Royal Indian Portrait s3.jpg (right) */}
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div
              className="bg-contain bg-center bg-no-repeat p-2 sm:p-4"
              style={{ backgroundImage: "url(/wp-content/uploads/2025/09/aas.png)" }}
            >
              <h3 className="font-display text-xl tracking-wide text-white uppercase sm:text-2xl">
                {whyChoose?.heading || "WHY CHOOSE US"}
              </h3>
              <p className="mt-4 text-xs leading-relaxed text-white/85 sm:text-sm">
                {whyChoose?.body}
              </p>
              <div className="mt-6">
                <Link
                  href="/about-us/"
                  className="inline-flex rounded-full border border-[#FF9C00] px-7 py-2 text-xs text-white transition hover:bg-[#FF9C00] hover:text-[#1A2D1F] sm:text-sm"
                >
                  About Us
                </Link>
              </div>
            </div>

            <div className="overflow-hidden border border-[#FF9C00]/60 shadow-xl">
              <img
                src="/wp-content/uploads/2025/10/s3.jpg"
                alt="Traditional Indian culinary heritage at Crown Indian Cuisine Windang"
                className="h-72 w-full object-cover sm:h-96"
              />
            </div>
          </div>

          {/* Row 2: Cooking Video (left) + INDIAN CUISINE MADE PERFECT IN WOLLONGONG! (right) */}
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="overflow-hidden border border-[#FF9C00] shadow-xl">
              <video
                src="/wp-content/uploads/2025/09/6786779_Highdef_Digital_Animation_1280x720-1.mp4"
                autoPlay
                muted
                loop
                playsInline
                className="h-72 w-full object-cover sm:h-96"
              />
            </div>

            <div
              className="bg-contain bg-center bg-no-repeat p-2 sm:p-4"
              style={{ backgroundImage: "url(/wp-content/uploads/2025/09/aas.png)" }}
            >
              <h3 className="font-display text-xl tracking-wide text-white uppercase sm:text-2xl">
                {perfection?.heading || "INDIAN CUISINE MADE PERFECT IN WOLLONGONG!"}
              </h3>
              <p className="mt-4 text-xs leading-relaxed text-white/85 sm:text-sm">
                {perfection?.body}
              </p>
              <div className="mt-6">
                <Link
                  href="/contact-us/"
                  className="inline-flex rounded-full border border-[#FF9C00] px-7 py-2 text-xs text-white transition hover:bg-[#FF9C00] hover:text-[#1A2D1F] sm:text-sm"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Textured Background fg.png - IDEAL CHOICE FOR ALL OCCASIONS! */}
      <section
        className="bg-[#FFFAF3] bg-cover bg-center py-14 sm:py-16"
        style={{ backgroundImage: "url(/wp-content/uploads/2025/09/fg.png)" }}
      >
        <div className="mx-auto max-w-[1140px] px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-2xl tracking-wide text-[#1A2D1F] uppercase sm:text-3xl">
              IDEAL CHOICE FOR ALL OCCASIONS!
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#54595F] sm:text-sm">
              Crown Indian Cuisine thoroughly offers a perfect environment and menu for all your
              precious occasions. From birthdays to personal celebrations – Crown Indian Cuisine is
              the place to be!
            </p>
          </div>

          <div className="mt-8">
            <OccasionMenuTabs categories={tabCats} orderOnlineUrl={settings.orderOnlineUrl} />
          </div>
        </div>
      </section>

      {/* Section 5: Dark Emerald #1A2D1F - DINE-IN OR TAKEAWAY / REFINED DINING OR COMFORT OF HOME */}
      <section
        className="relative bg-[#1A2D1F] py-16 text-white"
        style={{
          backgroundImage:
            "url(/wp-content/uploads/2025/09/png-transparent-black-background-and-smoke-smoke-effect-smoke-wisp-of-smoke-thumbnail.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-[#1A2D1F]/90" />
        <div className="relative mx-auto max-w-[1140px] space-y-12 px-4">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-display text-sm tracking-widest text-[#FF9C00] uppercase">
              DINE-IN OR TAKEAWAY
            </p>
            <h2 className="font-display mt-2 text-2xl text-white uppercase sm:text-3xl">
              {dineIn?.heading || "REFINED DINING OR COMFORT OF HOME"}
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-white/85 sm:text-sm">
              {dineIn?.body}
            </p>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div
              className="bg-contain bg-center bg-no-repeat p-2 sm:p-4"
              style={{ backgroundImage: "url(/wp-content/uploads/2025/09/aas.png)" }}
            >
              <h3 className="font-display text-xl tracking-wide text-white uppercase sm:text-2xl">
                SAVOUR THE EXQUISITE INDIAN FLAVOURS!
              </h3>
              <p className="mt-4 text-xs leading-relaxed text-white/85 sm:text-sm">
                With the help of Crown Indian Cuisine, you can make certain that you are able to
                thoroughly explore your meal options. Our expert chefs make sure that you are able
                to relish the delicious flavours of any meal you order. Not only do we make sure
                that you are able to enjoy Indian flavours, but we also ensure that you can have a
                taste of home on foreign shores in an extensive manner.
              </p>
              <div className="mt-6">
                <Link
                  href="/about-us/"
                  className="inline-flex rounded-full border border-[#FF9C00] px-7 py-2 text-xs text-white transition hover:bg-[#FF9C00] hover:text-[#1A2D1F] sm:text-sm"
                >
                  About Us
                </Link>
              </div>
            </div>

            <div className="overflow-hidden border border-[#FF9C00] shadow-xl">
              <img
                src="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.11-AM.jpeg"
                alt="Crown Indian Cuisine Windang dining space"
                className="h-72 w-full object-cover sm:h-96"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Parallax Photo Banner - RESERVE A TABLE / OPEN HOURS */}
      <section
        className="relative bg-cover bg-center py-20 text-white"
        style={{
          backgroundImage:
            "url(/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.12-AM.jpeg)",
        }}
      >
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative mx-auto max-w-4xl px-4 text-center">
          <p className="font-display text-sm tracking-widest text-[#FF9C00] uppercase">
            RESERVE A TABLE
          </p>
          <h2 className="font-display mt-2 text-3xl text-white uppercase sm:text-4xl">
            OPEN HOURS
          </h2>
          <ul className="mt-4 space-y-1 text-sm text-white/95 sm:text-base">
            <li>Monday to Sunday</li>
            <li>Lunch 11:30 AM - 3:00 PM</li>
            <li>Dinner 4:30 PM - 9:30 PM</li>
          </ul>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <a
              href={settings.orderOnlineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#FF9C00] px-8 py-2.5 font-nav text-base text-white transition hover:bg-[#293A2D]"
            >
              Order Online
            </a>
          </div>
        </div>
      </section>

      {/* Section 7: White Background + Tomatoes Top-Left - LISTEN TO OUR RESTAURANT REGULARS! */}
      {page.testimonials && page.testimonials.length > 0 && (
        <section
          className="bg-white bg-no-repeat py-16"
          style={{
            backgroundImage: "url(/wp-content/uploads/2025/09/pngwing.com-14.png)",
            backgroundPosition: "top left",
            backgroundSize: "14% auto",
          }}
        >
          <div className="mx-auto max-w-[1140px] px-4">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="font-display text-2xl tracking-wide text-[#1A2D1F] uppercase sm:text-3xl">
                LISTEN TO OUR RESTAURANT REGULARS!
              </h2>
              <p className="mt-2 text-xs text-[#54595F] sm:text-sm">
                Read what our regular patrons had to say about our restaurant’s service!
              </p>
            </div>

            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {page.testimonials.map((t) => (
                <blockquote key={t.author} className="bg-white/80 p-4">
                  <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                    <span className="font-display text-sm font-semibold tracking-wider text-[#1A2D1F] uppercase">
                      {t.author}
                    </span>
                    <span className="text-sm font-bold text-[#4285F4]" aria-hidden="true">
                      G
                    </span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#333] sm:text-sm">
                    {t.quote}
                  </p>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 8: Dark Emerald #1A2D1F + Smoke Texture - FAQ (dark bordered accordion) */}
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
