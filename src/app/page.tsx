import Link from "next/link";
import type { Metadata } from "next";
import { getCmsMenu, getCmsPage, getCmsSiteSettings } from "@/lib/cms-store";
import { buildNextMetadata } from "@/lib/site-data";
import { FEATURED_TRADITIONAL_DISHES, OCCASION_MENU_TABS } from "@/lib/home-data";
import { DynamicPageFaqSection } from "@/components/DynamicPageFaqSection";
import { OccasionMenuTabs, TestimonialsCarousel } from "@/components/HomeShowcase";
import { HomeVideoCard } from "@/components/HomeVideoCard";
import { SmartImage } from "@/components/SmartImage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getCmsPage("home");
  return buildNextMetadata("/", {
    title: page.seoTitle,
    description: page.seoDescription,
    image: page.ogImage || page.heroImage || undefined,
  });
}

export default async function HomePage() {
  const [page, settings, menu] = await Promise.all([
    getCmsPage("home"),
    getCmsSiteSettings(),
    getCmsMenu(),
  ]);

  // Match exact live homepage showcase items while pulling live CMS price/description overrides
  const allCmsItems = menu.categories.flatMap((c) => c.items);
  const occasionTabs = OCCASION_MENU_TABS.map((tab) => ({
    id: tab.id,
    label: tab.label,
    items: tab.items.map((item) => {
      const normalized = item.name.toLowerCase().replace(/\([^)]*\)/g, "").trim();
      const matched = allCmsItems.find(
        (m) => m.name.toLowerCase().replace(/\([^)]*\)/g, "").trim() === normalized
      );
      return matched
        ? {
            ...item,
            description: matched.description || item.description,
          }
        : item;
    }),
  }));

  const banners = page.heroBanners || [];
  const desktopHero = banners[0]?.src || "/wp-content/uploads/2026/07/20-web.jpg-1.jpeg";
  const desktopHeroAlt =
    banners[0]?.alt || "Crown Indian Cuisine Windang - Authentic Indian Food";

  const refined = page.sections.find((s) => s.id === "refined-dining");
  const whyChoose = page.sections.find((s) => s.id === "why-choose-us");
  const perfection = page.sections.find((s) => s.id === "wollongong-perfection");
  const dineIn = page.sections.find((s) => s.id === "dine-in-takeaway");

  const topRowDishes = FEATURED_TRADITIONAL_DISHES.slice(0, 3);
  const bottomRowDishes = FEATURED_TRADITIONAL_DISHES.slice(3, 6);

  return (
    <>
      {/* Section 1: Centered Hero Flyer on White Background matching live desktop & mobile */}
      <section className="bg-white pt-3 pb-5 sm:pt-4 sm:pb-6">
        <div className="mx-auto max-w-[1140px] px-3 sm:px-4">
          <a
            href={settings.orderOnlineUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Order Online - 20% Off Takeaway Orders at Crown Indian Cuisine Windang"
            className="block transition hover:opacity-95"
          >
            <SmartImage
              src={desktopHero}
              alt={desktopHeroAlt}
              width={1600}
              height={800}
              priority
              sizes="(max-width: 1140px) 100vw, 1140px"
              className="mx-auto h-auto w-full object-contain"
            />
          </a>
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
                <div className="relative aspect-[4/3] overflow-hidden">
                  <SmartImage
                    src={dish.image}
                    alt={dish.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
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
            <div className="relative min-h-[280px] overflow-hidden shadow-sm">
              <SmartImage
                src="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.14-AM.jpeg"
                alt="Crown Indian Cuisine Windang restaurant interior"
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>

            {/* Tile 5: Tall Interior Photo */}
            <div className="relative min-h-[280px] overflow-hidden shadow-sm">
              <SmartImage
                src="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.13-AM.jpeg"
                alt="Crown Indian Cuisine Windang dining area"
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>

            {bottomRowDishes.map((dish) => (
              <article
                key={dish.name}
                className="flex flex-col overflow-hidden bg-[#1A2D1F] text-center text-white shadow-sm"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <SmartImage
                    src={dish.image}
                    alt={dish.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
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
        className="relative overflow-hidden bg-[#15261B] py-16 text-white"
        style={{
          backgroundImage:
            "url(/wp-content/uploads/2025/09/png-transparent-black-background-and-smoke-smoke-effect-smoke-wisp-of-smoke-thumbnail.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-[#15261B]/82" />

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
                  className="inline-flex rounded-full border border-[#FF9C00]/80 px-6 py-1.5 text-xs text-white transition hover:bg-[#FF9C00] hover:text-[#1A2D1F]"
                >
                  About Us
                </Link>
              </div>
            </div>

            <div className="relative h-72 overflow-hidden shadow-xl sm:h-96">
              <SmartImage
                src="/wp-content/uploads/2025/10/s3.jpg"
                alt="Traditional Indian culinary heritage at Crown Indian Cuisine Windang"
                fill
                sizes="(max-width: 1024px) 100vw, 570px"
                className="object-cover"
              />
            </div>
          </div>

          {/* Row 2: On-demand Kitchen Highlight + INDIAN CUISINE MADE PERFECT IN WOLLONGONG! */}
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <HomeVideoCard />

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
                  className="inline-flex rounded-full border border-[#FF9C00]/80 px-6 py-1.5 text-xs text-white transition hover:bg-[#FF9C00] hover:text-[#1A2D1F]"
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
        className="relative overflow-hidden bg-white bg-cover bg-center py-14 sm:py-16"
        style={{ backgroundImage: "url(/wp-content/uploads/2025/09/fg.png)" }}
      >
        <div className="absolute inset-0 bg-white/98" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1140px] px-4">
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
            <OccasionMenuTabs tabs={occasionTabs} />
          </div>
        </div>
      </section>

      {/* Section 5: Dark Emerald #15261B - DINE-IN OR TAKEAWAY / REFINED DINING OR COMFORT OF HOME */}
      <section
        className="relative bg-[#15261B] py-16 text-white"
        style={{
          backgroundImage:
            "url(/wp-content/uploads/2025/09/png-transparent-black-background-and-smoke-smoke-effect-smoke-wisp-of-smoke-thumbnail.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-[#15261B]/82" />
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
                  className="inline-flex rounded-full border border-[#FF9C00]/80 px-6 py-1.5 text-xs text-white transition hover:bg-[#FF9C00] hover:text-[#1A2D1F]"
                >
                  About Us
                </Link>
              </div>
            </div>

            <div className="relative h-72 overflow-hidden shadow-xl sm:h-96">
              <SmartImage
                src="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.11-AM.jpeg"
                alt="Crown Indian Cuisine Windang dining space"
                fill
                sizes="(max-width: 1024px) 100vw, 570px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Parallax Photo Banner - RESERVE A TABLE / OPEN HOURS */}
      <section
        className="relative bg-cover bg-center bg-no-repeat px-5 py-[100px] text-white md:bg-fixed"
        style={{
          backgroundImage:
            "url(/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.12-AM.jpeg)",
        }}
      >
        <div className="absolute inset-0 bg-black/[0.54]" />
        <div className="relative mx-auto max-w-[1400px] text-center">
          <h2 className="font-display -mb-2 text-[20px] leading-[30px] font-semibold text-[#FF9C00]">
            Reserve a Table
          </h2>
          <h2 className="font-display text-[34px] leading-[44px] font-normal text-white lg:text-[52px] lg:leading-[62px]">
            Open Hours
          </h2>
          <ul className="mt-4 space-y-[7px] text-[18px] leading-[28px] font-normal text-white">
            <li>Monday to Sunday</li>
            <li>Lunch 11:30 AM - 3:00 PM</li>
            <li>Dinner 4:30 PM - 9:30 PM</li>
          </ul>
          <div className="mt-[18px] flex justify-center">
            <a
              href={settings.orderOnlineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-nav inline-block rounded-[24px] border border-[#FF9C00] bg-[#FF9C00] px-[30px] py-[10px] text-[20px] leading-[24px] font-semibold text-[#1A2D1F] transition hover:border-[#293A2D] hover:bg-[#293A2D] hover:text-white"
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

            <TestimonialsCarousel testimonials={page.testimonials} />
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
