import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { SiteSettings } from "@/lib/cms-types";

export function Footer({ settings }: { settings: SiteSettings }) {
  const quickLinks = [
    { href: "/", label: "Home" },
    { href: "/about-us/", label: "About Us" },
    { href: "/our-menu/", label: "Our Menu" },
    { href: "/gallery/", label: "Gallery" },
    { href: settings.orderOnlineUrl, label: "Order Online", external: true },
    { href: "/book-a-table/", label: "Book A Table" },
    { href: "/contact-us/", label: "Contact Us" },
  ];

  const footerTimings = [
    { day: "Sunday", hours: "4:00 PM - 9:00 PM" },
    { day: "Monday", hours: "4:00 PM - 9:00 PM" },
    { day: "Tuesday", hours: "4:00 PM - 9:00 PM" },
    { day: "Wednesday", hours: "4:00 PM - 9:00 PM" },
    { day: "Thursday", hours: "4:00 PM - 9:00 PM" },
    { day: "Friday", hours: "4:00 PM - 9:00 PM" },
    { day: "Saturday", hours: "4:00 PM - 9:00 PM" },
  ];

  return (
    <footer
      className="relative bg-[#1A2D1F] bg-cover bg-center text-white"
      style={{
        backgroundImage:
          "url(/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.11-AM-1.jpeg)",
      }}
    >
      <div className="absolute inset-0 bg-[#1A2D1F]/85" />

      <div className="relative mx-auto grid max-w-[1400px] grid-cols-1 gap-8 px-5 py-12 sm:px-8 md:grid-cols-2 md:gap-10 min-[1025px]:grid-cols-[1.25fr_0.75fr_1.05fr_1.15fr] min-[1025px]:gap-7 xl:gap-10 xl:px-6 xl:py-14">
        {/* Column 1: Logo + Description + Socials + Google Map (exact screenshot layout) */}
        <div>
          <Link href="/" className="inline-block">
            <img
              src={settings.logoLight}
              alt={settings.brandName}
              width={180}
              height={103}
              className="h-20 w-auto object-contain"
            />
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-white/90">
            {settings.footer.aboutText}
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            {settings.socials.facebook && (
              <a
                href={settings.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1A2D1F] transition hover:bg-[#FF9C00]"
                aria-label="Facebook"
              >
                f
              </a>
            )}
            {settings.socials.instagram && (
              <a
                href={settings.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1A2D1F] transition hover:bg-[#FF9C00]"
                aria-label="Instagram"
              >
                in
              </a>
            )}
            {settings.socials.youtube && (
              <a
                href={settings.socials.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1A2D1F] transition hover:bg-[#FF9C00]"
                aria-label="YouTube"
              >
                ▶
              </a>
            )}
          </div>

          {settings.googleMapEmbedUrl && (
            <div className="mt-5 max-w-sm overflow-hidden rounded-lg border border-white/25 shadow-md md:max-w-none">
              <iframe
                title="Crown Indian Cuisine Windang Map"
                src={settings.googleMapEmbedUrl}
                width="100%"
                height="160"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="block w-full border-0"
              />
            </div>
          )}
        </div>

        {/* Column 2: Quick Links */}
        <div className="min-[1025px]:text-center">
          <h2 className="font-display text-xl tracking-wide text-white uppercase xl:text-[22px]">
            Quick Links
          </h2>
          <ul className="mt-4 space-y-2.5 text-[15px] text-white/90 xl:mt-5">
            {quickLinks.map((link) => (
              <li key={link.label}>
                {link.external ? (
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-[#FF9C00]"
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link href={link.href} className="transition hover:text-[#FF9C00]">
                    {link.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Contact Us */}
        <div className="min-w-0">
          <h2 className="font-display text-xl tracking-wide text-white uppercase xl:text-[22px]">
            Contact Us
          </h2>
          <ul className="mt-4 space-y-3.5 text-[14px] text-white/90 xl:mt-5 xl:text-[15px]">
            <li>
              <a href={`tel:${settings.phone}`} className="inline-flex items-center gap-2.5 hover:text-[#FF9C00]">
                <Phone className="h-4 w-4 shrink-0 text-white" />
                {settings.phone}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${settings.email}`}
                className="inline-flex items-center gap-2.5 break-all hover:text-[#FF9C00]"
              >
                <Mail className="h-4 w-4 shrink-0 text-white" />
                {settings.email}
              </a>
            </li>
            <li className="inline-flex items-start gap-2.5">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-white" />
              <span>{settings.address}</span>
            </li>
          </ul>
        </div>

        {/* Column 4: Timings */}
        <div className="min-w-0">
          <h2 className="font-display text-xl tracking-wide text-white uppercase xl:text-[22px]">
            Timings
          </h2>
          <ul className="mt-4 space-y-2 text-[13px] text-white/90 xl:mt-5 xl:text-[14px]">
            {footerTimings.map((t) => (
              <li key={t.day} className="flex items-center gap-2 whitespace-nowrap">
                <Clock className="h-3.5 w-3.5 shrink-0 text-white" />
                <span>
                  {t.day}........ {t.hours}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="relative border-t border-[#3B3B3B] px-5 py-4 text-center text-[13px] font-medium text-white sm:text-[14px]">
        {settings.footer.copyright}
      </div>

      {/* Floating Bottom-Left Action Pills matching live desktop screenshot */}
      <div className="fixed bottom-4 left-4 z-30 hidden flex-col gap-2 min-[1025px]:flex">
        <a
          href={`tel:${settings.phone}`}
          className="rounded-full bg-[#FF9C00] px-4 py-1.5 text-center text-xs font-medium text-white shadow-md transition hover:bg-[#e08900]"
        >
          Call Now
        </a>
        <a
          href={settings.orderOnlineUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-[#FF9C00] px-4 py-1.5 text-center text-xs font-medium text-white shadow-md transition hover:bg-[#e08900]"
        >
          Order Online
        </a>
        <Link
          href="/book-a-table/"
          className="rounded-full bg-[#FF9C00] px-4 py-1.5 text-center text-xs font-medium text-white shadow-md transition hover:bg-[#e08900]"
        >
          Book A Table
        </Link>
      </div>
    </footer>
  );
}
