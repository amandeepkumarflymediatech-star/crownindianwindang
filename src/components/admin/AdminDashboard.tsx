"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Bot,
  ExternalLink,
  FileText,
  HelpCircle,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Save,
  Settings,
  Trash2,
  Utensils,
  X,
} from "lucide-react";
import type {
  CmsInquiry,
  CmsMediaCard,
  CmsMenuCategory,
  CmsPageContent,
  CmsPost,
  CmsSeoRecord,
  SiteSettings,
} from "@/lib/cms-types";
import { MenuEditor } from "./MenuEditor";
import { PagesEditor } from "./PagesEditor";
import { PostsEditor } from "./PostsEditor";
import { MediaEditor } from "./MediaEditor";
import { SeoManager } from "./SeoManager";
import { FaqManager } from "./FaqManager";
import { AdminPagination } from "./AdminPagination";
import { swalConfirm, swalError, swalInfo, swalSuccess } from "@/lib/swal";

type AdminTab =
  | "overview"
  | "site"
  | "pages"
  | "faqs"
  | "menu"
  | "posts"
  | "media"
  | "crawlers"
  | "inquiries";

const ADMIN_TABS: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "site", label: "Site & Sidebar", icon: Settings },
  { id: "pages", label: "Pages & SEO", icon: FileText },
  { id: "faqs", label: "FAQs Manager", icon: HelpCircle },
  { id: "menu", label: "Menu Manager", icon: Utensils },
  { id: "posts", label: "Blog Posts", icon: BookOpen },
  { id: "media", label: "Offers & Gallery", icon: Images },
  { id: "crawlers", label: "SEO Manager", icon: Bot },
  { id: "inquiries", label: "Inquiries", icon: Inbox },
];

const NAV_LINKS_PER_PAGE = 10;
const INQUIRIES_PER_PAGE = 10;

export function AdminDashboard({
  initialSite,
  initialPages,
  initialMenu,
  initialPosts,
  initialMedia,
  initialInquiries,
  initialSeo,
  mysqlStatus,
  storageStatus,
}: {
  initialSite: SiteSettings;
  initialPages: Record<string, CmsPageContent>;
  initialMenu: { categories: CmsMenuCategory[] };
  initialPosts: CmsPost[];
  initialMedia: { offers: CmsMediaCard[]; gallery: CmsMediaCard[] };
  initialInquiries: CmsInquiry[];
  initialSeo: CmsSeoRecord[];
  mysqlStatus?: { connected: boolean; database: string; host: string; error?: string };
  storageStatus?: {
    mode: "sftp" | "local";
    connected: boolean;
    host?: string;
    remoteDir?: string;
    publicBaseUrl?: string;
    error?: string;
  };
}) {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [siteSubTab, setSiteSubTab] = useState<"details" | "sidebar" | "nav" | "captcha">(
    "details"
  );
  const [seoSubTab, setSeoSubTab] = useState<"routes" | "tracking" | "crawlers">("routes");
  const [navPage, setNavPage] = useState(1);
  const [inqPage, setInqPage] = useState(1);
  const [inqFilter, setInqFilter] = useState<"all" | CmsInquiry["status"]>("all");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [site, setSite] = useState<SiteSettings>(initialSite);
  const [pages, setPages] = useState<Record<string, CmsPageContent>>(initialPages);
  const [posts, setPosts] = useState<CmsPost[]>(initialPosts);
  const [seoRecords, setSeoRecords] = useState<CmsSeoRecord[]>(initialSeo);
  const [savingSite, setSavingSite] = useState(false);
  const [inquiries, setInquiries] = useState<CmsInquiry[]>(initialInquiries);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3500);
    if (/fail|error|required|invalid|cannot|unauthorized/i.test(msg)) {
      void swalError("Action Failed", msg);
    } else {
      void swalSuccess("Success", msg);
    }
  }

  async function handleLogout() {
    const ok = await swalConfirm(
      "Sign Out?",
      "You will be logged out of the Crown CMS admin panel.",
      "Sign Out"
    );
    if (!ok) return;
    await fetch("/api/admin/auth/", { method: "DELETE" });
    window.location.reload();
  }

  async function saveSite() {
    setSavingSite(true);
    try {
      const res = await fetch("/api/admin/site/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(site),
      });
      if (res.ok) notify("Site settings & sidebar saved live.");
      else notify("Failed to save site settings.");
    } finally {
      setSavingSite(false);
    }
  }

  async function refreshInquiries() {
    const res = await fetch("/api/admin/inquiries/", { cache: "no-store" });
    if (!res.ok) {
      void swalError("Load Failed", "Could not fetch inquiries.");
      return;
    }
    const data = (await res.json()) as { inquiries?: CmsInquiry[] };
    if (data.inquiries) {
      setInquiries(data.inquiries);
      void swalInfo("Inquiries Refreshed", `Loaded ${data.inquiries.length} inquiries.`);
    }
  }

  async function updateInquiryStatus(id: string, status: CmsInquiry["status"]) {
    const res = await fetch("/api/admin/inquiries/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      notify(`Inquiry marked as ${status}.`);
    } else {
      notify("Failed to update inquiry status.");
    }
  }

  async function deleteInquiry(id: string) {
    const ok = await swalConfirm(
      "Delete Inquiry?",
      "This booking/contact submission will be permanently deleted.",
      "Delete"
    );
    if (!ok) return;
    const res = await fetch(`/api/admin/inquiries/?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      notify("Inquiry deleted.");
    } else {
      notify("Failed to delete inquiry.");
    }
  }

  const totalDishes = initialMenu.categories.reduce((acc, c) => acc + c.items.length, 0);
  const newInquiryCount = inquiries.filter((i) => i.status === "new").length;

  const totalNavPages = Math.max(1, Math.ceil(site.navigation.length / NAV_LINKS_PER_PAGE));
  const safeNavPage = Math.min(navPage, totalNavPages);
  const visibleNavLinks = site.navigation.slice(
    (safeNavPage - 1) * NAV_LINKS_PER_PAGE,
    safeNavPage * NAV_LINKS_PER_PAGE
  );

  const filteredInquiries = inquiries.filter(
    (i) => inqFilter === "all" || i.status === inqFilter
  );
  const totalInqPages = Math.max(1, Math.ceil(filteredInquiries.length / INQUIRIES_PER_PAGE));
  const safeInqPage = Math.min(inqPage, totalInqPages);
  const visibleInquiries = filteredInquiries.slice(
    (safeInqPage - 1) * INQUIRIES_PER_PAGE,
    safeInqPage * INQUIRIES_PER_PAGE
  );

  const sidebarContent = (
    <div className="flex h-full min-h-0 flex-col bg-[#0f1f14] text-white">
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <img
            src="/wp-content/uploads/2025/09/whislod.png"
            alt="Crown Admin"
            className="h-8 w-auto object-contain"
          />
          <div>
            <p className="text-xs font-semibold text-[#ff9c00]">Crown CMS</p>
            <p className="text-[11px] text-white/60">Dynamic Admin</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="rounded-lg p-1.5 text-white/75 lg:hidden"
          aria-label="Close admin sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav
        aria-label="Admin sidebar navigation"
        className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-2.5"
      >
        {ADMIN_TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setDrawerOpen(false);
                if (t.id === "crawlers") {
                  void fetch("/api/admin/seo/")
                    .then((r) => (r.ok ? r.json() : null))
                    .then((d: { records?: CmsSeoRecord[] } | null) => {
                      if (d?.records) setSeoRecords(d.records);
                    })
                    .catch(() => {});
                }
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-1.5 text-sm font-medium transition ${
                active
                  ? "bg-[#ff9c00] font-semibold text-[#0f1f14]"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <t.icon className={`h-4 w-4 shrink-0 ${active ? "text-[#0f1f14]" : "text-[#ff9c00]"}`} />
                <span className="truncate">{t.label}</span>
              </span>
              {t.id === "inquiries" && newInquiryCount > 0 && (
                <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
                  {newInquiryCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="shrink-0 space-y-1.5 border-t border-white/10 p-3">
        <Link
          href="/"
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/20 px-3 py-2 text-xs font-semibold text-white hover:border-[#ff9c00]"
        >
          <ExternalLink className="h-3.5 w-3.5 text-[#ff9c00]" />
          View Live Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white/85 hover:bg-red-500/20 hover:text-red-200"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    /* Fixed viewport, no page scroll across /admin */
    <div className="flex h-dvh w-full overflow-hidden bg-[#faf7f0]">
      {/* Desktop Admin Sidebar */}
      <aside className="hidden h-full w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile / Tablet Admin Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60" onClick={() => setDrawerOpen(false)} />
          <aside className="relative z-10 h-full w-72 max-w-[85vw]">{sidebarContent}</aside>
        </div>
      )}

      {/* Main No-Scroll Workspace */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 items-center justify-between border-b border-[#1a2d1f]/10 bg-white px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin menu"
              className="rounded-xl border border-[#1a2d1f]/15 p-2 text-[#0f1f14] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-serif-heading text-lg text-[#0f1f14] sm:text-2xl">
              {ADMIN_TABS.find((t) => t.id === tab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {mysqlStatus && (
              <span
                title={mysqlStatus.error || `${mysqlStatus.host} / ${mysqlStatus.database}`}
                className={`hidden rounded-full px-3 py-1 text-[11px] font-semibold sm:inline-block ${
                  mysqlStatus.connected
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-amber-50 text-amber-800 border border-amber-200"
                }`}
              >
                {mysqlStatus.connected
                  ? `MySQL: ${mysqlStatus.database}`
                  : "MySQL: Fallback JSON"}
              </span>
            )}
            {storageStatus && (
              <span
                title={
                  storageStatus.error ||
                  (storageStatus.mode === "sftp"
                    ? `${storageStatus.host}:${storageStatus.remoteDir} → ${storageStatus.publicBaseUrl}`
                    : "Local public/wp-content/uploads/")
                }
                className={`hidden rounded-full px-3 py-1 text-[11px] font-semibold sm:inline-block ${
                  storageStatus.mode === "sftp"
                    ? storageStatus.connected
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-red-50 text-red-800 border border-red-200"
                    : "bg-slate-100 text-slate-700 border border-slate-200"
                }`}
              >
                {storageStatus.mode === "sftp"
                  ? storageStatus.connected
                    ? `Storage: WHM SFTP`
                    : `Storage: SFTP Error`
                  : "Storage: Local"}
              </span>
            )}
            {toast && (
              <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-50 px-3.5 py-1 text-xs font-medium text-emerald-900 sm:inline-block">
                {toast}
              </span>
            )}
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0f1f14] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e3a27]"
            >
              Live Site
              <ExternalLink className="h-3.5 w-3.5 text-[#ff9c00]" />
            </Link>
          </div>
        </header>

        {toast && (
          <div className="mx-4 mt-2 shrink-0 rounded-xl border border-emerald-500/30 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900 sm:hidden">
            {toast}
          </div>
        )}

        <main className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5 lg:p-6">
          {/* OVERVIEW TAB */}
          {tab === "overview" && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: "Dynamic SEO Pages",
                    value: Object.keys(pages).length,
                    sub: "Custom & core routes",
                    go: "pages" as AdminTab,
                  },
                  {
                    label: "Blogs & Articles",
                    value: posts.length,
                    sub: `${posts.filter((p) => p.published).length} published`,
                    go: "posts" as AdminTab,
                  },
                  {
                    label: "Menu Dishes",
                    value: totalDishes,
                    sub: `${initialMenu.categories.length} categories`,
                    go: "menu" as AdminTab,
                  },
                  {
                    label: "Inquiries",
                    value: inquiries.length,
                    sub: `${newInquiryCount} unread • ${initialMedia.offers.length} offers`,
                    go: "inquiries" as AdminTab,
                  },
                ].map((card) => (
                  <button
                    key={card.label}
                    type="button"
                    onClick={() => setTab(card.go)}
                    className="rounded-2xl border border-[#1a2d1f]/10 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#ff9c00]"
                  >
                    <p className="text-xs font-semibold tracking-wider text-[#525c55] uppercase">
                      {card.label}
                    </p>
                    <p className="font-display mt-2 text-3xl text-[#0f1f14]">{card.value}</p>
                    <p className="mt-1 text-xs text-[#b86e00]">{card.sub}</p>
                  </button>
                ))}
              </div>

              <div className="rounded-3xl bg-[#0f1f14] p-6 text-white sm:p-7">
                <h2 className="font-serif-heading text-2xl text-[#ff9c00]">
                  Dynamic Website Controls
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-white/80">
                  Every page, menu dish, blog post, offer banner, gallery image, and crawler file
                  reads dynamically from your CMS store. Updates made here reflect immediately.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setTab("pages")}
                    className="rounded-full bg-[#ff9c00] px-5 py-2 text-xs font-semibold text-[#0f1f14]"
                  >
                    Manage SEO Pages
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("faqs")}
                    className="rounded-full border border-white/25 px-5 py-2 text-xs font-semibold text-white"
                  >
                    Manage FAQ Sections
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("posts")}
                    className="rounded-full border border-white/25 px-5 py-2 text-xs font-semibold text-white"
                  >
                    Manage Blogs &amp; Articles
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("menu")}
                    className="rounded-full border border-white/25 px-5 py-2 text-xs font-semibold text-white"
                  >
                    Edit Menu
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("crawlers")}
                    className="rounded-full border border-white/25 px-5 py-2 text-xs font-semibold text-white"
                  >
                    Sitemap &amp; LLMs.txt
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* SITE & SIDEBAR TAB (Paginated via sub-tabs so zero scrolling) */}
          {tab === "site" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif-heading text-xl text-[#0f1f14] sm:text-2xl">
                    Site, Hours &amp; Sidebar Settings
                  </h2>
                  <p className="text-xs text-[#525c55]">
                    Configure contact info, opening hours, sidebar promo card, and navigation links.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingSite}
                  onClick={saveSite}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#ff9c00] px-5 py-2 text-xs font-semibold text-[#0f1f14] shadow-sm hover:bg-[#e08900]"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingSite ? "Saving..." : "Save Site Settings"}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { id: "details" as const, label: "Restaurant Details" },
                  { id: "sidebar" as const, label: "Sidebar Widget" },
                  { id: "nav" as const, label: `Navigation Links (${site.navigation.length})` },
                  { id: "captcha" as const, label: "Turnstile CAPTCHA" },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSiteSubTab(st.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      siteSubTab === st.id
                        ? "bg-[#0f1f14] text-white"
                        : "border border-[#1a2d1f]/15 bg-white text-[#0f1f14]"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {siteSubTab === "details" && (
                <div className="space-y-3 rounded-2xl border border-[#1a2d1f]/10 bg-white p-5 shadow-sm">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold">Brand Name</label>
                      <input
                        type="text"
                        value={site.brandName}
                        onChange={(e) => setSite({ ...site, brandName: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold">Phone</label>
                      <input
                        type="text"
                        value={site.phone}
                        onChange={(e) => setSite({ ...site, phone: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold">Email</label>
                      <input
                        type="email"
                        value={site.email}
                        onChange={(e) => setSite({ ...site, email: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold">Order Online URL</label>
                      <input
                        type="url"
                        value={site.orderOnlineUrl}
                        onChange={(e) => setSite({ ...site, orderOnlineUrl: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold">Address</label>
                      <input
                        type="text"
                        value={site.address}
                        onChange={(e) => setSite({ ...site, address: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold">Daily Hours Summary</label>
                      <input
                        type="text"
                        value={site.hours.dailySummary}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            hours: { ...site.hours, dailySummary: e.target.value },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {siteSubTab === "sidebar" && (
                <div className="space-y-3 rounded-2xl border border-[#1a2d1f]/10 bg-white p-5 shadow-sm">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold">Promo Badge</label>
                      <input
                        type="text"
                        value={site.sidebar.promoBadge}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            sidebar: { ...site.sidebar, promoBadge: e.target.value },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold">Promo Title</label>
                      <input
                        type="text"
                        value={site.sidebar.promoTitle}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            sidebar: { ...site.sidebar, promoTitle: e.target.value },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Promo Description</label>
                    <textarea
                      rows={2}
                      value={site.sidebar.promoText}
                      onChange={(e) =>
                        setSite({
                          ...site,
                          sidebar: { ...site.sidebar, promoText: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium">
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={site.sidebar.showHoursWidget}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            sidebar: { ...site.sidebar, showHoursWidget: e.target.checked },
                          })
                        }
                      />
                      Show Hours Widget in Sidebar
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={site.sidebar.showContactWidget}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            sidebar: { ...site.sidebar, showContactWidget: e.target.checked },
                          })
                        }
                      />
                      Show Contact Widget in Sidebar
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={site.enableChristmasEffect !== false}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            enableChristmasEffect: e.target.checked,
                          })
                        }
                      />
                      Enable Christmas Effect (Snow, Header Lights &amp; Tree)
                    </label>
                  </div>
                </div>
              )}

              {siteSubTab === "nav" && (
                <div className="space-y-3 rounded-2xl border border-[#1a2d1f]/10 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif-heading text-lg text-[#0f1f14]">
                      Sidebar &amp; Header Navigation Links
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        const next = [
                          ...site.navigation,
                          {
                            id: `nav-${Date.now()}`,
                            label: "New Link",
                            href: "/",
                            icon: "sparkles",
                            showInSidebar: true,
                            showInHeader: true,
                          },
                        ];
                        setSite({ ...site, navigation: next });
                        setNavPage(Math.ceil(next.length / NAV_LINKS_PER_PAGE));
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-[#0f1f14] px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Link
                    </button>
                  </div>

                  <div className="space-y-2">
                    {visibleNavLinks.map((nav) => {
                      const realIdx = site.navigation.findIndex((x) => x.id === nav.id);
                      return (
                        <div
                          key={nav.id}
                          className="grid gap-2 rounded-xl border border-[#1a2d1f]/10 bg-[#faf7f0] p-2.5 sm:grid-cols-12 sm:items-center"
                        >
                          <input
                            type="text"
                            value={nav.label}
                            onChange={(e) => {
                              const next = [...site.navigation];
                              next[realIdx] = { ...nav, label: e.target.value };
                              setSite({ ...site, navigation: next });
                            }}
                            className="rounded-lg border border-[#1a2d1f]/15 bg-white px-3 py-1.5 text-xs font-medium sm:col-span-4"
                          />
                          <input
                            type="text"
                            value={nav.href}
                            onChange={(e) => {
                              const next = [...site.navigation];
                              next[realIdx] = { ...nav, href: e.target.value };
                              setSite({ ...site, navigation: next });
                            }}
                            className="rounded-lg border border-[#1a2d1f]/15 bg-white px-3 py-1.5 text-xs sm:col-span-4"
                          />
                          <label className="flex items-center gap-1.5 text-xs sm:col-span-3">
                            <input
                              type="checkbox"
                              checked={nav.showInSidebar}
                              onChange={(e) => {
                                const next = [...site.navigation];
                                next[realIdx] = { ...nav, showInSidebar: e.target.checked };
                                setSite({ ...site, navigation: next });
                              }}
                            />
                            Show in Sidebar
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setSite({
                                ...site,
                                navigation: site.navigation.filter((x) => x.id !== nav.id),
                              })
                            }
                            className="text-red-600 hover:underline sm:col-span-1 sm:justify-self-end"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <AdminPagination
                    totalItems={site.navigation.length}
                    pageSize={NAV_LINKS_PER_PAGE}
                    currentPage={safeNavPage}
                    onPageChange={setNavPage}
                    label="links"
                  />
                </div>
              )}

              {siteSubTab === "captcha" && (
                <div className="space-y-3 rounded-2xl border border-[#1a2d1f]/10 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-serif-heading text-lg text-[#0f1f14]">
                        Cloudflare Turnstile (Contact Form CAPTCHA)
                      </h3>
                      <p className="text-xs text-[#525c55]">
                        Protects Contact Us, Book A Table, Catering, and Blog sidebar forms from spam.
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                        site.turnstile?.enabled &&
                        site.turnstile?.siteKey &&
                        site.turnstile?.secretKey
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {site.turnstile?.enabled &&
                      site.turnstile?.siteKey &&
                      site.turnstile?.secretKey
                        ? "Active"
                        : "Inactive / Needs Keys"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#faf7f0] p-3">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0f1f14]">
                      <input
                        type="checkbox"
                        checked={Boolean(site.turnstile?.enabled)}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            turnstile: {
                              enabled: e.target.checked,
                              siteKey: site.turnstile?.siteKey || "",
                              secretKey: site.turnstile?.secretKey || "",
                              theme: site.turnstile?.theme || "auto",
                            },
                          })
                        }
                      />
                      Enable Cloudflare Turnstile Verification on All Forms
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        setSite({
                          ...site,
                          turnstile: {
                            enabled: true,
                            siteKey: "1x00000000000000000000AA",
                            secretKey: "1x0000000000000000000000000000000AA",
                            theme: site.turnstile?.theme || "auto",
                          },
                        })
                      }
                      className="rounded-full border border-[#1a2d1f]/20 bg-white px-3 py-1 text-[11px] font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
                    >
                      Use Cloudflare Test Keys
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="text-xs font-semibold">
                        Site Key (or NEXT_PUBLIC_TURNSTILE_SITE_KEY)
                      </label>
                      <input
                        type="text"
                        value={site.turnstile?.siteKey || ""}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            turnstile: {
                              enabled: Boolean(site.turnstile?.enabled),
                              siteKey: e.target.value,
                              secretKey: site.turnstile?.secretKey || "",
                              theme: site.turnstile?.theme || "auto",
                            },
                          })
                        }
                        placeholder="0x4AAAAAAA..."
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold">
                        Secret Key (or TURNSTILE_SECRET_KEY)
                      </label>
                      <input
                        type="password"
                        value={site.turnstile?.secretKey || ""}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            turnstile: {
                              enabled: Boolean(site.turnstile?.enabled),
                              siteKey: site.turnstile?.siteKey || "",
                              secretKey: e.target.value,
                              theme: site.turnstile?.theme || "auto",
                            },
                          })
                        }
                        placeholder="0x4AAAAAAA..."
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold">Widget Theme</label>
                      <select
                        value={site.turnstile?.theme || "auto"}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            turnstile: {
                              enabled: Boolean(site.turnstile?.enabled),
                              siteKey: site.turnstile?.siteKey || "",
                              secretKey: site.turnstile?.secretKey || "",
                              theme: e.target.value as "auto" | "light" | "dark",
                            },
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 bg-white px-3 py-2 text-xs"
                      >
                        <option value="auto">Auto (Matches Form Surface)</option>
                        <option value="light">Light</option>
                        <option value="dark">Dark</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === "pages" && (
            <PagesEditor pages={pages} onPagesChange={setPages} onNotify={notify} />
          )}

          {tab === "faqs" && (
            <FaqManager pages={pages} onPagesChange={setPages} onNotify={notify} />
          )}

          {tab === "menu" && (
            <MenuEditor initialCategories={initialMenu.categories} onNotify={notify} />
          )}

          {tab === "posts" && (
            <PostsEditor posts={posts} onPostsChange={setPosts} onNotify={notify} />
          )}

          {tab === "media" && (
            <MediaEditor
              initialOffers={initialMedia.offers}
              initialGallery={initialMedia.gallery}
              onNotify={notify}
            />
          )}

          {/* SEO MANAGER TAB (Route SEO CRUD + Dynamic Sitemap/Robots/LLMs) */}
          {tab === "crawlers" && site.crawlers && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif-heading text-xl text-[#0f1f14] sm:text-2xl">
                    SEO Manager ({seoRecords.length} Routes)
                  </h2>
                  <p className="text-xs text-[#525c55]">
                    Create, edit, or delete SEO metadata per route and configure robots.txt, sitemap.xml &amp; llms.txt.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSeoSubTab("routes")}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      seoSubTab === "routes"
                        ? "bg-[#0f1f14] text-white"
                        : "border border-[#1a2d1f]/15 bg-white text-[#0f1f14]"
                    }`}
                  >
                    Route SEO Rules ({seoRecords.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSeoSubTab("tracking")}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      seoSubTab === "tracking"
                        ? "bg-[#0f1f14] text-white"
                        : "border border-[#1a2d1f]/15 bg-white text-[#0f1f14]"
                    }`}
                  >
                    Global Head, Footer &amp; GTM
                  </button>
                  <button
                    type="button"
                    onClick={() => setSeoSubTab("crawlers")}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      seoSubTab === "crawlers"
                        ? "bg-[#0f1f14] text-white"
                        : "border border-[#1a2d1f]/15 bg-white text-[#0f1f14]"
                    }`}
                  >
                    Sitemap, Robots &amp; LLMs.txt
                  </button>
                </div>
              </div>

              {seoSubTab === "routes" && (
                <SeoManager
                  records={seoRecords}
                  onRecordsChange={setSeoRecords}
                  onNotify={notify}
                />
              )}

              {seoSubTab === "tracking" && (
                <div className="space-y-4 rounded-2xl border border-[#1a2d1f]/10 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1a2d1f]/10 pb-3">
                    <div>
                      <h3 className="font-serif-heading text-lg text-[#0f1f14]">
                        Global Header, Body, Footer Scripts &amp; GTM / Analytics
                      </h3>
                      <p className="text-xs text-[#525c55]">
                        Pre-seeded with live site GA4 (G-T3E7TF6XYJ) &amp; Meta Pixel (1350421080116394). Add GTM, Search Console verification, or custom header/footer code.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={savingSite}
                      onClick={saveSite}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#ff9c00] px-5 py-2 text-xs font-semibold text-[#0f1f14] shadow-sm hover:bg-[#e08900]"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingSite ? "Saving..." : "Save Global Scripts"}
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="text-xs font-semibold text-[#0f1f14]">
                        Google Tag Manager ID (GTM)
                      </label>
                      <input
                        type="text"
                        value={site.tracking?.gtmId || ""}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            tracking: {
                              gtmId: e.target.value,
                              gaMeasurementId: site.tracking?.gaMeasurementId || "",
                              metaPixelId: site.tracking?.metaPixelId || "",
                              googleSiteVerification: site.tracking?.googleSiteVerification || "",
                              bingSiteVerification: site.tracking?.bingSiteVerification || "",
                              customHeadHtml: site.tracking?.customHeadHtml || "",
                              customBodyStartHtml: site.tracking?.customBodyStartHtml || "",
                              customFooterHtml: site.tracking?.customFooterHtml || "",
                            },
                          })
                        }
                        placeholder="GTM-XXXXXXX"
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#0f1f14]">
                        Google Analytics 4 ID (gtag.js)
                      </label>
                      <input
                        type="text"
                        value={site.tracking?.gaMeasurementId || ""}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            tracking: {
                              gtmId: site.tracking?.gtmId || "",
                              gaMeasurementId: e.target.value,
                              metaPixelId: site.tracking?.metaPixelId || "",
                              googleSiteVerification: site.tracking?.googleSiteVerification || "",
                              bingSiteVerification: site.tracking?.bingSiteVerification || "",
                              customHeadHtml: site.tracking?.customHeadHtml || "",
                              customBodyStartHtml: site.tracking?.customBodyStartHtml || "",
                              customFooterHtml: site.tracking?.customFooterHtml || "",
                            },
                          })
                        }
                        placeholder="G-T3E7TF6XYJ"
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#0f1f14]">
                        Meta / Facebook Pixel ID
                      </label>
                      <input
                        type="text"
                        value={site.tracking?.metaPixelId || ""}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            tracking: {
                              gtmId: site.tracking?.gtmId || "",
                              gaMeasurementId: site.tracking?.gaMeasurementId || "",
                              metaPixelId: e.target.value,
                              googleSiteVerification: site.tracking?.googleSiteVerification || "",
                              bingSiteVerification: site.tracking?.bingSiteVerification || "",
                              customHeadHtml: site.tracking?.customHeadHtml || "",
                              customBodyStartHtml: site.tracking?.customBodyStartHtml || "",
                              customFooterHtml: site.tracking?.customFooterHtml || "",
                            },
                          })
                        }
                        placeholder="1350421080116394"
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold text-[#0f1f14]">
                        Google Search Console Verification Code
                      </label>
                      <input
                        type="text"
                        value={site.tracking?.googleSiteVerification || ""}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            tracking: {
                              gtmId: site.tracking?.gtmId || "",
                              gaMeasurementId: site.tracking?.gaMeasurementId || "",
                              metaPixelId: site.tracking?.metaPixelId || "",
                              googleSiteVerification: e.target.value,
                              bingSiteVerification: site.tracking?.bingSiteVerification || "",
                              customHeadHtml: site.tracking?.customHeadHtml || "",
                              customBodyStartHtml: site.tracking?.customBodyStartHtml || "",
                              customFooterHtml: site.tracking?.customFooterHtml || "",
                            },
                          })
                        }
                        placeholder="google-site-verification content value"
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#0f1f14]">
                        Bing Webmaster Verification (msvalidate.01)
                      </label>
                      <input
                        type="text"
                        value={site.tracking?.bingSiteVerification || ""}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            tracking: {
                              gtmId: site.tracking?.gtmId || "",
                              gaMeasurementId: site.tracking?.gaMeasurementId || "",
                              metaPixelId: site.tracking?.metaPixelId || "",
                              googleSiteVerification: site.tracking?.googleSiteVerification || "",
                              bingSiteVerification: e.target.value,
                              customHeadHtml: site.tracking?.customHeadHtml || "",
                              customBodyStartHtml: site.tracking?.customBodyStartHtml || "",
                              customFooterHtml: site.tracking?.customFooterHtml || "",
                            },
                          })
                        }
                        placeholder="Bing verification token"
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 lg:grid-cols-3">
                    <div>
                      <label className="text-xs font-semibold text-[#0f1f14]">
                        Global Header HTML (&lt;head&gt;)
                      </label>
                      <textarea
                        rows={4}
                        value={site.tracking?.customHeadHtml || ""}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            tracking: {
                              gtmId: site.tracking?.gtmId || "",
                              gaMeasurementId: site.tracking?.gaMeasurementId || "",
                              metaPixelId: site.tracking?.metaPixelId || "",
                              googleSiteVerification: site.tracking?.googleSiteVerification || "",
                              bingSiteVerification: site.tracking?.bingSiteVerification || "",
                              customHeadHtml: e.target.value,
                              customBodyStartHtml: site.tracking?.customBodyStartHtml || "",
                              customFooterHtml: site.tracking?.customFooterHtml || "",
                            },
                          })
                        }
                        placeholder="<meta ... /> or <script>...</script>"
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 font-mono text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#0f1f14]">
                        Global Body Start HTML (after &lt;body&gt;)
                      </label>
                      <textarea
                        rows={4}
                        value={site.tracking?.customBodyStartHtml || ""}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            tracking: {
                              gtmId: site.tracking?.gtmId || "",
                              gaMeasurementId: site.tracking?.gaMeasurementId || "",
                              metaPixelId: site.tracking?.metaPixelId || "",
                              googleSiteVerification: site.tracking?.googleSiteVerification || "",
                              bingSiteVerification: site.tracking?.bingSiteVerification || "",
                              customHeadHtml: site.tracking?.customHeadHtml || "",
                              customBodyStartHtml: e.target.value,
                              customFooterHtml: site.tracking?.customFooterHtml || "",
                            },
                          })
                        }
                        placeholder="<noscript>...</noscript>"
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 font-mono text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#0f1f14]">
                        Global Footer HTML (before &lt;/body&gt;)
                      </label>
                      <textarea
                        rows={4}
                        value={site.tracking?.customFooterHtml || ""}
                        onChange={(e) =>
                          setSite({
                            ...site,
                            tracking: {
                              gtmId: site.tracking?.gtmId || "",
                              gaMeasurementId: site.tracking?.gaMeasurementId || "",
                              metaPixelId: site.tracking?.metaPixelId || "",
                              googleSiteVerification: site.tracking?.googleSiteVerification || "",
                              bingSiteVerification: site.tracking?.bingSiteVerification || "",
                              customHeadHtml: site.tracking?.customHeadHtml || "",
                              customBodyStartHtml: site.tracking?.customBodyStartHtml || "",
                              customFooterHtml: e.target.value,
                            },
                          })
                        }
                        placeholder="<script>...</script>"
                        className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 font-mono text-[11px]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {seoSubTab === "crawlers" && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: "Open /sitemap_index.xml", href: "/sitemap_index.xml" },
                        { label: "post-sitemap.xml", href: "/post-sitemap.xml" },
                        { label: "page-sitemap.xml", href: "/page-sitemap.xml" },
                        { label: "category-sitemap.xml", href: "/category-sitemap.xml" },
                        { label: "Open /robots.txt", href: "/robots.txt" },
                        { label: "Open /llms.txt", href: "/llms.txt" },
                      ].map((ep) => (
                        <a
                          key={ep.href}
                          href={ep.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#1a2d1f]/20 bg-white px-4 py-1.5 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
                        >
                          {ep.label}
                          <ExternalLink className="h-3.5 w-3.5 text-[#ff9c00]" />
                        </a>
                      ))}
                    </div>
                    <button
                      type="button"
                      disabled={savingSite}
                      onClick={saveSite}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#ff9c00] px-5 py-2 text-xs font-semibold text-[#0f1f14] shadow-sm hover:bg-[#e08900]"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingSite ? "Saving..." : "Save Crawler Settings"}
                    </button>
                  </div>

                  <div className="grid gap-4 lg:grid-cols-2">
                    <div className="space-y-3 rounded-2xl border border-[#1a2d1f]/10 bg-white p-4 shadow-sm">
                      <h3 className="font-serif-heading text-lg text-[#0f1f14]">
                        robots.txt &amp; sitemap.xml Rules
                      </h3>
                      <div>
                        <label className="text-xs font-semibold">Allow Paths (comma-separated)</label>
                        <input
                          type="text"
                          value={site.crawlers.robotsAllow.join(", ")}
                          onChange={(e) =>
                            setSite({
                              ...site,
                              crawlers: {
                                ...site.crawlers!,
                                robotsAllow: e.target.value
                                  .split(",")
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              },
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold">Disallow Paths (comma-separated)</label>
                        <input
                          type="text"
                          value={site.crawlers.robotsDisallow.join(", ")}
                          onChange={(e) =>
                            setSite({
                              ...site,
                              crawlers: {
                                ...site.crawlers!,
                                robotsDisallow: e.target.value
                                  .split(",")
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              },
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-sm"
                        />
                      </div>
                      <div className="space-y-1.5 pt-1 text-xs font-medium">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={site.crawlers.robotsIncludeSitemap}
                            onChange={(e) =>
                              setSite({
                                ...site,
                                crawlers: { ...site.crawlers!, robotsIncludeSitemap: e.target.checked },
                              })
                            }
                          />
                          Include Sitemap URL in robots.txt
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={site.crawlers.sitemapIncludeCategories}
                            onChange={(e) =>
                              setSite({
                                ...site,
                                crawlers: {
                                  ...site.crawlers!,
                                  sitemapIncludeCategories: e.target.checked,
                                },
                              })
                            }
                          />
                          Include Category Archives in sitemap.xml
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={site.crawlers.sitemapIncludeTags}
                            onChange={(e) =>
                              setSite({
                                ...site,
                                crawlers: { ...site.crawlers!, sitemapIncludeTags: e.target.checked },
                              })
                            }
                          />
                          Include Tag Archives in sitemap.xml
                        </label>
                      </div>
                    </div>

                    <div className="space-y-3 rounded-2xl border border-[#1a2d1f]/10 bg-white p-4 shadow-sm">
                      <h3 className="font-serif-heading text-lg text-[#0f1f14]">
                        llms.txt / llms.text Content
                      </h3>
                      <div>
                        <label className="text-xs font-semibold">AI Overview Summary</label>
                        <textarea
                          rows={3}
                          value={site.crawlers.llmsSummary}
                          onChange={(e) =>
                            setSite({
                              ...site,
                              crawlers: { ...site.crawlers!, llmsSummary: e.target.value },
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold">Extra Notes for AI Assistants</label>
                        <textarea
                          rows={3}
                          value={site.crawlers.llmsExtraNotes}
                          onChange={(e) =>
                            setSite({
                              ...site,
                              crawlers: { ...site.crawlers!, llmsExtraNotes: e.target.value },
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* INQUIRIES TAB (Paginated) */}
          {tab === "inquiries" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif-heading text-xl text-[#0f1f14] sm:text-2xl">
                    Bookings &amp; Inquiries ({filteredInquiries.length})
                  </h2>
                  <p className="text-xs text-[#525c55]">
                    Submissions from Book A Table, Catering, and Contact Us forms.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={refreshInquiries}
                    className="inline-flex items-center gap-1 rounded-full border border-[#1a2d1f]/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
                  >
                    <RefreshCw className="h-3.5 w-3.5 text-[#ff9c00]" />
                    Refresh
                  </button>
                  {(["all", "new", "confirmed", "archived"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setInqFilter(st);
                        setInqPage(1);
                      }}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                        inqFilter === st
                          ? "bg-[#0f1f14] text-white"
                          : "border border-[#1a2d1f]/15 bg-white text-[#0f1f14]"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {visibleInquiries.length === 0 ? (
                <div className="rounded-2xl border border-[#1a2d1f]/10 bg-white p-10 text-center text-sm text-[#525c55]">
                  No inquiries match this filter.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {visibleInquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-[#1a2d1f]/10 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                    >
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#ff9c00]/20 px-2 py-0.5 text-[10px] font-semibold text-[#b86e00] uppercase">
                            {inq.formType}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                              inq.status === "confirmed"
                                ? "bg-emerald-100 text-emerald-800"
                                : inq.status === "archived"
                                ? "bg-gray-100 text-gray-600"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {inq.status}
                          </span>
                          <span className="text-[11px] text-[#69727d]">
                            {new Date(inq.createdAt).toLocaleString("en-AU")}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-[#0f1f14]">
                          {inq.name} • {inq.phone} • {inq.email}
                        </p>
                        {inq.message && (
                          <p className="line-clamp-1 text-xs text-[#363d39]">{inq.message}</p>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateInquiryStatus(inq.id, "confirmed")}
                          className="rounded-full border border-emerald-300 px-3 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => updateInquiryStatus(inq.id, "archived")}
                          className="rounded-full border border-gray-300 px-3 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                        >
                          Archive
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteInquiry(inq.id)}
                          className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <AdminPagination
                totalItems={filteredInquiries.length}
                pageSize={INQUIRIES_PER_PAGE}
                currentPage={safeInqPage}
                onPageChange={setInqPage}
                label="inquiries"
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
