import fs from "fs";
import path from "path";
import { neon } from "@neondatabase/serverless";
import { children as sourceChildren } from "./children";
import { publishedSponsors } from "./sponsors";
import { defaultSite } from "./site";
import type { DB, StoredChild } from "./types";
import { hashPassword } from "./password";

const file = path.join(process.cwd(), "data", "db.json");

function databaseUrl() {
  return process.env.DATABASE_URL;
}

function sqlClient() {
  const url = databaseUrl();
  if (!url) return null;
  return neon(url);
}

function seedChildren(): StoredChild[] {
  return sourceChildren.map((child) => ({
    ...child,
    sponsors: (publishedSponsors[child.slug] ?? []).map((sponsor) => ({ ...sponsor })),
  }));
}

function seed(): DB {
  return {
    users: [
      {
        id: "association",
        name: "From Heart to Hand",
        email: "contact@fromhearttohand.dk",
        password: hashPassword("forening"),
        role: "association",
        childIds: [],
      },
      {
        id: "family-obinim",
        name: "Familien Obinim",
        email: "familie.obinim@example.dk",
        password: hashPassword("familie"),
        role: "family",
        childIds: ["henry-obinim", "louis-obinim"],
      },
      {
        id: "donor-anna",
        name: "Anna Fadder",
        email: "anna@example.dk",
        password: hashPassword("fadder"),
        role: "donor",
        childIds: [],
      },
    ],
    sponsorships: [
      {
        id: "seed-anna-fredrick",
        userId: "donor-anna",
        childId: "fredrick-osai",
        amount: 50,
        phone: "20000000",
        createdAt: "2026-11-02T09:00:00.000Z",
      },
    ],
    posts: [
      {
        id: "post-fredrick-new",
        childId: "fredrick-osai",
        authorId: "association",
        authorName: "From Heart to Hand",
        authorRole: "association",
        title: "Fredrick er startet i vuggestue",
        body: "Fredrick bor på foreningens center og er ikke længere underernæret. Han er stadig bagud i udviklingen efter den første tid uden nok mad, men han er velfungerende, trives og er fornylig startet i vuggestue. Støtten går til vuggestue, sygesikring, mad og tøj.",
        images: ["/photos/1761-Fredrick-3-2.jpg"],
        createdAt: "2026-10-18T08:00:00.000Z",
      },
      {
        id: "post-fredrick-old",
        childId: "fredrick-osai",
        authorId: "association",
        authorName: "From Heart to Hand",
        authorRole: "association",
        title: "Da hjælpen begyndte",
        body: "Da Frederick var 9 måneder, vejede han 3,4 kg. Hans læge kontaktede foreningen, og han kom ind på centeret. Moderen er hjemløs, og faderen afsoner en lang dom. Det er den historie, faddere kan vende tilbage til, mens nye opslag lægger sig ovenpå.",
        images: [],
        createdAt: "2026-04-09T08:00:00.000Z",
      },
      {
        id: "post-henry",
        childId: "henry-obinim",
        authorId: "family-obinim",
        authorName: "Familien Obinim",
        authorRole: "family",
        title: "En hilsen fra familien",
        body: "Henry går i skole og bor stadig med sin mor, sine søskende og sin nevø. Moren passer frisørsalonen hjemme i det lille hus. Vi siger tak for hjælpen til skolegang, sygesikring og de ting, børnene mangler i hverdagen.",
        images: ["/photos/1739-Henry-2.jpg"],
        createdAt: "2026-09-14T08:00:00.000Z",
      },
    ],
    appeals: [
      {
        id: "appeal-fredrick-example",
        childId: "fredrick-osai",
        authorId: "association",
        authorName: "From Heart to Hand",
        title: "Eksempel: besked kun til Fredricks faddere",
        body: "Sådan kan foreningen skrive direkte til de mennesker, der støtter ét bestemt barn. Det kan være sygdom, medicin eller en uforudset udgift. Denne besked er en demonstration og beskriver ikke et aktuelt behov.",
        extraAmount: 400,
        createdAt: "2026-11-20T12:00:00.000Z",
      },
    ],
    letters: [],
    children: seedChildren(),
    site: defaultSite(),
  };
}

export class SaveConflictError extends Error {
  constructor() {
    super("Ændringen kunne ikke gemmes, fordi nogen gemte samtidig. Prøv igen.");
    this.name = "SaveConflictError";
  }
}

type Mutation<T> = (db: DB) => { write: boolean; result: T } | Promise<{ write: boolean; result: T }>;

let ready: Promise<void> | null = null;

async function ensureTables() {
  const sql = sqlClient();
  if (!sql) return;
  if (!ready) {
    ready = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS app_state (
        id integer PRIMARY KEY,
        data jsonb NOT NULL
      )`;
      await sql`ALTER TABLE app_state ADD COLUMN IF NOT EXISTS version integer NOT NULL DEFAULT 0`;
      await sql`CREATE TABLE IF NOT EXISTS uploads (
        name text PRIMARY KEY,
        mime text NOT NULL,
        data text NOT NULL
      )`;
      await sql`INSERT INTO app_state (id, data)
        VALUES (1, ${JSON.stringify(seed())}::jsonb)
        ON CONFLICT (id) DO NOTHING`;
    })().catch((error) => {
      ready = null;
      throw error;
    });
  }
  await ready;
}

const adminEmail = "contact@fromhearttohand.dk";

function migrateDb(db: DB) {
  let changed = useAdminEmail(db);
  if (!Array.isArray(db.children)) {
    db.children = seedChildren();
    changed = true;
  }
  if (!db.site || typeof db.site !== "object" || Array.isArray(db.site)) {
    db.site = defaultSite();
    changed = true;
  }
  if (!Array.isArray(db.letters)) {
    db.letters = [];
    changed = true;
  }
  return changed;
}

function useAdminEmail(db: DB) {
  const admin = db.users.find((user) => user.id === "association") ?? db.users.find((user) => user.role === "association");
  if (!admin || admin.email === adminEmail) return false;
  const taken = db.users.some((user) => user.id !== admin.id && user.email === adminEmail);
  if (taken) return false;
  admin.email = adminEmail;
  return true;
}

function loadLocal(): DB {
  if (!fs.existsSync(file)) {
    const initial = seed();
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(initial, null, 2));
    } catch {
      return initial;
    }
    return initial;
  }
  return JSON.parse(fs.readFileSync(file, "utf8")) as DB;
}

export async function readDb(): Promise<DB> {
  const sql = sqlClient();
  if (sql) {
    await ensureTables();
    const rows = await sql`SELECT data FROM app_state WHERE id = 1`;
    const data = rows[0]?.data;
    const db = data && typeof data === "object" ? copyDb(data) : seed();
    if (!migrateDb(db)) return db;
    return updateDb((current) => {
      const changed = migrateDb(current);
      return { write: changed, result: current };
    });
  }
  const db = loadLocal();
  if (migrateDb(db)) persistLocal(db);
  return db;
}

function persistLocal(db: DB) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, file);
}

let fileQueue: Promise<void> = Promise.resolve();

function enqueueFile<T>(job: () => Promise<T>): Promise<T> {
  const run = fileQueue.then(job, job);
  fileQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function copyDb(data: unknown): DB {
  const parsed = typeof data === "string" ? JSON.parse(data) : data;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Databasen kunne ikke læses.");
  }
  return JSON.parse(JSON.stringify(parsed)) as DB;
}

export async function updateDb<T>(mutate: Mutation<T>): Promise<T> {
  const sql = sqlClient();
  if (!sql) {
    return enqueueFile(async () => {
      const db = await readDb();
      const outcome = await mutate(db);
      if (outcome.write) persistLocal(db);
      return outcome.result;
    });
  }

  await ensureTables();
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const rows = await sql`SELECT data, version FROM app_state WHERE id = 1`;
    const row = rows[0] as { data: unknown; version: number | string } | undefined;
    if (!row) throw new Error("Databasen mangler sin grundrække.");
    const version = Number(row.version);
    const db = copyDb(row.data);
    const outcome = await mutate(db);
    if (!outcome.write) return outcome.result;
    const updated = await sql`
      UPDATE app_state
      SET data = ${JSON.stringify(db)}::jsonb, version = version + 1
      WHERE id = 1 AND version = ${version}
      RETURNING version
    `;
    if (updated.length > 0) return outcome.result;
  }
  throw new SaveConflictError();
}

export async function saveUpload(name: string, mime: string, bytes: Buffer) {
  const sql = sqlClient();
  if (sql) {
    await ensureTables();
    const encoded = bytes.toString("base64");
    await sql`INSERT INTO uploads (name, mime, data)
      VALUES (${name}, ${mime}, ${encoded})
      ON CONFLICT (name) DO UPDATE SET mime = EXCLUDED.mime, data = EXCLUDED.data`;
    return `/uploads/${name}`;
  }
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  fs.mkdirSync(uploadDir, { recursive: true });
  fs.writeFileSync(path.join(uploadDir, name), bytes);
  return `/uploads/${name}`;
}

export async function readUpload(name: string) {
  if (!/^[a-z0-9]+\.(jpg|png|webp)$/i.test(name)) return null;
  const sql = sqlClient();
  if (sql) {
    await ensureTables();
    const rows = await sql`SELECT mime, data FROM uploads WHERE name = ${name}`;
    const row = rows[0];
    if (!row) return null;
    return { mime: String(row.mime), bytes: Buffer.from(String(row.data), "base64") };
  }
  const disk = path.join(process.cwd(), "public", "uploads", name);
  if (!fs.existsSync(disk)) return null;
  const ext = name.split(".").pop()?.toLowerCase();
  const mime = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  return { mime, bytes: fs.readFileSync(disk) };
}
