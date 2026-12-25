"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Calendar,
  ChefHat,
  Clock,
  Home,
  Images,
  Info,
  MapPin,
  Menu,
  PanelLeft,
  Phone,
  Settings,
  Sparkles,
  Utensils,
  X,
} from "lucide-react";
import type { SiteSettings } from "@/lib/cms-types";
import { Footer } from "./Footer";
import { ChristmasHeaderGarland, ChristmasOverlay } from "./ChristmasEffect";
import { SmartImage } from "./SmartImage";

function NavIcon({ name, className }: { name: string; className?: string }) {
  switch (name) {
    case "home":
      return <Home className={className} />;
    case "utensils":
      return <Utensils className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    case "chef":
      return <ChefHat className={className} />;
    case "images":
      return <Images className={className} />;
    case "book":
      return <BookOpen className={className} />;
    case "info":
      return <Info className={className} />;
    case "calendar":
      return <Calendar className={className} />;
    case "phone":
      return <Phone className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

export function SiteShell({
  settings,
  children,
}: {
  settings: SiteSettings;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    setDrawerOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setMobileMenuOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (isAdmin) {
    return <>{children}</>;
  }

  const headerItems = settings.navigation.filter((n) => n.showInHeader && n.href !== "/about-us/" && n.href !== "/gallery/");
  const navOrder = ["/", "/about-us/", "/our-menu/", "/offer/", "/catering/", "/blog/", "/book-a-table/", "/contact-us/"];
  const desktopNav = navOrder
    .map((href) => settings.navigation.find((n) => n.href === href))
    .filter((n): n is NonNullable<typeof n> => Boolean(n && n.showInHeader));
  const extraDesktop = headerItems.filter((n) => !navOrder.includes(n.href));
  const fullDesktopNav = [...desktopNav, ...extraDesktop];

  const sidebarItems = settings.navigation.filter((n) => n.showInSidebar);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname === href.slice(0, -1);
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Top Saffron Bar (#FF9C00) — Desktop >= 1025px matching live Elementor */}
      <div className="hidden bg-[#FF9C00] text-black min-[1025px]:block">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-1 font-nav text-[13px] xl:px-6">
          <div className="whitespace-nowrap">
            <strong>Monday to Sunday</strong> &nbsp;&nbsp;04:00 PM 09:00 PM
          </div>
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1A2D1F]" />
            <span>{settings.address}</span>
          </div>
        </div>
      </div>

      {/* Main White Header Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#FF9C00]/35 bg-white">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-2 px-5 py-2 md:px-7 min-[1025px]:px-5 min-[1025px]:py-1.5 xl:gap-4 xl:px-6">
          {/* Logo on Left (responsive sizing for mobile, iPad, and desktop) */}
          <Link href="/" className="shrink-0" onClick={() => setMobileMenuOpen(false)}>
            <SmartImage
              src={settings.logoDark}
              alt={settings.brandName}
              width={280}
              height={160}
              priority
              sizes="160px"
              className="h-14 w-auto object-contain md:h-16 min-[1025px]:h-14 xl:h-16"
            />
          </Link>

          {/* Center Horizontal Nav Links with subtle dividers matching live site (Desktop >= 1025px) */}
          <nav
            aria-label="Main navigation"
            className="hidden min-w-0 items-center justify-center min-[1025px]:flex"
          >
            {fullDesktopNav.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`relative border-r border-[#D1D1D1] px-2.5 py-0.5 text-[13px] font-normal whitespace-nowrap transition-colors last:border-r-0 min-[1180px]:px-3.5 min-[1180px]:text-[14px] 2xl:px-4 ${
                    active
                      ? "text-black after:absolute after:inset-x-2.5 after:-bottom-1 after:h-0.5 after:bg-[#1A2D1F] min-[1180px]:after:inset-x-3.5"
                      : "text-black hover:text-[#FF9C00]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Pill Button + Quick Sidebar (Desktop >= 1025px) & Elementor Burger Toggle (Mobile + iPad <= 1024px) */}
          <div className="ml-auto flex shrink-0 items-center gap-2 min-[1025px]:ml-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              className="inline-flex items-center justify-center rounded-[3px] bg-black/5 p-2 text-black transition hover:text-[#FF9C00] min-[1025px]:hidden"
            >
              {mobileMenuOpen ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
            </button>

            <a
              href={settings.orderOnlineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-full border border-[#FF9C00] bg-[#1A2D1F] px-5 py-2 text-[14px] font-normal whitespace-nowrap text-white transition hover:border-black hover:bg-black min-[1025px]:inline-flex xl:px-7 xl:py-2.5 xl:text-[15px]"
            >
              Order Online
            </a>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open sidebar"
              title="Quick Sidebar"
              className="hidden items-center justify-center rounded-full border border-[#1A2D1F]/20 p-2 text-[#1A2D1F] transition hover:border-[#FF9C00] hover:text-[#FF9C00] min-[1025px]:inline-flex"
            >
              <PanelLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
        <ChristmasHeaderGarland active={settings.enableChristmasEffect !== false} />

        {/* Full-Width Centered White Dropdown Menu on Mobile & iPad (<= 1024px) matching live Elementor menu */}
        {mobileMenuOpen && (
          <>
            <div
              className="fixed inset-0 -z-10 bg-black/25 min-[1025px]:hidden"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <nav
              aria-label="Mobile and tablet navigation"
              className="absolute inset-x-0 top-full z-50 max-h-[calc(100vh-80px)] overflow-y-auto border-t border-[#FF9C00]/35 bg-white shadow-xl min-[1025px]:hidden"
            >
              <ul className="flex flex-col">
                {fullDesktopNav.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex w-full items-center justify-center px-5 py-3 text-center text-[15px] font-normal leading-[28px] transition-colors ${
                          active
                            ? "bg-[#1A2D1F] text-[#FF9C00]"
                            : "bg-white text-black hover:bg-[#1A2D1F] hover:text-[#FF9C00]"
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </>
        )}
      </header>

      {/* Slide-out Responsive Sidebar Drawer (mobile, tablet & desktop) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-[#1A2D1F] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
              <Link href="/" onClick={() => setDrawerOpen(false)}>
                <SmartImage
                  src={settings.logoLight}
                  alt={settings.brandName}
                  width={180}
                  height={103}
                  sizes="140px"
                  className="h-12 w-auto object-contain"
                />
              </Link>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close sidebar"
                className="rounded-xl border border-white/20 p-2 text-white/80 hover:border-[#FF9C00] hover:text-[#FF9C00]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Sidebar navigation" className="sidebar-scroll flex-1 overflow-y-auto px-3 py-4">
              <p className="px-3 pb-2 text-[11px] font-semibold tracking-widest text-white/50 uppercase">
                Navigation
              </p>
              <ul className="space-y-1">
                {sidebarItems.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        onClick={() => setDrawerOpen(false)}
                        className={`font-nav flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                          active
                            ? "bg-[#FF9C00] text-[#1A2D1F] font-semibold"
                            : "text-white/85 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <NavIcon
                          name={item.icon}
                          className={`h-4 w-4 shrink-0 ${active ? "text-[#1A2D1F]" : "text-[#FF9C00]"}`}
                        />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {settings.sidebar.promoTitle && (
                <div className="mt-6 rounded-2xl border border-[#FF9C00]/35 bg-black/25 p-4">
                  <span className="inline-block rounded-full bg-[#FF9C00]/20 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#FF9C00] uppercase">
                    {settings.sidebar.promoBadge}
                  </span>
                  <p className="font-serif-heading mt-2 text-lg text-white">
                    {settings.sidebar.promoTitle}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-white/75">
                    {settings.sidebar.promoText}
                  </p>
                  <Link
                    href={settings.sidebar.promoCtaHref || "/offer/"}
                    onClick={() => setDrawerOpen(false)}
                    className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-[#FF9C00] px-4 py-2 text-xs font-semibold text-[#1A2D1F]"
                  >
                    {settings.sidebar.promoCtaLabel}
                  </Link>
                </div>
              )}

              {(settings.sidebar.showHoursWidget || settings.sidebar.showContactWidget) && (
                <div className="mt-4 space-y-2.5 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-white/80">
                  {settings.sidebar.showHoursWidget && (
                    <div className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF9C00]" />
                      <div>
                        <p className="font-semibold text-white">Open Daily</p>
                        <p className="text-white/75">{settings.hours.dailySummary}</p>
                      </div>
                    </div>
                  )}
                  {settings.sidebar.showContactWidget && (
                    <>
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF9C00]" />
                        <p className="text-white/75">{settings.address}</p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-[#FF9C00]" />
                        <a href={`tel:${settings.phone}`} className="font-semibold text-[#FF9C00]">
                          {settings.phone}
                        </a>
                      </div>
                    </>
                  )}
                </div>
              )}
            </nav>

            <div className="space-y-2 border-t border-white/10 p-3">
              <a
                href={settings.orderOnlineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center rounded-full bg-[#FF9C00] px-4 py-2.5 text-xs font-semibold text-[#1A2D1F]"
              >
                Order Online
              </a>
              <Link
                href="/admin/"
                onClick={() => setDrawerOpen(false)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-[11px] font-medium text-white/75 hover:border-[#FF9C00]"
              >
                <Settings className="h-3.5 w-3.5 text-[#FF9C00]" />
                Admin CMS
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="min-w-0 flex-1">{children}</main>

      <Footer settings={settings} />

      {settings.enableChristmasEffect !== false && <ChristmasOverlay />}
    </div>
  );
}
