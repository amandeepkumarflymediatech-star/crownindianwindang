import type { Metadata } from "next";
import { Cinzel_Decorative, Gilda_Display, Jost, Poppins } from "next/font/google";
import "./globals.css";
import { SiteShell } from "@/components/SiteShell";
import { getCmsSiteSettings } from "@/lib/cms-store";
import { SITE_URL } from "@/lib/site-data";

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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const rawSettings = getCmsSiteSettings();
  const settings = {
    ...rawSettings,
    turnstile: rawSettings.turnstile
      ? { ...rawSettings.turnstile, secretKey: "" }
      : undefined,
  };

  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${gilda.variable} ${jost.variable} ${poppins.variable}`}
    >
      <body className="min-h-screen antialiased">
        <SiteShell settings={settings}>{children}</SiteShell>
      </body>
    </html>
  );
}
