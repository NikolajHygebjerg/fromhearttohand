import type { PublicUser } from "./types";

export type Viewer = {
  role: PublicUser["role"];
  childIds: string[];
  sponsoredIds: string[];
};

export type ChildLink = {
  href: string;
  label: string;
  tone: "primary" | "ghost" | "gold";
  wide?: boolean;
};

export function linksForChild(viewer: Viewer | null, slug: string, place: "card" | "story", childName = "") {
  const story = `/barn/${slug}`;
  const journal = `/barn/${slug}/dagbog`;
  const post = `${journal}#opslag`;
  const appeal = `${journal}#besked`;
  const support = `/stoet/${slug}`;

  if (!viewer) {
    return {
      relation: null as string | null,
      hint:
        place === "story"
          ? "Faddere får deres eget login til dagbogen. Familien og foreningen logger ind for at skrive."
          : null,
      links: [
        { href: support, label: "Støt", tone: "primary" },
        place === "card"
          ? { href: story, label: "Læs mere", tone: "ghost" }
          : { href: `/login?next=${journal}`, label: "Log ind", tone: "ghost" },
      ] as ChildLink[],
    };
  }

  if (viewer.role === "association") {
    return {
      relation: null,
      hint: "Opslag kan læses af fadderne. Beskeden går kun til dem, der støtter dette barn.",
      links: [
        { href: post, label: "Skriv opslag", tone: "primary" },
        { href: appeal, label: "Skriv til faddere", tone: "gold" },
      ] as ChildLink[],
    };
  }

  if (viewer.role === "family") {
    if (viewer.childIds.includes(slug)) {
      return {
        relation: "Jeres barn",
        hint: "Her skriver I historier og billeder, som fadderne kan læse.",
        links: [
          { href: post, label: "Skriv opslag", tone: "primary" },
          ...(place === "card" ? [{ href: story, label: "Læs mere", tone: "ghost" as const }] : []),
        ] as ChildLink[],
      };
    }
    return {
      relation: null,
      hint: "I skriver kun dagbog for jeres egne børn.",
      links: (place === "card" ? [{ href: story, label: "Læs mere", tone: "ghost" as const }] : []) as ChildLink[],
    };
  }

  if (viewer.sponsoredIds.includes(slug)) {
    const write =
      place === "story" && childName
        ? [{ href: `${journal}#til-barnet`, label: `Skriv til ${childName}`, tone: "primary" as const, wide: true }]
        : [];
    return {
      relation: "Du støtter",
      hint: "Du kan skrive en besked og sende billeder til barnet og familien. Svaret skrives af foreningen.",
      links: [
        ...write,
        { href: journal, label: "Dagbog", tone: write.length ? "ghost" : "primary" },
        place === "card"
          ? { href: story, label: "Læs mere", tone: "ghost" }
          : { href: support, label: "Støt mere", tone: "ghost" },
      ] as ChildLink[],
    };
  }

  return {
    relation: null,
    hint: "Når du støtter, får du adgang til dagbogen.",
    links: [
      { href: support, label: "Støt", tone: "primary" },
      ...(place === "card" ? [{ href: story, label: "Læs mere", tone: "ghost" as const }] : []),
    ] as ChildLink[],
  };
}
