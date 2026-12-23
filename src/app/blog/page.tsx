import type { Metadata } from "next";
import { getCmsPage, getCmsPosts } from "@/lib/cms-store";
import { buildNextMetadata } from "@/lib/site-data";
import { DynamicPageFaqSection } from "@/components/DynamicPageFaqSection";
import { BlogExplorer } from "@/components/BlogExplorer";
import { InquiryForm } from "@/components/InquiryForm";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { getPublicTurnstileConfig } from "@/lib/turnstile";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getCmsPage("blog");
  return buildNextMetadata("/blog/", {
    title: page.seoTitle,
    description: page.seoDescription,
    image: page.ogImage || page.heroImage || undefined,
  });
}

export default async function BlogPage() {
  const [page, posts, initialTurnstile] = await Promise.all([
    getCmsPage("blog"),
    getCmsPosts(),
    getPublicTurnstileConfig(),
  ]);

  return (
    <>
      <PageHeroBanner
        title={page.heading}
        backgroundImage="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.12-AM.jpeg"
      />

      <section className="bg-white py-12">
        <div className="mx-auto grid max-w-[1140px] items-start gap-8 px-4 sm:px-6 lg:grid-cols-12">
          {/* Left Dark #1A2D1F Contact Sidebar matching live /blog/ */}
          <aside className="rounded-xl bg-[#1A2D1F] p-6 text-white shadow-md sm:p-7 lg:sticky lg:top-24 lg:col-span-4">
            <h2 className="font-serif-heading mb-5 text-left text-[30px] leading-[40px] text-white">
              Contact Us
            </h2>
            <InquiryForm
              formType="contact"
              submitLabel="Submit"
              darkSurface
              initialTurnstile={initialTurnstile}
            />
          </aside>

          {/* Right Main Blog Posts 1-Column List */}
          <div className="min-w-0 lg:col-span-8">
            <BlogExplorer posts={posts} />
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
