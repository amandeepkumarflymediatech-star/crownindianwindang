import type { Metadata } from "next";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getCmsInquiries,
  getCmsMedia,
  getCmsMenu,
  getCmsPages,
  getCmsPosts,
  getCmsSeoMap,
  getCmsSiteSettings,
} from "@/lib/cms-store";
import { getMysqlStatus } from "@/lib/mysql";
import { getStorageStatus } from "@/lib/storage";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin CMS - Crown Indian Cuisine Windang",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return <AdminLogin />;
  }

  const [site, pages, menu, posts, media, inquiries, seoMap, mysqlStatus, storageStatus] =
    await Promise.all([
      getCmsSiteSettings(),
      getCmsPages(),
      getCmsMenu(),
      getCmsPosts(true),
      getCmsMedia(),
      getCmsInquiries(),
      getCmsSeoMap(),
      getMysqlStatus(),
      getStorageStatus(),
    ]);

  const seoRecords = Object.values(seoMap).sort((a, b) => a.route.localeCompare(b.route));

  return (
    <AdminDashboard
      initialSite={site}
      initialPages={pages}
      initialMenu={menu}
      initialPosts={posts}
      initialMedia={media}
      initialInquiries={inquiries}
      initialSeo={seoRecords}
      mysqlStatus={mysqlStatus}
      storageStatus={storageStatus}
    />
  );
}
