import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { getSessionUser } from "@/lib/auth";
import { getSite } from "@/lib/catalog";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const serif = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const sans = Outfit({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "From Heart to Hand", template: "%s · From Heart to Hand" },
  description:
    "Bliv fadder for et barn i Ghana. Månedlig støtte til skolegang, sygesikring og hverdagen — og en dagbog kun for dem, der støtter.",
  icons: { icon: "/logo.png" },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  const site = await getSite();
  return (
    <html lang="da">
      <body className={`${serif.variable} ${sans.variable}`}>
        <SiteHeader user={user} site={site} />
        <main>{children}</main>
        <SiteFooter site={site} />
      </body>
    </html>
  );
}
