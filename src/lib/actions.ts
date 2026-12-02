"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getChild } from "./children";
import { clearSession, getSessionUser, setSession } from "./auth";
import { readDb, saveUpload, writeDb } from "./db";
import { makeId, makePassword, verifyPassword, hashPassword } from "./password";
import type { AuthResult, SupportResult, WriteResult } from "./types";

function emailOf(value: FormDataEntryValue | null) {
  return String(value ?? "").trim().toLowerCase();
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
  const child = getChild(input.slug);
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

  const db = await readDb();
  const existing = db.users.find((item) => item.email === email);

  if (session && existing && session.id !== existing.id) {
    return { ok: false, error: "Den e-mail hører til en anden konto." };
  }

  if (existing && existing.role !== "donor") {
    return {
      ok: false,
      error: "Den e-mail bruges af foreningen eller en familie. Brug en anden.",
    };
  }

  let user = session ? db.users.find((item) => item.id === session.id) ?? null : existing ?? null;
  let password: string | null = null;
  let created = false;

  if (!user) {
    password = makePassword();
    user = {
      id: makeId(),
      name,
      email,
      password: hashPassword(password),
      role: "donor",
      childIds: [],
    };
    db.users.push(user);
    created = true;
  } else if (user.name !== name) {
    user.name = name;
  }

  db.sponsorships.push({
    id: makeId(),
    userId: user.id,
    childId: child.slug,
    amount,
    phone,
    createdAt: new Date().toISOString(),
  });
  await writeDb(db);
  await setSession(user.id);
  revalidatePath("/", "layout");

  return {
    ok: true,
    email: user.email,
    password,
    childName: child.name,
    slug: child.slug,
    existing: !created,
  };
}

function prepareImages(files: File[]): { ok: true; names: string[] } | { ok: false; error: string } {
  const names: string[] = [];
  for (const file of files) {
    if (file.size > 4 * 1024 * 1024) {
      return { ok: false, error: "Hvert billede må højst fylde 4 MB." };
    }
    const type = file.type === "image/jpg" ? "image/jpeg" : file.type;
    const ext = type === "image/png" ? "png" : type === "image/webp" ? "webp" : type === "image/jpeg" ? "jpg" : "";
    if (!ext) return { ok: false, error: "Brug billeder i jpg, png eller webp." };
    names.push(`${makeId()}.${ext}`);
  }
  return { ok: true, names };
}

async function writeImages(files: File[], names: string[]) {
  const urls: string[] = [];
  for (let index = 0; index < files.length; index += 1) {
    const file = files[index];
    const name = names[index];
    if (!file || !name) continue;
    const bytes = Buffer.from(await file.arrayBuffer());
    const type = file.type === "image/jpg" ? "image/jpeg" : file.type;
    urls.push(await saveUpload(name, type, bytes));
  }
  return urls;
}

export async function createPost(formData: FormData): Promise<WriteResult> {
  const user = await getSessionUser();
  const slug = String(formData.get("slug") ?? "");
  const child = getChild(slug);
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
  const prepared = prepareImages(files);
  if (!prepared.ok) return { ok: false, error: prepared.error };
  const images = await writeImages(files, prepared.names);

  const db = await readDb();
  db.posts.push({
    id: makeId(),
    childId: slug,
    authorId: user.id,
    authorName: user.name,
    authorRole: user.role === "family" ? "family" : "association",
    title,
    body,
    images,
    createdAt: new Date().toISOString(),
  });
  await writeDb(db);
  revalidatePath(`/barn/${slug}/dagbog`);
  revalidatePath("/min-side");
  return { ok: true };
}

export async function createAppeal(formData: FormData): Promise<WriteResult> {
  const user = await getSessionUser();
  const slug = String(formData.get("slug") ?? "");
  const child = getChild(slug);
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

  const db = await readDb();
  db.appeals.push({
    id: makeId(),
    childId: slug,
    authorId: user.id,
    authorName: user.name,
    title,
    body,
    extraAmount,
    createdAt: new Date().toISOString(),
  });
  await writeDb(db);
  const donorCount = new Set(
    db.sponsorships.filter((item) => item.childId === slug).map((item) => item.userId),
  ).size;
  revalidatePath(`/barn/${slug}/dagbog`);
  revalidatePath("/min-side");
  return { ok: true, donorCount };
}
