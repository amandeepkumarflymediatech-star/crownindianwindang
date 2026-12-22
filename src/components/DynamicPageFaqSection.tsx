import type { CmsFaqItem } from "@/lib/cms-types";
import { FaqAccordion } from "./FaqAccordion";

export function DynamicPageFaqSection({
  faqs,
  title = "FAQ",
  subtitle,
  showFaqs = true,
  variant = "dark",
}: {
  faqs?: CmsFaqItem[];
  title?: string;
  subtitle?: string;
  showFaqs?: boolean;
  variant?: "dark" | "light";
}) {
  if (showFaqs === false || !faqs || faqs.length === 0) return null;

  const activeFaqs = faqs.filter(
    (f) => f.active !== false && (f.question?.trim() || f.answer?.trim())
  );
  if (activeFaqs.length === 0) return null;

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: activeFaqs
      .filter((f) => f.question?.trim() && f.answer?.trim())
      .map((f) => ({
        "@type": "Question",
        name: f.question.trim(),
        acceptedAnswer: {
          "@type": "Answer",
          text: f.answer.trim(),
        },
      })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {variant === "dark" ? (
        <section
          className="relative bg-[#1A2D1F] py-14 sm:py-16"
          style={{
            backgroundImage:
              "url(/wp-content/uploads/2025/09/png-transparent-black-background-and-smoke-smoke-effect-smoke-wisp-of-smoke-thumbnail.png)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-[#1A2D1F]/90" />
          <div className="relative mx-auto max-w-[1140px] px-4 sm:px-5">
            <div className="mb-8 text-center">
              <h2 className="font-display text-2xl text-white uppercase sm:text-3xl">
                {title || "FAQ"}
              </h2>
              {subtitle && (
                <p className="mx-auto mt-2 max-w-2xl text-xs text-white/80 sm:text-sm">
                  {subtitle}
                </p>
              )}
            </div>
            <FaqAccordion items={activeFaqs} variant="dark" />
          </div>
        </section>
      ) : (
        <section className="bg-[#FFFAF3] py-14 sm:py-16">
          <div className="mx-auto max-w-[1140px] px-4 sm:px-5">
            <div className="mb-8 text-center">
              <h2 className="font-display text-2xl text-[#1A2D1F] uppercase sm:text-3xl">
                {title || "FAQ"}
              </h2>
              {subtitle && (
                <p className="mx-auto mt-2 max-w-2xl text-xs text-[#525c55] sm:text-sm">
                  {subtitle}
                </p>
              )}
            </div>
            <FaqAccordion items={activeFaqs} variant="light" />
          </div>
        </section>
      )}
    </>
  );
}
