import type { Metadata } from "next";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { UpdateStatusBoard } from "@/components/UpdateStatusBoard";

export const metadata: Metadata = {
  title: "Website Audit & Implementation Status | Crown Indian Cuisine Windang",
  description:
    "Live status board tracking completed and pending website audit, technical, SEO, UX, and content updates.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function UpdateStatusPage() {
  return (
    <>
      <PageHeroBanner
        title="Website Update Status"
        backgroundImage="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.12-AM.jpeg"
      />

      <section className="bg-[#FFFAF3] py-12 sm:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <span className="inline-block rounded-full bg-[#FF9C00]/20 px-4 py-1 text-xs font-semibold tracking-wider text-[#b86e00] uppercase">
              Crown Indian Windang Website Audit Tracker
            </span>
            <h2 className="font-display mt-3 text-2xl tracking-wide text-[#1A2D1F] uppercase sm:text-3xl">
              Completed vs. Pending Audit Pointers
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#54595F]">
              Full tracker covering technical security, caching, structured data, partitioned sitemaps,
              SEO titles, booking &amp; mobile UX, opening hours, pricing, and content updates.
            </p>
          </div>

          <UpdateStatusBoard />
        </div>
      </section>
    </>
  );
}
