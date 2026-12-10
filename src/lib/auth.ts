import crypto from "node:crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { dbGet, dbRun } from "./db";

export const SESSION_COOKIE_NAME = "modz_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AdminSession {
  userId: string;
  email: string;
  name: string;
  role: string;
  exp: number;
}

interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  role: string;
}

function getSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    "modz-stop-dev-session-secret-change-in-production-9f8e7d6c5b4a"
  );
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(session: Omit<AdminSession, "exp">): string {
  const full: AdminSession = {
    ...session,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(full), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): AdminSession | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadB64, providedSig] = parts;
  const expectedSig = signPayload(payloadB64);

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as AdminSession;
    if (!parsed.userId || !parsed.email || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function setAdminSessionCookie(
  session: Omit<AdminSession, "exp">,
  isHttps = false
): Promise<void> {
  const token = createSessionToken(session);
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function authenticateAdmin(
  email: string,
  password: string
): Promise<Omit<AdminSession, "exp"> | null> {
  const normalized = email.trim().toLowerCase();
  const user = await dbGet<AdminUserRow>(
    "SELECT * FROM admin_users WHERE lower(email) = ?",
    [normalized]
  );

  if (!user) return null;
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return null;

  return {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

export async function changeAdminPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  const user = await dbGet<AdminUserRow>(
    "SELECT * FROM admin_users WHERE id = ?",
    [userId]
  );

  if (!user) return { ok: false, error: "Admin account not found." };
  const matches = await bcrypt.compare(currentPassword, user.password_hash);
  if (!matches) return { ok: false, error: "Current password is incorrect." };

  const newHash = await bcrypt.hash(newPassword, 12);
  await dbRun(
    "UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?",
    [newHash, new Date().toISOString(), userId]
  );

  return { ok: true };
}
