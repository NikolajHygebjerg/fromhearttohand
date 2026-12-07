import { readDb } from "./db";
import { normalizeSite } from "./site";
import type { Appeal, ChildView, DB, Letter, Post, PublicUser, Sponsor, Sponsorship, StoredChild } from "./types";

export function supportFor(childId: string, sponsorships: Sponsorship[]) {
  return sponsorships
    .filter((item) => item.childId === childId)
    .reduce((sum, item) => sum + item.amount, 0);
}

function inAppSponsors(slug: string, db: DB): Sponsor[] {
  return db.sponsorships
    .filter((item) => item.childId === slug)
    .map((item) => ({
      name: db.users.find((user) => user.id === item.userId)?.name ?? "Fadder",
      amount: item.amount,
    }));
}

export function toView(child: StoredChild, db: DB): ChildView {
  const publishedSponsors = child.sponsors ?? [];
  const inApp = inAppSponsors(child.slug, db);
  const sponsors = [...publishedSponsors, ...inApp];
  const inAppSupport = supportFor(child.slug, db.sponsorships);
  if (child.monthly == null || child.missing == null || child.monthly <= 0) {
    return { ...child, sponsors, publishedSponsors, inAppSponsors: inApp, inAppSupport, remaining: null, coveredPct: null };
  }
  const remaining = Math.max(0, child.missing - inAppSupport);
  const coveredPct = Math.min(100, Math.max(0, Math.round(((child.monthly - remaining) / child.monthly) * 100)));
  return { ...child, sponsors, publishedSponsors, inAppSponsors: inApp, inAppSupport, remaining, coveredPct };
}

export async function getSite() {
  const db = await readDb();
  return normalizeSite(db.site);
}

export async function getChildViews() {
  const db = await readDb();
  return db.children.map((child) => toView(child, db));
}

export async function getChildView(slug: string) {
  const db = await readDb();
  const child = db.children.find((item) => item.slug === slug);
  if (!child) return null;
  return toView(child, db);
}

export async function postsFor(childId: string): Promise<Post[]> {
  return (await readDb())
    .posts.filter((post) => post.childId === childId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function appealsFor(childId: string): Promise<Appeal[]> {
  return (await readDb())
    .appeals.filter((appeal) => appeal.childId === childId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function lettersFor(childId: string): Promise<Letter[]> {
  return (await readDb())
    .letters.filter((letter) => letter.childId === childId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function userSponsorships(userId: string) {
  return (await readDb()).sponsorships.filter((item) => item.userId === userId);
}

export function toPublicUser(user: {
  id: string;
  name: string;
  email: string;
  role: PublicUser["role"];
  childIds: string[];
}): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    childIds: user.childIds,
  };
}

export async function canSeeJournal(user: PublicUser | null, childId: string, sponsorships?: Sponsorship[]) {
  const list = sponsorships ?? (await readDb()).sponsorships;
  if (!user) return false;
  if (user.role === "association") return true;
  if (user.role === "family") return user.childIds.includes(childId);
  return list.some((item) => item.userId === user.id && item.childId === childId);
}

export function canWriteJournal(user: PublicUser | null, childId: string) {
  if (!user) return false;
  if (user.role === "association") return true;
  if (user.role === "family") return user.childIds.includes(childId);
  return false;
}
