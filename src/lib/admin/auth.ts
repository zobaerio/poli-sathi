// Admin auth core for পলি সাথী — Main Admin + Moderator only.
// Passwords: scrypt (node:crypto, no extra deps). Sessions: random token in an
// httpOnly cookie, only its SHA-256 hash is stored in admin_sessions.
// Login lockout: 5 failed attempts -> 15 minutes (in-memory counter keyed by
// username+IP, plus failed_attempts/locked_until columns used when present).
import { randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabase/server";

export type AdminRole = "main" | "moderator";
export type AdminPermission =
  | "fee_orders" | "fee_directory" | "moderation" | "add_notices" | "add_info";
export type AdminPermissions = Record<AdminPermission, boolean>;

export type AdminAccount = {
  id: string;
  username: string;
  display_name: string | null;
  password_hash: string;
  role: AdminRole;
  permissions: Partial<AdminPermissions> | null;
  failed_attempts?: number | null;
  locked_until?: string | null;
  created_at?: string;
};

/** Safe shape sent to the browser — never includes password_hash. */
export type PublicAdmin = {
  id: string;
  username: string;
  display_name: string | null;
  role: AdminRole;
  permissions: AdminPermissions;
};

export const ADMIN_COOKIE = "ps_admin";
export const SESSION_HOURS = 8;
export const MAX_LOGIN_FAILS = 5;
export const LOCKOUT_MINUTES = 15;

export function normalizePermissions(p: unknown): AdminPermissions {
  const o = (p && typeof p === "object" ? p : {}) as Record<string, unknown>;
  return {
    fee_orders: o.fee_orders === true,
    fee_directory: o.fee_directory === true,
    moderation: o.moderation === true,
    add_notices: o.add_notices === true,
    add_info: o.add_info === true,
  };
}

export function toPublicAdmin(a: AdminAccount): PublicAdmin {
  return {
    id: a.id,
    username: a.username,
    display_name: a.display_name ?? null,
    role: a.role,
    // Main admin implicitly holds every permission.
    permissions:
      a.role === "main"
        ? { fee_orders: true, fee_directory: true, moderation: true, add_notices: true, add_info: true }
        : normalizePermissions(a.permissions),
  };
}

export function hasPermission(a: AdminAccount, perm?: AdminPermission | "main"): boolean {
  if (!perm) return true;
  if (a.role === "main") return true;
  if (perm === "main") return false;
  return normalizePermissions(a.permissions)[perm];
}

// ---------- Password hashing (scrypt) ----------
const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 } as const;

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, SCRYPT.keylen, {
    N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p,
  });
  return ["scrypt", SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString("base64"), hash.toString("base64")].join("$");
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const parts = stored.split("$");
    if (parts.length !== 6 || parts[0] !== "scrypt") return false;
    const [, nS, rS, pS, saltB64, hashB64] = parts;
    const expected = Buffer.from(hashB64, "base64");
    if (expected.length === 0) return false;
    const actual = scryptSync(password, Buffer.from(saltB64, "base64"), expected.length, {
      N: Number(nS), r: Number(rS), p: Number(pS),
    });
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export const sha256Hex = (v: string): string => createHash("sha256").update(v).digest("hex");

// ---------- Sessions ----------
export async function createSession(
  db: SupabaseClient,
  adminId: string,
): Promise<{ token: string; expiresAt: Date } | null> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 3600_000);
  const { error } = await db.from("admin_sessions").insert({
    token_hash: sha256Hex(token),
    admin_id: adminId,
    expires_at: expiresAt.toISOString(),
  });
  if (error) return null;
  return { token, expiresAt };
}

export function sessionCookie(token: string, expiresAt: Date): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${ADMIN_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Expires=${expiresAt.toUTCString()}${secure}`;
}

export function clearSessionCookie(): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${ADMIN_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

export async function validateSession(
  db: SupabaseClient,
  req: NextRequest,
): Promise<AdminAccount | null> {
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  const { data: session } = await db
    .from("admin_sessions")
    .select("admin_id, expires_at")
    .eq("token_hash", sha256Hex(token))
    .maybeSingle();
  if (!session) return null;
  if (new Date(session.expires_at as string).getTime() <= Date.now()) {
    await db.from("admin_sessions").delete().eq("token_hash", sha256Hex(token));
    return null;
  }
  const { data: admin } = await db
    .from("admin_accounts")
    .select("*")
    .eq("id", session.admin_id as string)
    .maybeSingle();
  return (admin as AdminAccount) ?? null;
}

export async function revokeSession(db: SupabaseClient, req: NextRequest): Promise<void> {
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  if (token) await db.from("admin_sessions").delete().eq("token_hash", sha256Hex(token));
}

/** Revoke every session of an admin (used when a moderator is deleted). */
export async function revokeAllSessions(db: SupabaseClient, adminId: string): Promise<void> {
  await db.from("admin_sessions").delete().eq("admin_id", adminId);
}

// ---------- Login lockout ----------
type FailRecord = { count: number; lockedUntil: number };
const failMap = new Map<string, FailRecord>();

export function lockoutKey(username: string, req: NextRequest): string {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  return `${username.toLowerCase()}|${ip}`;
}

/** Minutes remaining if locked, else 0. Also honours locked_until column when present. */
export function lockedMinutes(key: string, account?: AdminAccount | null): number {
  const now = Date.now();
  const rec = failMap.get(key);
  if (rec && rec.lockedUntil > now) return Math.ceil((rec.lockedUntil - now) / 60000);
  if (account?.locked_until) {
    const until = new Date(account.locked_until).getTime();
    if (until > now) return Math.ceil((until - now) / 60000);
  }
  return 0;
}

export async function recordLoginFailure(
  db: SupabaseClient,
  key: string,
  account?: AdminAccount | null,
): Promise<void> {
  const rec = failMap.get(key) ?? { count: 0, lockedUntil: 0 };
  rec.count += 1;
  if (rec.count >= MAX_LOGIN_FAILS) {
    rec.lockedUntil = Date.now() + LOCKOUT_MINUTES * 60000;
    rec.count = 0;
  }
  failMap.set(key, rec);
  if (account) {
    // Persist when the columns exist; silently ignored when they do not.
    const attempts = (account.failed_attempts ?? 0) + 1;
    const patch: Record<string, unknown> =
      attempts >= MAX_LOGIN_FAILS
        ? { failed_attempts: 0, locked_until: new Date(Date.now() + LOCKOUT_MINUTES * 60000).toISOString() }
        : { failed_attempts: attempts };
    await db.from("admin_accounts").update(patch).eq("id", account.id);
  }
}

export async function clearLoginFailures(
  db: SupabaseClient,
  key: string,
  account?: AdminAccount | null,
): Promise<void> {
  failMap.delete(key);
  if (account && (account.failed_attempts || account.locked_until)) {
    await db
      .from("admin_accounts")
      .update({ failed_attempts: 0, locked_until: null })
      .eq("id", account.id);
  }
}

// ---------- Activity log ----------
export async function logActivity(
  db: SupabaseClient,
  adminId: string | null,
  action: string,
  details: Record<string, unknown> = {},
): Promise<void> {
  try {
    await db.from("admin_activity").insert({ admin_id: adminId, action, details });
  } catch {
    /* activity logging must never break the action itself */
  }
}

// ---------- Route guard ----------
export type AdminGuard =
  | { ok: true; db: SupabaseClient; admin: AdminAccount }
  | { ok: false; response: NextResponse };

export function jsonError(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Guard for admin API routes. `permission` may be a moderator permission key,
 * "main" (main admin only), or omitted (any signed-in admin).
 * Moderators therefore never reach config / moderators / invites / activity /
 * income routes, which all require "main".
 */
export async function requireAdmin(
  req: NextRequest,
  permission?: AdminPermission | "main",
): Promise<AdminGuard> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, response: jsonError("সার্ভার এখনো সেটআপ হয়নি।", 503) };
  const admin = await validateSession(db, req);
  if (!admin) return { ok: false, response: jsonError("লগইন করা নেই বা সেশন শেষ হয়ে গেছে।", 401) };
  if (!hasPermission(admin, permission)) {
    return { ok: false, response: jsonError("এই কাজের অনুমতি তোমার নেই।", 403) };
  }
  return { ok: true, db, admin };
}

/** Service-role client or a 503 response, for public-but-server-checked routes. */
export function requireDb(): { ok: true; db: SupabaseClient } | { ok: false; response: NextResponse } {
  const db = supabaseAdmin();
  if (!db) return { ok: false, response: jsonError("সার্ভিস এখনো চালু হয়নি।", 503) };
  return { ok: true, db };
}
