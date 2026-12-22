import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { getCmsPage, getCmsSiteSettings } from "@/lib/cms-store";
import { buildNextMetadata, getJsonLdForRoute } from "@/lib/site-data";
import { JsonLd } from "@/components/JsonLd";
import { DynamicPageFaqSection } from "@/components/DynamicPageFaqSection";
import { InquiryForm } from "@/components/InquiryForm";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { getPublicTurnstileConfig } from "@/lib/turnstile";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = getCmsPage("contact-us");
  return buildNextMetadata("/contact-us/", {
    title: page.seoTitle,
    description: page.seoDescription,
    image: page.ogImage || page.heroImage || undefined,
  });
}

export default function ContactUsPage() {
  const page = getCmsPage("contact-us");
  const settings = getCmsSiteSettings();
  const jsonLd = getJsonLdForRoute("/contact-us/");

  const socials = [
    { label: "Facebook", href: settings.socials.facebook },
    { label: "Instagram", href: settings.socials.instagram },
    { label: "Twitter", href: settings.socials.twitter },
    { label: "Pinterest", href: settings.socials.pinterest },
    { label: "YouTube", href: settings.socials.youtube },
  ].filter((s) => Boolean(s.href));

  return (
    <>
      <JsonLd items={jsonLd} />

      <PageHeroBanner
        title={page.heading}
        backgroundImage="/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.10-AM.jpeg"
      />

      {/* Split Card: Photo-Backed Dark Left Info + Saffron #F99A08 Right Form */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-[1140px] px-5">
          <div className="grid overflow-hidden shadow-lg lg:grid-cols-2">
            {/* Left Column: Photo-Backed Contact Details */}
            <div
              className="relative bg-[#1A2D1F] bg-cover bg-center p-8 text-white sm:p-10"
              style={{
                backgroundImage:
                  "url(/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.12-AM-1.jpeg)",
              }}
            >
              <div className="absolute inset-0 bg-black/65" />
              <div className="relative space-y-6">
                <div>
                  <h2 className="font-display text-2xl text-white uppercase sm:text-[36px] sm:leading-[46px]">
                    Contact Us
                  </h2>
                  <div className="mt-2 h-1 w-full border-b-4 border-double border-white" />
                </div>

                <div>
                  <h3 className="font-display text-xl font-semibold text-white uppercase sm:text-[24px]">
                    Phone Number
                  </h3>
                  <a
                    href={`tel:${settings.phone}`}
                    className="mt-1 inline-flex items-center gap-2 text-base text-white hover:text-[#FF9C00]"
                  >
                    <Phone className="h-4 w-4 text-white" />
                    {settings.phone}
                  </a>
                </div>

                <div>
                  <h3 className="font-display text-xl font-semibold text-white uppercase sm:text-[24px]">
                    Email
                  </h3>
                  <a
                    href={`mailto:${settings.email}`}
                    className="mt-1 inline-flex items-center gap-2 break-all text-base text-white hover:text-[#FF9C00]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-white" />
                    {settings.email}
                  </a>
                </div>

                <div>
                  <h3 className="font-display text-xl font-semibold text-white uppercase sm:text-[24px]">
                    Address
                  </h3>
                  <p className="mt-1 inline-flex items-start gap-2 text-base text-white">
                    <MapPin className="mt-1 h-4 w-4 shrink-0 text-white" />
                    <span>{settings.address}</span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  {socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-white/40 px-3.5 py-1.5 text-xs font-medium text-white transition hover:border-[#FF9C00] hover:bg-[#FF9C00] hover:text-black"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Saffron #F99A08 Form Card */}
            <div className="bg-[#F99A08] p-8 sm:p-10">
              <div className="mb-6">
                <h2 className="font-display text-2xl text-white uppercase sm:text-[36px] sm:leading-[46px]">
                  Enter Your Details
                </h2>
                <div className="mt-2 h-1 w-full border-b-4 border-double border-white" />
              </div>

              <InquiryForm
                formType="contact"
                submitLabel="Submit"
                darkButton
                initialTurnstile={getPublicTurnstileConfig()}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Full-Width Google Maps Embed */}
      {settings.googleMapEmbedUrl && (
        <section className="w-full bg-white">
          <iframe
            title="Crown Indian Cuisine Windang Map"
            src={settings.googleMapEmbedUrl}
            width="100%"
            height="450"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block border-0"
          />
        </section>
      )}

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
