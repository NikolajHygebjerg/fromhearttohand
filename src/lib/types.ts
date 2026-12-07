export type Role = "donor" | "family" | "association";

export type Sponsor = {
  name: string;
  amount: number;
};

export type Child = {
  slug: string;
  name: string;
  born: string;
  monthly: number | null;
  missing: number | null;
  goesTo: string;
  photo: string | null;
  story: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  childIds: string[];
};

export type Sponsorship = {
  id: string;
  userId: string;
  childId: string;
  amount: number;
  phone: string;
  createdAt: string;
};

export type Post = {
  id: string;
  childId: string;
  authorId: string;
  authorName: string;
  authorRole: Exclude<Role, "donor">;
  title: string;
  body: string;
  images: string[];
  createdAt: string;
};

export type Appeal = {
  id: string;
  childId: string;
  authorId: string;
  authorName: string;
  title: string;
  body: string;
  extraAmount: number | null;
  createdAt: string;
};

export type Letter = {
  id: string;
  childId: string;
  authorId: string;
  authorName: string;
  fromName?: string;
  toName?: string;
  from: "sponsor" | "family";
  body: string;
  images: string[];
  createdAt: string;
};

export type StoredChild = Child & {
  sponsors: Sponsor[];
  createId?: string;
};

export type SiteContent = {
  kicker: string;
  title: string;
  lead: string;
  statChildren: string;
  statNeeding: string;
  statGap: string;
  sectionTitle: string;
  sectionIntro: string;
  heroPhotos: (string | null)[];
  logo: string | null;
  footerTitle: string;
  footerAddress: string;
  footerEmail: string;
  footerNote: string;
};

export type DB = {
  users: User[];
  sponsorships: Sponsorship[];
  posts: Post[];
  appeals: Appeal[];
  letters: Letter[];
  children: StoredChild[];
  site: SiteContent;
};

export type ChildView = Child & {
  sponsors: Sponsor[];
  publishedSponsors: Sponsor[];
  inAppSponsors: Sponsor[];
  inAppSupport: number;
  remaining: number | null;
  coveredPct: number | null;
};

export type PublicUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  childIds: string[];
};

export type AuthResult = { ok: true } | { ok: false; error: string };

export type SupportResult =
  | {
      ok: true;
      email: string;
      password: string | null;
      childName: string;
      slug: string;
      existing: boolean;
    }
  | { ok: false; error: string };

export type WriteResult = { ok: true; donorCount?: number } | { ok: false; error: string };

export type ChildWriteResult = { ok: true; slug: string } | { ok: false; error: string };
