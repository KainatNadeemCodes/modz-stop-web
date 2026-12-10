import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Pool } from "pg";

export type DbParam = string | number | boolean | null;

const globalForDb = globalThis as unknown as {
  modzSqlite?: DatabaseSync;
  modzPgPool?: Pool;
  modzInitPromise?: Promise<void>;
};

export function isPostgresMode(): boolean {
  const url = process.env.DATABASE_URL?.trim() || "";
  return url.startsWith("postgres://") || url.startsWith("postgresql://");
}

function resolveSqlitePath(): string {
  if (process.env.DATABASE_PATH) {
    return path.isAbsolute(process.env.DATABASE_PATH)
      ? process.env.DATABASE_PATH
      : path.join(process.cwd(), process.env.DATABASE_PATH);
  }
  // Vercel serverless filesystem is read-only outside /tmp
  if (process.env.VERCEL === "1") {
    return "/tmp/modzstop.db";
  }
  return path.join(process.cwd(), "data", "modzstop.db");
}

function getPgPool(): Pool {
  if (!globalForDb.modzPgPool) {
    const connectionString = process.env.DATABASE_URL!;
    const needsSsl =
      !connectionString.includes("localhost") &&
      !connectionString.includes("127.0.0.1");
    globalForDb.modzPgPool = new Pool({
      connectionString,
      ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
      max: 5,
    });
  }
  return globalForDb.modzPgPool;
}

function getSqliteDb(): DatabaseSync {
  if (!globalForDb.modzSqlite) {
    const dbPath = resolveSqlitePath();
    mkdirSync(path.dirname(dbPath), { recursive: true });
    const db = new DatabaseSync(dbPath);
    db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
    globalForDb.modzSqlite = db;
  }
  return globalForDb.modzSqlite;
}

function toPgSql(sql: string): string {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

const PG_SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS business_settings (
    id TEXT PRIMARY KEY DEFAULT 'default',
    business_name TEXT NOT NULL DEFAULT 'MODZ STOP LTD',
    tagline TEXT NOT NULL DEFAULT 'Precision Vehicle Transformations in Derby',
    description TEXT NOT NULL,
    street_address TEXT NOT NULL DEFAULT 'Normanton Road',
    city TEXT NOT NULL DEFAULT 'Derby',
    region TEXT NOT NULL DEFAULT 'Derbyshire',
    postcode TEXT NOT NULL DEFAULT 'DE23 6RH',
    country TEXT NOT NULL DEFAULT 'GB',
    phone_display TEXT NOT NULL DEFAULT '07784 513997',
    phone_e164 TEXT NOT NULL DEFAULT '+447784513997',
    whatsapp_number TEXT NOT NULL DEFAULT '447784513997',
    email TEXT,
    opening_hours_json TEXT NOT NULL,
    open_days_summary TEXT NOT NULL DEFAULT 'Open 7 Days · 9:00 AM – 8:00 PM',
    latitude DOUBLE PRECISION NOT NULL DEFAULT 52.9102,
    longitude DOUBLE PRECISION NOT NULL DEFAULT -1.4836,
    google_maps_url TEXT NOT NULL,
    google_review_url TEXT,
    instagram_url TEXT,
    tiktok_url TEXT,
    facebook_url TEXT,
    linkedin_url TEXT,
    youtube_url TEXT,
    announcement_text TEXT,
    announcement_active INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS services (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    short_title TEXT NOT NULL,
    category_label TEXT NOT NULL,
    seo_title TEXT NOT NULL,
    seo_description TEXT NOT NULL,
    summary TEXT NOT NULL,
    description TEXT NOT NULL,
    starting_price TEXT,
    turnaround TEXT,
    highlights_json TEXT NOT NULL,
    faq_json TEXT NOT NULL,
    hero_image_url TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS gallery_items (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    vehicle_model TEXT NOT NULL,
    service_slug TEXT NOT NULL,
    spec_badge TEXT,
    caption TEXT,
    image_url TEXT NOT NULL,
    alt_text TEXT NOT NULL,
    featured INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE INDEX IF NOT EXISTS idx_gallery_service_slug ON gallery_items(service_slug);
  CREATE INDEX IF NOT EXISTS idx_gallery_featured ON gallery_items(featured);

  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    author_name TEXT NOT NULL,
    vehicle TEXT,
    service_tag TEXT,
    rating INTEGER NOT NULL DEFAULT 5,
    comment TEXT NOT NULL,
    featured INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS admin_users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'OWNER',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const SQLITE_SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS business_settings (
    id TEXT PRIMARY KEY DEFAULT 'default',
    business_name TEXT NOT NULL DEFAULT 'MODZ STOP LTD',
    tagline TEXT NOT NULL DEFAULT 'Precision Vehicle Transformations in Derby',
    description TEXT NOT NULL,
    street_address TEXT NOT NULL DEFAULT 'Normanton Road',
    city TEXT NOT NULL DEFAULT 'Derby',
    region TEXT NOT NULL DEFAULT 'Derbyshire',
    postcode TEXT NOT NULL DEFAULT 'DE23 6RH',
    country TEXT NOT NULL DEFAULT 'GB',
    phone_display TEXT NOT NULL DEFAULT '07784 513997',
    phone_e164 TEXT NOT NULL DEFAULT '+447784513997',
    whatsapp_number TEXT NOT NULL DEFAULT '447784513997',
    email TEXT,
    opening_hours_json TEXT NOT NULL,
    open_days_summary TEXT NOT NULL DEFAULT 'Open 7 Days · 9:00 AM – 8:00 PM',
    latitude REAL NOT NULL DEFAULT 52.9102,
    longitude REAL NOT NULL DEFAULT -1.4836,
    google_maps_url TEXT NOT NULL,
    google_review_url TEXT,
    instagram_url TEXT,
    tiktok_url TEXT,
    facebook_url TEXT,
    linkedin_url TEXT,
    youtube_url TEXT,
    announcement_text TEXT,
    announcement_active INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS services (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    short_title TEXT NOT NULL,
    category_label TEXT NOT NULL,
    seo_title TEXT NOT NULL,
    seo_description TEXT NOT NULL,
    summary TEXT NOT NULL,
    description TEXT NOT NULL,
    starting_price TEXT,
    turnaround TEXT,
    highlights_json TEXT NOT NULL,
    faq_json TEXT NOT NULL,
    hero_image_url TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS gallery_items (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    vehicle_model TEXT NOT NULL,
    service_slug TEXT NOT NULL,
    spec_badge TEXT,
    caption TEXT,
    image_url TEXT NOT NULL,
    alt_text TEXT NOT NULL,
    featured INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_gallery_service_slug ON gallery_items(service_slug);
  CREATE INDEX IF NOT EXISTS idx_gallery_featured ON gallery_items(featured);

  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    author_name TEXT NOT NULL,
    vehicle TEXT,
    service_tag TEXT,
    rating INTEGER NOT NULL DEFAULT 5,
    comment TEXT NOT NULL,
    featured INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS admin_users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'OWNER',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`;

export async function initSchemaOnly(): Promise<void> {
  if (isPostgresMode()) {
    await getPgPool().query(PG_SCHEMA_SQL);
  } else {
    getSqliteDb().exec(SQLITE_SCHEMA_SQL);
  }
}

export async function dbAllRaw<T>(
  sql: string,
  params: DbParam[] = []
): Promise<T[]> {
  if (isPostgresMode()) {
    const res = await getPgPool().query(toPgSql(sql), params);
    return res.rows as T[];
  }
  const sqliteParams = params.map((p) => (typeof p === "boolean" ? (p ? 1 : 0) : p));
  return getSqliteDb()
    .prepare(sql)
    .all(...sqliteParams) as unknown as T[];
}

export async function dbGetRaw<T>(
  sql: string,
  params: DbParam[] = []
): Promise<T | undefined> {
  const rows = await dbAllRaw<T>(sql, params);
  return rows[0];
}

export async function dbRunRaw(
  sql: string,
  params: DbParam[] = []
): Promise<void> {
  if (isPostgresMode()) {
    await getPgPool().query(toPgSql(sql), params);
    return;
  }
  const sqliteParams = params.map((p) => (typeof p === "boolean" ? (p ? 1 : 0) : p));
  getSqliteDb()
    .prepare(sql)
    .run(...sqliteParams);
}

export async function ensureDbReady(): Promise<void> {
  if (!globalForDb.modzInitPromise) {
    globalForDb.modzInitPromise = (async () => {
      await initSchemaOnly();
      const { seedDatabase } = await import("./seed");
      await seedDatabase();
    })().catch((err) => {
      globalForDb.modzInitPromise = undefined;
      throw err;
    });
  }
  await globalForDb.modzInitPromise;
}

export async function dbAll<T>(
  sql: string,
  params: DbParam[] = []
): Promise<T[]> {
  await ensureDbReady();
  return dbAllRaw<T>(sql, params);
}

export async function dbGet<T>(
  sql: string,
  params: DbParam[] = []
): Promise<T | undefined> {
  await ensureDbReady();
  return dbGetRaw<T>(sql, params);
}

export async function dbRun(
  sql: string,
  params: DbParam[] = []
): Promise<void> {
  await ensureDbReady();
  return dbRunRaw(sql, params);
}

export function getDbDriverLabel(): string {
  if (isPostgresMode()) return "postgresql";
  return process.env.VERCEL === "1" ? "sqlite-tmp-preview" : "sqlite-local";
}
