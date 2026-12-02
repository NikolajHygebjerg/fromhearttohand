import { cookies } from "next/headers";
import { readDb } from "./db";
import { toPublicUser } from "./catalog";
import type { PublicUser } from "./types";

const COOKIE = "fhth_session";

export async function getSessionUser(): Promise<PublicUser | null> {
  const jar = await cookies();
  const id = jar.get(COOKIE)?.value;
  if (!id) return null;
  const user = (await readDb()).users.find((item) => item.id === id);
  return user ? toPublicUser(user) : null;
}

export async function setSession(userId: string) {
  const jar = await cookies();
  jar.set(COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 180,
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}
