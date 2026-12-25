import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Folder, Tag } from "lucide-react";
import type { Metadata } from "next";
import {
  CORE_PAGE_SLUGS,
  findCmsPageBySlug,
  getCmsPostBySlug,
  getCmsPosts,
} from "@/lib/cms-store";
import {
  buildNextMetadata,
  getCategories,
  getTags,
} from "@/lib/site-data";
import { DynamicPageFaqSection } from "@/components/DynamicPageFaqSection";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { SmartImage } from "@/components/SmartImage";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const post = await getCmsPostBySlug(slug);
  if (post) {
    return buildNextMetadata(`/${slug}/`, {
      title: post.seoTitle || post.title,
      description: post.description || post.excerpt || undefined,
      image: post.featuredImage || undefined,
    });
  }

  const customPage = await findCmsPageBySlug(slug);
  if (customPage && !CORE_PAGE_SLUGS.has(slug)) {
    return buildNextMetadata(customPage.route || `/${slug}/`, {
      title: customPage.seoTitle || customPage.heading,
      description: customPage.seoDescription || customPage.subheading || undefined,
      image: customPage.ogImage || customPage.heroImage || undefined,
    });
  }

  return {};
}

export default async function DynamicSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getCmsPostBySlug(slug);

  if (post) {
    const allCategories = getCategories();
    const allTags = getTags();
    const allPosts = await getCmsPosts();
    const currentIndex = Math.max(0, allPosts.findIndex((p) => p.slug === slug));
    const relatedSet: typeof allPosts = [];
    if (allPosts.length > 1) {
      const seen = new Set<string>([slug]);
      const offsets = [1, 2, 3, 11, 21, 31];
      for (const off of offsets) {
        const candidate = allPosts[(currentIndex + off) % allPosts.length];
        if (candidate && !seen.has(candidate.slug)) {
          seen.add(candidate.slug);
          relatedSet.push(candidate);
        }
      }
      for (const candidate of allPosts) {
        if (relatedSet.length >= 6) break;
        if (!seen.has(candidate.slug)) {
          seen.add(candidate.slug);
          relatedSet.push(candidate);
        }
      }
    }
    const related = relatedSet;

    return (
      <>
        <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-12">
          <nav aria-label="Breadcrumb" className="mb-5 text-xs text-[#69727d]">
            <Link href="/" className="hover:text-[#0f1f14]">
              Home
            </Link>
            <span className="mx-2">/</span>
            <Link href="/blog/" className="hover:text-[#0f1f14]">
              Blog
            </Link>
            <span className="mx-2">/</span>
            <span className="text-[#0f1f14]">{post.title}</span>
          </nav>

          <header>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#525c55]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#ff9c00]" />
                <span>
                  Published:{" "}
                  <time dateTime={post.date}>
                    {new Date(post.date).toLocaleDateString("en-AU", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </time>
                </span>
                {post.modified && (
                  <span className="text-[#69727d]">
                    • Updated:{" "}
                    <time dateTime={post.modified}>
                      {new Date(post.modified).toLocaleDateString("en-AU", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </time>
                  </span>
                )}
              </span>

              {post.categories.map((catSlug) => {
                const cat = allCategories.find((c) => c.slug === catSlug);
                return (
                  <Link
                    key={catSlug}
                    href={`/category/${catSlug}/`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#1a2d1f]/5 px-3 py-1 font-medium text-[#0f1f14] hover:bg-[#ff9c00]/20"
                  >
                    <Folder className="h-3 w-3 text-[#ff9c00]" />
                    {cat?.name || catSlug}
                  </Link>
                );
              })}
            </div>

            <h1 className="font-serif-heading mt-4 text-2xl leading-tight text-[#0f1f14] sm:text-4xl">
              {post.title}
            </h1>
            <p className="mt-2 text-xs font-medium text-[#525c55]">
              By <span className="font-semibold text-[#1a2d1f]">Crown Indian Cuisine Windang</span> •{" "}
              <Link href="/our-menu/" className="text-[#b86e00] underline">
                View Menu
              </Link>{" "}
              •{" "}
              <Link href="/book-a-table/" className="text-[#b86e00] underline">
                Book a Table
              </Link>
            </p>
          </header>

          {post.featuredImage && (
            <div className="mt-7 overflow-hidden rounded-3xl border border-[#1a2d1f]/10 shadow-sm">
              <SmartImage
                src={post.featuredImage}
                alt={post.featuredImageAlt || post.title}
                width={1200}
                height={675}
                priority
                sizes="(max-width: 896px) 100vw, 896px"
                className="h-auto w-full object-cover"
              />
            </div>
          )}

          <div
            className="wp-prose mt-8 rounded-3xl border border-[#1a2d1f]/10 bg-white p-5 shadow-sm sm:p-10"
            dangerouslySetInnerHTML={{ __html: post.contentHtml }}
          />

          {post.tags && post.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#525c55]">
                <Tag className="h-3.5 w-3.5 text-[#ff9c00]" />
                Tags:
              </span>
              {post.tags.map((tagSlug) => {
                const t = allTags.find((x) => x.slug === tagSlug);
                return (
                  <Link
                    key={tagSlug}
                    href={`/tag/${tagSlug}/`}
                    className="rounded-full border border-[#1a2d1f]/15 bg-white px-3 py-1 text-xs text-[#0f1f14] hover:border-[#ff9c00]"
                  >
                    {t?.name || tagSlug}
                  </Link>
                );
              })}
            </div>
          )}
        </article>

        <section className="border-t border-[#1a2d1f]/10 bg-[#f2ece0] py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1a2d1f]/10 bg-white p-5 shadow-xs">
              <div>
                <h2 className="font-serif-heading text-lg font-semibold text-[#0f1f14]">
                  Dine In or Order Takeaway in Windang
                </h2>
                <p className="text-xs text-[#525c55]">
                  4/239 Windang Road, Windang NSW 2528 • Call 0242183242
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                <Link
                  href="/our-menu/"
                  className="rounded-full bg-[#FF9C00] px-4 py-2 text-[#1A2D1F] hover:bg-[#e08900]"
                >
                  Our Menu
                </Link>
                <Link
                  href="/offer/"
                  className="rounded-full border border-[#1A2D1F]/20 bg-white px-4 py-2 text-[#1A2D1F] hover:border-[#FF9C00]"
                >
                  Takeaway Deals
                </Link>
                <Link
                  href="/book-a-table/"
                  className="rounded-full bg-[#1A2D1F] px-4 py-2 text-white hover:bg-black"
                >
                  Book a Table
                </Link>
                <Link
                  href="/catering/"
                  className="rounded-full border border-[#1A2D1F]/20 bg-white px-4 py-2 text-[#1A2D1F] hover:border-[#FF9C00]"
                >
                  Catering
                </Link>
              </div>
            </div>

            <h2 className="font-serif-heading mb-6 text-2xl text-[#0f1f14]">
              More From Our Culinary Blog
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <article
                  key={p.slug}
                  className="overflow-hidden rounded-2xl border border-[#1a2d1f]/10 bg-white shadow-sm"
                >
                  {p.featuredImage && (
                    <Link href={`/${p.slug}/`} className="relative block aspect-[16/9] overflow-hidden">
                      <SmartImage
                        src={p.featuredImage}
                        alt={p.featuredImageAlt || p.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 360px"
                        className="object-cover"
                      />
                    </Link>
                  )}
                  <div className="p-4">
                    <h3 className="font-serif-heading line-clamp-2 text-lg text-[#0f1f14]">
                      <Link href={`/${p.slug}/`}>{p.title}</Link>
                    </h3>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </>
    );
  }

  // Fallback to custom Dynamic SEO Page from CMS
  const customPage = await findCmsPageBySlug(slug);
  if (!customPage || CORE_PAGE_SLUGS.has(slug)) {
    notFound();
  }

  return (
    <>
      <PageHeroBanner
        title={customPage.heading}
        subtitle={customPage.subheading || undefined}
        badge={customPage.badge || undefined}
        backgroundImage={
          customPage.heroImage ||
          "/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.11-AM-2.jpeg"
        }
      />

      {customPage.sections.length > 0 && (
        <section className="bg-white py-12 sm:py-16">
          <div className="mx-auto max-w-[1140px] space-y-8 px-4 sm:px-6">
            {customPage.sections.map((sec) => (
              <div
                key={sec.id}
                className="rounded-3xl border border-[#1a2d1f]/10 bg-[#faf7f0] p-6 shadow-xs sm:p-8"
              >
                {sec.heading && (
                  <h2 className="font-display text-xl text-[#1A2D1F] uppercase sm:text-2xl">
                    {sec.heading}
                  </h2>
                )}
                {sec.body && (
                  <div className="mt-3 space-y-3 text-sm leading-relaxed whitespace-pre-line text-[#363d39] sm:text-base">
                    {sec.body}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <DynamicPageFaqSection
        faqs={customPage.faqs}
        title={customPage.faqTitle || "Frequently Asked Questions"}
        subtitle={customPage.faqSubtitle}
        showFaqs={customPage.showFaqs}
        variant={customPage.faqVariant || "dark"}
      />

      <section className="border-t border-[#1a2d1f]/10 bg-[#FFFAF3] py-10">
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <div>
            <h2 className="font-serif-heading text-xl text-[#0f1f14]">
              Experience Crown Indian Cuisine Windang
            </h2>
            <p className="text-xs text-[#525c55] sm:text-sm">
              Dine in at 4/239 Windang Road or order fresh takeaway online.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/our-menu/"
              className="rounded-full bg-[#FF9C00] px-5 py-2.5 text-xs font-semibold text-[#0f1f14] hover:bg-[#e08900]"
            >
              Explore Our Menu
            </Link>
            <Link
              href="/book-a-table/"
              className="rounded-full border border-[#1a2d1f]/20 bg-white px-5 py-2.5 text-xs font-semibold text-[#0f1f14] hover:border-[#FF9C00]"
            >
              Book A Table
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
