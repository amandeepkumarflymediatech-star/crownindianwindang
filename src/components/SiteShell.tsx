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

  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setDrawerOpen(false);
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
      {/* Top Saffron Bar (#FF9C00) */}
      <div className="hidden bg-[#FF9C00] text-black lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1 font-nav text-[13px]">
          <div>
            <strong>Monday to Sunday</strong> &nbsp;&nbsp;04:00 PM 09:00 PM
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#1A2D1F]" />
            <span>{settings.address}</span>
          </div>
        </div>
      </div>

      {/* Main White Header Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#FF9C00]/35 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 sm:px-6">
          {/* Logo on Left (clean, no extra desktop button cluttering logo) */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex items-center justify-center rounded-lg border border-[#1A2D1F]/20 p-2 text-[#1A2D1F] transition hover:border-[#FF9C00] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="shrink-0">
              <img
                src={settings.logoDark}
                alt={settings.brandName}
                className="h-12 w-auto object-contain sm:h-16"
              />
            </Link>
          </div>

          {/* Center Horizontal Nav Links with subtle dividers matching live site */}
          <nav aria-label="Main navigation" className="hidden items-center lg:flex">
            {fullDesktopNav.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`relative border-r border-[#D1D1D1] px-3.5 py-0.5 text-[14px] font-normal whitespace-nowrap transition-colors xl:px-4 ${
                    active
                      ? "text-black after:absolute after:inset-x-3.5 after:-bottom-1 after:h-0.5 after:bg-[#1A2D1F]"
                      : "text-black hover:text-[#FF9C00]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <a
              href={settings.orderOnlineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-0.5 text-[14px] font-normal whitespace-nowrap text-black transition-colors hover:text-[#FF9C00] xl:px-4"
            >
              Order Online
            </a>
          </nav>

          {/* Right Pill Button + Sidebar Drawer Toggle */}
          <div className="flex items-center gap-2">
            <a
              href={settings.orderOnlineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-[#FF9C00] bg-[#1A2D1F] px-5 py-2 text-xs font-normal whitespace-nowrap text-white transition hover:border-black hover:bg-black sm:px-7 sm:py-2.5 sm:text-[15px]"
            >
              Order Online
            </a>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open sidebar"
              title="Quick Sidebar"
              className="hidden items-center justify-center rounded-full border border-[#1A2D1F]/20 p-2 text-[#1A2D1F] transition hover:border-[#FF9C00] hover:text-[#FF9C00] lg:inline-flex"
            >
              <PanelLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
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
                <img
                  src={settings.logoLight}
                  alt={settings.brandName}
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
      <main className="min-w-0 flex-1 pb-16 md:pb-0">{children}</main>

      <Footer settings={settings} />

      {/* Mobile Bottom Quick-Action Bar */}
      <nav
        aria-label="Mobile quick actions"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-white/10 bg-[#1A2D1F]/95 px-1 py-1.5 text-[11px] font-medium text-white backdrop-blur md:hidden"
      >
        <Link
          href="/"
          className={`flex flex-col items-center gap-0.5 rounded-lg py-1 ${
            pathname === "/" ? "text-[#FF9C00]" : "text-white/80"
          }`}
        >
          <Home className="h-4 w-4" />
          <span>Home</span>
        </Link>
        <Link
          href="/our-menu/"
          className={`flex flex-col items-center gap-0.5 rounded-lg py-1 ${
            pathname.startsWith("/our-menu") ? "text-[#FF9C00]" : "text-white/80"
          }`}
        >
          <Utensils className="h-4 w-4" />
          <span>Menu</span>
        </Link>
        <Link
          href="/book-a-table/"
          className={`flex flex-col items-center gap-0.5 rounded-lg py-1 ${
            pathname.startsWith("/book-a-table") ? "text-[#FF9C00]" : "text-white/80"
          }`}
        >
          <Calendar className="h-4 w-4" />
          <span>Book</span>
        </Link>
        <a
          href={settings.orderOnlineUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-0.5 rounded-lg py-1 text-[#FF9C00]"
        >
          <Sparkles className="h-4 w-4" />
          <span>Order</span>
        </a>
        <a
          href={`tel:${settings.phone}`}
          className="flex flex-col items-center gap-0.5 rounded-lg py-1 text-white/80"
        >
          <Phone className="h-4 w-4" />
          <span>Call</span>
        </a>
      </nav>
    </div>
  );
}
