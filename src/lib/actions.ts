"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearSession, getSessionUser, setSession } from "./auth";
import { userSponsorships } from "./catalog";
import { readDb, saveUpload, SaveConflictError, updateDb } from "./db";
import { firstName } from "./format";
import { fitWebImage, ImageFitError } from "./images";
import { makeId, makePassword, verifyPassword, hashPassword } from "./password";
import type { AuthResult, ChildWriteResult, SiteContent, Sponsor, SupportResult, WriteResult } from "./types";

function emailOf(value: FormDataEntryValue | null) {
  return String(value ?? "").trim().toLowerCase();
}

async function findChild(slug: string) {
  return (await readDb()).children.find((child) => child.slug === slug) ?? null;
}

async function requireAdmin() {
  const user = await getSessionUser();
  if (!user || user.role !== "association") return null;
  return user;
}

function slugify(name: string) {
  const base = name
    .toLowerCase()
    .replace(/æ/g, "ae")
    .replace(/ø/g, "oe")
    .replace(/å/g, "aa")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || "barn";
}

function uniqueSlug(name: string, taken: { slug: string }[]) {
  const base = slugify(name);
  const used = new Set(taken.map((item) => item.slug));
  if (!used.has(base)) return base;
  let number = 2;
  while (used.has(`${base}-${number}`)) number += 1;
  return `${base}-${number}`;
}

function wholeKr(value: FormDataEntryValue | null, label: string) {
  const raw = String(value ?? "").trim();
  if (!raw) return { ok: true as const, amount: null };
  if (!/^\d+$/.test(raw)) return { ok: false as const, error: `${label} skal være et helt tal.` };
  const amount = Number(raw);
  if (amount > 100000) return { ok: false as const, error: `${label} er for højt.` };
  return { ok: true as const, amount };
}

function parseSponsors(value: FormDataEntryValue | null): { ok: true; sponsors: Sponsor[] } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(String(value ?? "[]"));
  } catch {
    return { ok: false, error: "Fadderlisten kunne ikke læses." };
  }
  if (!Array.isArray(parsed)) return { ok: false, error: "Fadderlisten kunne ikke læses." };
  const sponsors: Sponsor[] = [];
  for (const item of parsed) {
    const record = item as { name?: unknown; amount?: unknown };
    const name = String(record?.name ?? "").trim();
    const raw = String(record?.amount ?? "").trim();
    if (!name && !raw) continue;
    if (name.length < 2) return { ok: false, error: "Skriv navnet på fadderen." };
    if (!/^\d+$/.test(raw)) return { ok: false, error: "Fadderbeløbet skal være et helt tal." };
    const amount = Number(raw);
    if (amount > 100000) return { ok: false, error: "Fadderbeløbet er for højt." };
    sponsors.push({ name, amount });
  }
  return { ok: true, sponsors };
}

export async function loginAction(formData: FormData): Promise<AuthResult> {
  const email = emailOf(formData.get("email"));
  const password = String(formData.get("password") ?? "");
  const user = (await readDb()).users.find((item) => item.email === email);
  if (!user || !verifyPassword(password, user.password)) {
    return { ok: false, error: "E-mail eller kode er ikke rigtig." };
  }
  await setSession(user.id);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function logout() {
  await clearSession();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function createSupport(input: {
  slug: string;
  name: string;
  email: string;
  phone: string;
  amount: number;
}): Promise<SupportResult> {
  const child = await findChild(input.slug);
  if (!child) return { ok: false, error: "Vi kan ikke finde barnet." };

  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.replace(/\s+/g, "");
  const amount = Math.round(Number(input.amount));

  if (name.length < 2) return { ok: false, error: "Skriv dit navn." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Skriv en gyldig e-mail. Den bliver dit login." };
  }
  if (!/^\d{8}$/.test(phone)) {
    return { ok: false, error: "Mobilnummeret skal være 8 cifre." };
  }
  if (!Number.isFinite(amount) || amount < 50 || amount > 10000) {
    return { ok: false, error: "Beløbet skal være mellem 50 og 10.000 kr. om måneden." };
  }

  const session = await getSessionUser();
  if (session && session.role !== "donor") {
    return {
      ok: false,
      error: "Du er logget ind som forening eller familie. Log ud for at oprette en fadderkonto.",
    };
  }

  const draftUserId = makeId();
  const sponsorshipId = makeId();
  const createdAt = new Date().toISOString();
  const password = makePassword();
  const passwordHash = hashPassword(password);

  type StoredSupport =
    | { ok: false; error: string }
    | {
        ok: true;
        userId: string;
        email: string;
        password: string | null;
        childName: string;
        slug: string;
        existing: boolean;
      };

  let saved: StoredSupport;
  try {
    saved = await updateDb((db): { write: boolean; result: StoredSupport } => {
      if (db.sponsorships.some((item) => item.id === sponsorshipId)) {
        const user =
          db.users.find((item) => item.id === draftUserId) ?? db.users.find((item) => item.email === email);
        if (!user) return { write: false, result: { ok: false as const, error: "Kontoen blev ikke gemt. Prøv igen." } };
        return {
          write: false,
          result: {
            ok: true as const,
            userId: user.id,
            email: user.email,
            password: user.id === draftUserId ? password : null,
            childName: child.name,
            slug: child.slug,
            existing: user.id !== draftUserId,
          },
        };
      }

      if (session) {
        const current = db.users.find((item) => item.id === session.id);
        if (!current || current.role !== "donor") {
          return {
            write: false,
            result: {
              ok: false as const,
              error: "Du er logget ind som forening eller familie. Log ud for at oprette en fadderkonto.",
            },
          };
        }
      }

      const existing = db.users.find((item) => item.email === email);
      if (session && existing && session.id !== existing.id) {
        return { write: false, result: { ok: false as const, error: "Den e-mail hører til en anden konto." } };
      }
      if (existing && existing.role !== "donor") {
        return {
          write: false,
          result: { ok: false as const, error: "Den e-mail bruges af foreningen eller en familie. Brug en anden." },
        };
      }

      let user = session ? (db.users.find((item) => item.id === session.id) ?? null) : (existing ?? null);
      let created = false;
      let issuedPassword: string | null = null;
      if (!user) {
        user = {
          id: draftUserId,
          name,
          email,
          password: passwordHash,
          role: "donor",
          childIds: [],
        };
        db.users.push(user);
        created = true;
        issuedPassword = password;
      } else if (user.name !== name) {
        user.name = name;
      }

      db.sponsorships.push({
        id: sponsorshipId,
        userId: user.id,
        childId: child.slug,
        amount,
        phone,
        createdAt,
      });
      return {
        write: true,
        result: {
          ok: true as const,
          userId: user.id,
          email: user.email,
          password: issuedPassword,
          childName: child.name,
          slug: child.slug,
          existing: !created,
        },
      };
    });
  } catch (error) {
    if (error instanceof SaveConflictError) return { ok: false, error: error.message };
    throw error;
  }

  if (!saved.ok) return saved;
  await setSession(saved.userId);
  revalidatePath("/", "layout");

  return {
    ok: true,
    email: saved.email,
    password: saved.password,
    childName: saved.childName,
    slug: saved.slug,
    existing: saved.existing,
  };
}

function monthlyAmount(value: number) {
  const amount = Math.round(Number(value));
  if (!Number.isFinite(amount) || amount < 50 || amount > 10000) {
    return { ok: false as const, error: "Beløbet skal være mellem 50 og 10.000 kr. om måneden." };
  }
  return { ok: true as const, amount };
}

export async function updateSponsorship(slug: string, amountInput: number): Promise<WriteResult> {
  const user = await getSessionUser();
  if (!user || user.role !== "donor") return { ok: false, error: "Du skal være logget ind som fadder." };
  if (!(await findChild(slug))) return { ok: false, error: "Vi kan ikke finde barnet." };
  const parsed = monthlyAmount(amountInput);
  if (!parsed.ok) return parsed;

  try {
    const result = await updateDb((db) => {
      const mine = db.sponsorships.filter((item) => item.userId === user.id && item.childId === slug);
      if (mine.length === 0) return { write: false, result: "missing" as const };
      if (mine.length === 1 && mine[0].amount === parsed.amount) return { write: false, result: "same" as const };
      let placed = false;
      db.sponsorships = db.sponsorships.flatMap((item) => {
        if (item.userId !== user.id || item.childId !== slug) return [item];
        if (placed) return [];
        placed = true;
        return [{ ...item, amount: parsed.amount }];
      });
      return { write: true, result: "ok" as const };
    });
    if (result === "missing") return { ok: false, error: "Du støtter ikke dette barn." };
  } catch (error) {
    if (error instanceof SaveConflictError) return { ok: false, error: error.message };
    throw error;
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function cancelSponsorship(slug: string): Promise<WriteResult> {
  const user = await getSessionUser();
  if (!user || user.role !== "donor") return { ok: false, error: "Du skal være logget ind som fadder." };

  try {
    await updateDb((db) => {
      const mine = db.sponsorships.some((item) => item.userId === user.id && item.childId === slug);
      if (!mine) return { write: false, result: undefined };
      db.sponsorships = db.sponsorships.filter((item) => item.userId !== user.id || item.childId !== slug);
      return { write: true, result: undefined };
    });
  } catch (error) {
    if (error instanceof SaveConflictError) return { ok: false, error: error.message };
    throw error;
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

function checkImages(files: File[]) {
  for (const file of files) {
    if (file.size > 12 * 1024 * 1024) {
      return { ok: false as const, error: "Hvert billede må højst fylde 12 MB. Det bliver gjort mindre, når det er lagt op." };
    }
    const type = file.type === "image/jpg" ? "image/jpeg" : file.type;
    if (type !== "image/jpeg" && type !== "image/png" && type !== "image/webp") {
      return { ok: false as const, error: "Brug billeder i jpg, png eller webp." };
    }
  }
  return { ok: true as const };
}

async function storeImages(files: File[], kind: "photo" | "logo" = "photo") {
  const checked = checkImages(files);
  if (!checked.ok) return checked;
  const urls: string[] = [];
  try {
    for (const file of files) {
      const fitted = await fitWebImage(Buffer.from(await file.arrayBuffer()), kind);
      urls.push(await saveUpload(`${makeId()}.webp`, fitted.mime, fitted.bytes));
    }
  } catch (error) {
    if (error instanceof ImageFitError) return { ok: false as const, error: error.message };
    throw error;
  }
  return { ok: true as const, urls };
}

export async function createPost(formData: FormData): Promise<WriteResult> {
  const user = await getSessionUser();
  const slug = String(formData.get("slug") ?? "");
  const child = await findChild(slug);
  if (!child) return { ok: false, error: "Vi kan ikke finde barnet." };
  if (!user || (user.role !== "association" && !(user.role === "family" && user.childIds.includes(slug)))) {
    return { ok: false, error: "Du kan ikke skrive i denne dagbog." };
  }

  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  if (title.length < 2) return { ok: false, error: "Giv opslaget en overskrift." };
  if (body.length < 10) return { ok: false, error: "Skriv lidt mere i historien." };
  if (body.length > 5000) return { ok: false, error: "Teksten er for lang." };

  const files = formData
    .getAll("images")
    .filter((item): item is File => item instanceof File && item.size > 0);
  if (files.length > 4) return { ok: false, error: "Højst fire billeder ad gangen." };
  const stored = await storeImages(files);
  if (!stored.ok) return stored;
  const images = stored.urls;

  const post = {
    id: makeId(),
    childId: slug,
    authorId: user.id,
    authorName: user.name,
    authorRole: user.role === "family" ? ("family" as const) : ("association" as const),
    title,
    body,
    images,
    createdAt: new Date().toISOString(),
  };
  try {
    await updateDb((db) => {
      const exists = db.posts.some((item) => item.id === post.id);
      if (!exists) db.posts.push(post);
      return { write: !exists, result: undefined };
    });
  } catch (error) {
    if (error instanceof SaveConflictError) return { ok: false, error: error.message };
    throw error;
  }
  revalidatePath(`/barn/${slug}/dagbog`);
  revalidatePath("/min-side");
  return { ok: true };
}

export async function createAppeal(formData: FormData): Promise<WriteResult> {
  const user = await getSessionUser();
  const slug = String(formData.get("slug") ?? "");
  const child = await findChild(slug);
  if (!child) return { ok: false, error: "Vi kan ikke finde barnet." };
  if (!user || user.role !== "association") {
    return { ok: false, error: "Kun foreningen kan skrive direkte til faddere." };
  }

  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const extraRaw = String(formData.get("extraAmount") ?? "").trim();
  const extraAmount = extraRaw ? Math.round(Number(extraRaw)) : null;

  if (title.length < 2) return { ok: false, error: "Giv beskeden en overskrift." };
  if (body.length < 10) return { ok: false, error: "Skriv, hvad fadderne skal vide." };
  if (extraAmount != null && (!Number.isFinite(extraAmount) || extraAmount < 0)) {
    return { ok: false, error: "Beløbet skal være et tal." };
  }

  const appeal = {
    id: makeId(),
    childId: slug,
    authorId: user.id,
    authorName: user.name,
    title,
    body,
    extraAmount,
    createdAt: new Date().toISOString(),
  };
  let donorCount = 0;
  try {
    donorCount = await updateDb((db) => {
      const exists = db.appeals.some((item) => item.id === appeal.id);
      if (!exists) db.appeals.push(appeal);
      const count = new Set(db.sponsorships.filter((item) => item.childId === slug).map((item) => item.userId)).size;
      return { write: !exists, result: count };
    });
  } catch (error) {
    if (error instanceof SaveConflictError) return { ok: false, error: error.message };
    throw error;
  }
  revalidatePath(`/barn/${slug}/dagbog`);
  revalidatePath("/min-side");
  return { ok: true, donorCount };
}

function personName(value: FormDataEntryValue | null, empty: string) {
  const name = String(value ?? "").trim().replace(/\s+/g, " ");
  if (name.length < 2) return { ok: false as const, error: empty };
  if (name.length > 40) return { ok: false as const, error: "Navnet er for langt." };
  return { ok: true as const, name };
}

export async function createLetter(formData: FormData): Promise<WriteResult> {
  const user = await getSessionUser();
  const slug = String(formData.get("slug") ?? "");
  const child = await findChild(slug);
  if (!child) return { ok: false, error: "Vi kan ikke finde barnet." };
  if (!user || user.role === "family") {
    return { ok: false, error: "Barnet og familien svarer ikke selv. Foreningen skriver svaret." };
  }
  if (user.role === "donor") {
    const supports = (await userSponsorships(user.id)).some((item) => item.childId === slug);
    if (!supports) return { ok: false, error: "Du kan kun skrive til et barn, du støtter." };
  } else if (user.role !== "association") {
    return { ok: false, error: "Du kan ikke skrive her." };
  }

  const given = firstName(child.name);
  const named = personName(
    formData.get(user.role === "donor" ? "fromName" : "toName"),
    user.role === "donor" ? "Skriv dit navn, så beskeden kan stå fra dig." : "Skriv, hvem svaret er til.",
  );
  if (!named.ok) return named;
  const fromName = user.role === "donor" ? named.name : given;
  const toName = user.role === "donor" ? given : named.name;

  const body = String(formData.get("body") ?? "").trim();
  if (body.length > 5000) return { ok: false, error: "Teksten er for lang." };
  const files = formData.getAll("images").filter((item): item is File => item instanceof File && item.size > 0);
  if (files.length > 4) return { ok: false, error: "Højst fire billeder." };
  if (body.length < 2 && files.length === 0) return { ok: false, error: "Skriv en besked eller vælg et billede." };
  const stored = await storeImages(files);
  if (!stored.ok) return stored;
  const images = stored.urls;

  const rawId = String(formData.get("createId") ?? "").trim();
  const id = /^[a-zA-Z0-9-]{8,40}$/.test(rawId) ? rawId : makeId();
  const fromSponsor = user.role === "donor";

  try {
    const saved = await updateDb((db) => {
      if (!Array.isArray(db.letters)) db.letters = [];
      if (db.letters.some((item) => item.id === id)) return { write: false, result: "ok" as const };
      const current = db.children.find((item) => item.slug === slug);
      if (!current) return { write: false, result: "missing" as const };
      if (fromSponsor && !db.sponsorships.some((item) => item.userId === user.id && item.childId === slug)) {
        return { write: false, result: "denied" as const };
      }
      db.letters.push({
        id,
        childId: slug,
        authorId: user.id,
        authorName: user.name,
        fromName,
        toName,
        from: fromSponsor ? "sponsor" : "family",
        body,
        images,
        createdAt: new Date().toISOString(),
      });
      return { write: true, result: "ok" as const };
    });
    if (saved === "missing") return { ok: false, error: "Vi kan ikke finde barnet." };
    if (saved === "denied") return { ok: false, error: "Du kan kun skrive til et barn, du støtter." };
  } catch (error) {
    if (error instanceof SaveConflictError) return { ok: false, error: error.message };
    throw error;
  }
  revalidatePath(`/barn/${slug}/dagbog`);
  return { ok: true };
}

export async function deleteLetter(slug: string, id: string): Promise<WriteResult> {
  if (!(await requireAdmin())) return { ok: false, error: "Kun admin kan slette beskeden." };
  try {
    const found = await updateDb((db) => {
      const letters = db.letters ?? [];
      const exists = letters.some((item) => item.id === id && item.childId === slug);
      if (!exists) return { write: false, result: false };
      db.letters = letters.filter((item) => !(item.id === id && item.childId === slug));
      return { write: true, result: true };
    });
    if (!found) return { ok: false, error: "Beskeden findes ikke længere." };
  } catch (error) {
    if (error instanceof SaveConflictError) return { ok: false, error: error.message };
    throw error;
  }
  revalidatePath(`/barn/${slug}/dagbog`);
  return { ok: true };
}

function refreshChild(slug: string) {
  revalidatePath("/", "layout");
  revalidatePath(`/barn/${slug}`);
  revalidatePath(`/barn/${slug}/dagbog`);
  revalidatePath(`/barn/${slug}/ret`);
  revalidatePath("/min-side");
}

export async function saveChild(formData: FormData): Promise<ChildWriteResult> {
  if (!(await requireAdmin())) return { ok: false, error: "Kun admin kan rette siden." };

  const existingSlug = String(formData.get("slug") ?? "").trim();
  const createId = String(formData.get("createId") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const born = String(formData.get("born") ?? "").trim() || "Ikke oplyst";
  const goesTo = String(formData.get("goesTo") ?? "").trim() || "Ikke oplyst";
  const story = String(formData.get("story") ?? "").trim();

  if (name.length < 2) return { ok: false, error: "Skriv barnets navn." };
  if (name.length > 80) return { ok: false, error: "Navnet er for langt." };
  if (story.length > 8000) return { ok: false, error: "Historien er for lang." };

  const monthly = wholeKr(formData.get("monthly"), "Beløbet pr. måned");
  if (!monthly.ok) return monthly;
  const missing = wholeKr(formData.get("missing"), "Det manglende beløb");
  if (!missing.ok) return missing;
  let monthAmount = monthly.amount;
  let missingAmount = missing.amount;
  if (monthAmount == null) missingAmount = null;
  else if (missingAmount == null) missingAmount = monthAmount;
  else if (missingAmount > monthAmount) {
    return { ok: false, error: "Det manglende beløb kan ikke være større end beløbet pr. måned." };
  }

  const sponsors = parseSponsors(formData.get("sponsors"));
  if (!sponsors.ok) return sponsors;

  const file = formData.get("photo");
  let photo: string | null | undefined;
  if (file instanceof File && file.size > 0) {
    const stored = await storeImages([file]);
    if (!stored.ok) return stored;
    photo = stored.urls[0] ?? null;
  } else if (String(formData.get("removePhoto") ?? "") === "1") {
    photo = null;
  }

  try {
    const slug = await updateDb((db) => {
      if (!existingSlug) {
        const already = createId ? db.children.find((child) => child.createId === createId) : undefined;
        if (already) return { write: false, result: already.slug };
        const nextSlug = uniqueSlug(name, db.children);
        db.children.push({
          slug: nextSlug,
          name,
          born,
          monthly: monthAmount,
          missing: missingAmount,
          goesTo,
          photo: photo ?? null,
          story,
          sponsors: sponsors.sponsors,
          createId: createId || undefined,
        });
        return { write: true, result: nextSlug };
      }
      const child = db.children.find((item) => item.slug === existingSlug);
      if (!child) return { write: false, result: "" };
      child.name = name;
      child.born = born;
      child.monthly = monthAmount;
      child.missing = missingAmount;
      child.goesTo = goesTo;
      child.story = story;
      child.sponsors = sponsors.sponsors;
      if (photo !== undefined) child.photo = photo;
      return { write: true, result: child.slug };
    });
    if (!slug) return { ok: false, error: "Barnet findes ikke længere." };
    refreshChild(slug);
    return { ok: true, slug };
  } catch (error) {
    if (error instanceof SaveConflictError) return { ok: false, error: error.message };
    throw error;
  }
}

export async function deleteChild(slug: string): Promise<WriteResult> {
  if (!(await requireAdmin())) return { ok: false, error: "Kun admin kan rette siden." };
  try {
    const removed = await updateDb((db) => {
      const exists = db.children.some((child) => child.slug === slug);
      if (!exists) return { write: false, result: false };
      db.children = db.children.filter((child) => child.slug !== slug);
      db.posts = db.posts.filter((post) => post.childId !== slug);
      db.appeals = db.appeals.filter((appeal) => appeal.childId !== slug);
      db.letters = (db.letters ?? []).filter((letter) => letter.childId !== slug);
      db.sponsorships = db.sponsorships.filter((item) => item.childId !== slug);
      for (const user of db.users) user.childIds = user.childIds.filter((id) => id !== slug);
      return { write: true, result: true };
    });
    if (!removed) return { ok: false, error: "Barnet findes ikke længere." };
    refreshChild(slug);
    return { ok: true };
  } catch (error) {
    if (error instanceof SaveConflictError) return { ok: false, error: error.message };
    throw error;
  }
}

export async function updatePost(formData: FormData): Promise<WriteResult> {
  if (!(await requireAdmin())) return { ok: false, error: "Kun admin kan rette siden." };
  const slug = String(formData.get("slug") ?? "");
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  if (title.length < 2) return { ok: false, error: "Giv opslaget en overskrift." };
  if (body.length < 10) return { ok: false, error: "Skriv lidt mere i historien." };
  if (body.length > 5000) return { ok: false, error: "Teksten er for lang." };
  if (!(await findChild(slug))) return { ok: false, error: "Vi kan ikke finde barnet." };

  const keep = formData.getAll("keepImage").map(String);
  const files = formData.getAll("images").filter((item): item is File => item instanceof File && item.size > 0);
  if (keep.length + files.length > 4) return { ok: false, error: "Højst fire billeder." };
  const stored = await storeImages(files);
  if (!stored.ok) return stored;
  const added = stored.urls;

  try {
    const found = await updateDb((db) => {
      const post = db.posts.find((item) => item.id === id && item.childId === slug);
      if (!post) return { write: false, result: false };
      const images = post.images.filter((src) => keep.includes(src));
      for (const src of added) if (!images.includes(src)) images.push(src);
      post.title = title;
      post.body = body;
      post.images = images.slice(0, 4);
      return { write: true, result: true };
    });
    if (!found) return { ok: false, error: "Opslaget findes ikke længere." };
  } catch (error) {
    if (error instanceof SaveConflictError) return { ok: false, error: error.message };
    throw error;
  }
  revalidatePath(`/barn/${slug}/dagbog`);
  return { ok: true };
}

export async function deletePost(slug: string, id: string): Promise<WriteResult> {
  if (!(await requireAdmin())) return { ok: false, error: "Kun admin kan rette siden." };
  try {
    const found = await updateDb((db) => {
      const exists = db.posts.some((item) => item.id === id && item.childId === slug);
      if (!exists) return { write: false, result: false };
      db.posts = db.posts.filter((item) => !(item.id === id && item.childId === slug));
      return { write: true, result: true };
    });
    if (!found) return { ok: false, error: "Opslaget findes ikke længere." };
  } catch (error) {
    if (error instanceof SaveConflictError) return { ok: false, error: error.message };
    throw error;
  }
  revalidatePath(`/barn/${slug}/dagbog`);
  return { ok: true };
}

export async function updateAppeal(formData: FormData): Promise<WriteResult> {
  if (!(await requireAdmin())) return { ok: false, error: "Kun admin kan rette siden." };
  const slug = String(formData.get("slug") ?? "");
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const extraRaw = String(formData.get("extraAmount") ?? "").trim();
  const extraAmount = extraRaw ? Math.round(Number(extraRaw)) : null;
  if (title.length < 2) return { ok: false, error: "Giv beskeden en overskrift." };
  if (body.length < 10) return { ok: false, error: "Skriv, hvad fadderne skal vide." };
  if (extraAmount != null && (!Number.isFinite(extraAmount) || extraAmount < 0)) {
    return { ok: false, error: "Beløbet skal være et tal." };
  }
  try {
    const found = await updateDb((db) => {
      const appeal = db.appeals.find((item) => item.id === id && item.childId === slug);
      if (!appeal) return { write: false, result: false };
      appeal.title = title;
      appeal.body = body;
      appeal.extraAmount = extraAmount;
      return { write: true, result: true };
    });
    if (!found) return { ok: false, error: "Beskeden findes ikke længere." };
  } catch (error) {
    if (error instanceof SaveConflictError) return { ok: false, error: error.message };
    throw error;
  }
  revalidatePath(`/barn/${slug}/dagbog`);
  revalidatePath("/min-side");
  return { ok: true };
}

function clip(value: FormDataEntryValue | null, max: number) {
  return String(value ?? "").trim().slice(0, max);
}

function keptImage(value: FormDataEntryValue | null) {
  const path = String(value ?? "");
  if (path === "/logo.png") return path;
  if (/^\/photos\/[A-Za-z0-9._-]+$/.test(path)) return path;
  if (/^\/uploads\/[a-z0-9]+\.(jpg|png|webp)$/i.test(path)) return path;
  return null;
}

export async function saveSite(formData: FormData): Promise<WriteResult> {
  if (!(await requireAdmin())) return { ok: false, error: "Kun admin kan rette siden." };

  const title = clip(formData.get("title"), 180);
  const sectionTitle = clip(formData.get("sectionTitle"), 80);
  const footerEmail = clip(formData.get("footerEmail"), 120);
  if (title.length < 2) return { ok: false, error: "Skriv en overskrift." };
  if (sectionTitle.length < 2) return { ok: false, error: "Skriv overskriften over børnene." };
  if (footerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(footerEmail)) {
    return { ok: false, error: "E-mailen i sidefoden ser ikke rigtig ud." };
  }

  const logoFile = formData.get("logo");
  let logo: string | null | undefined;
  if (logoFile instanceof File && logoFile.size > 0) {
    const stored = await storeImages([logoFile], "logo");
    if (!stored.ok) return stored;
    logo = stored.urls[0] ?? null;
  } else if (String(formData.get("removeLogo") ?? "") === "1") {
    logo = null;
  }

  const heroPhotos: (string | null)[] = [];
  for (let index = 0; index < 4; index += 1) {
    const file = formData.get(`photo${index}`);
    if (file instanceof File && file.size > 0) {
      const stored = await storeImages([file]);
      if (!stored.ok) return stored;
      heroPhotos.push(stored.urls[0] ?? null);
    } else if (String(formData.get(`remove${index}`) ?? "") === "1") {
      heroPhotos.push(null);
    } else {
      heroPhotos.push(keptImage(formData.get(`current${index}`)));
    }
  }

  const next: SiteContent = {
    kicker: clip(formData.get("kicker"), 90),
    title,
    lead: clip(formData.get("lead"), 2500),
    statChildren: clip(formData.get("statChildren"), 60),
    statNeeding: clip(formData.get("statNeeding"), 60),
    statGap: clip(formData.get("statGap"), 60),
    sectionTitle,
    sectionIntro: clip(formData.get("sectionIntro"), 2500),
    heroPhotos,
    logo: logo === undefined ? (keptImage(formData.get("currentLogo")) ?? "/logo.png") : logo,
    footerTitle: clip(formData.get("footerTitle"), 80),
    footerAddress: clip(formData.get("footerAddress"), 200),
    footerEmail,
    footerNote: clip(formData.get("footerNote"), 400),
  };

  try {
    await updateDb((db) => {
      db.site = next;
      return { write: true, result: true };
    });
  } catch (error) {
    if (error instanceof SaveConflictError) return { ok: false, error: error.message };
    throw error;
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteAppeal(slug: string, id: string): Promise<WriteResult> {
  if (!(await requireAdmin())) return { ok: false, error: "Kun admin kan rette siden." };
  try {
    const found = await updateDb((db) => {
      const exists = db.appeals.some((item) => item.id === id && item.childId === slug);
      if (!exists) return { write: false, result: false };
      db.appeals = db.appeals.filter((item) => !(item.id === id && item.childId === slug));
      return { write: true, result: true };
    });
    if (!found) return { ok: false, error: "Beskeden findes ikke længere." };
  } catch (error) {
    if (error instanceof SaveConflictError) return { ok: false, error: error.message };
    throw error;
  }
  revalidatePath(`/barn/${slug}/dagbog`);
  revalidatePath("/min-side");
  return { ok: true };
}
