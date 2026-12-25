import type { Metadata } from "next";
import { headers } from "next/headers";
import { Cinzel_Decorative, Gilda_Display, Jost, Poppins } from "next/font/google";
import "./globals.css";
import { SiteShell } from "@/components/SiteShell";
import { JsonLd } from "@/components/JsonLd";
import {
  GlobalBodyStartScripts,
  GlobalFooterScripts,
  GlobalHeadScripts,
} from "@/components/GlobalScripts";
import {
  getCmsSiteSettings,
  getDynamicFaqJsonLdForRoute,
  getDynamicRestaurantJsonLd,
} from "@/lib/cms-store";
import { getJsonLdForRoute, SITE_URL } from "@/lib/site-data";

const cinzel = Cinzel_Decorative({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const gilda = Gilda_Display({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-gilda",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Best Indian Restaurant in Windang | Indian Food Sydney - Crown Indian Cuisine Windang",
    template: "%s",
  },
  description:
    "Book your table at Crown Indian Cuisine, if you're looking for the best Indian restaurant in Windang. Call now!",
  icons: {
    icon: "/wp-content/uploads/2025/09/favnew.png",
    apple: "/wp-content/uploads/2025/09/favnew.png",
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const reqHeaders = await headers();
  const pathname = reqHeaders.get("x-pathname") || "/";
  const isAdminOrApi = pathname.startsWith("/admin") || pathname.startsWith("/api");

  const rawSettings = await getCmsSiteSettings();
  const settings = {
    ...rawSettings,
    turnstile: rawSettings.turnstile
      ? { ...rawSettings.turnstile, secretKey: "" }
      : undefined,
  };

  const headSchemas: unknown[] = [];
  if (!isAdminOrApi) {
    headSchemas.push(...(await getJsonLdForRoute(pathname)));
    headSchemas.push(await getDynamicRestaurantJsonLd());
    const faqSchema = await getDynamicFaqJsonLdForRoute(pathname);
    if (faqSchema) {
      headSchemas.push(faqSchema);
    }
  }

  return (
    <html
      lang="en-US"
      className={`${cinzel.variable} ${gilda.variable} ${jost.variable} ${poppins.variable}`}
    >
      <head>
        <link rel="profile" href="https://gmpg.org/xfn/11" />
        <JsonLd items={headSchemas} />
        {!isAdminOrApi && <GlobalHeadScripts tracking={settings.tracking} />}
      </head>
      <body className="min-h-screen antialiased">
        {!isAdminOrApi && <GlobalBodyStartScripts tracking={settings.tracking} />}
        <SiteShell settings={settings}>{children}</SiteShell>
        {!isAdminOrApi && <GlobalFooterScripts tracking={settings.tracking} />}
      </body>
    </html>
  );
}
