import type { SiteContent } from "./types";

export function defaultSite(): SiteContent {
  return {
    kicker: "Ghana · månedligt fadderskab",
    title: "En hånd til et barn. En forskel for en familie.",
    lead: "Vil du hjælpe et barn eller et ungt menneske, og dermed hele familien, kan du starte en månedlig støtte herunder. Pengene går til skolegang, sygesikring, mad og det helt nære. Du kan også skrive til contact@fromhearttohand.dk.",
    statChildren: "børn og unge",
    statNeeding: "mangler stadig støtte",
    statGap: "mangler om måneden",
    sectionTitle: "Børnene",
    sectionIntro:
      "Herunder kan du se, hvem foreningen allerede hjælper. Under hvert billede står de få fakta, og derfra kan du læse historien eller begynde at støtte.",
    heroPhotos: [
      "/photos/1748-Kingsley.jpg",
      "/photos/1747-Christabell-2.jpg",
      "/photos/1761-Fredrick-3-2.jpg",
      "/photos/1712-Angela-1.jpg",
    ],
    logo: "/logo.png",
    footerTitle: "From Heart to Hand",
    footerAddress: "Saksagervej 26, 9760 Vrå",
    footerEmail: "contact@fromhearttohand.dk",
    footerNote: "MobilePay-knappen er en demonstration. Der trækkes ingen penge.",
  };
}

function text(value: unknown, fallback: string, max: number) {
  return typeof value === "string" ? value.slice(0, max) : fallback;
}

function ownPath(value: unknown) {
  if (typeof value !== "string" || !value.startsWith("/")) return null;
  if (value === "/logo.png") return value;
  if (/^\/photos\/[A-Za-z0-9._-]+$/.test(value)) return value;
  if (/^\/uploads\/[a-z0-9]+\.(jpg|png|webp)$/i.test(value)) return value;
  return null;
}

export function normalizeSite(value: unknown): SiteContent {
  const base = defaultSite();
  if (!value || typeof value !== "object" || Array.isArray(value)) return base;
  const site = value as Partial<SiteContent>;
  const incoming = Array.isArray(site.heroPhotos) ? site.heroPhotos : base.heroPhotos;
  const heroPhotos = [0, 1, 2, 3].map((index) => ownPath(incoming[index]));
  return {
    kicker: text(site.kicker, base.kicker, 90),
    title: text(site.title, base.title, 180),
    lead: text(site.lead, base.lead, 2500),
    statChildren: text(site.statChildren, base.statChildren, 60),
    statNeeding: text(site.statNeeding, base.statNeeding, 60),
    statGap: text(site.statGap, base.statGap, 60),
    sectionTitle: text(site.sectionTitle, base.sectionTitle, 80),
    sectionIntro: text(site.sectionIntro, base.sectionIntro, 2500),
    heroPhotos,
    logo: site.logo === null ? null : ownPath(site.logo) ?? base.logo,
    footerTitle: text(site.footerTitle, base.footerTitle, 80),
    footerAddress: text(site.footerAddress, base.footerAddress, 200),
    footerEmail: text(site.footerEmail, base.footerEmail, 120),
    footerNote: text(site.footerNote, base.footerNote, 400),
  };
}
