// Owner (Main Admin) identity via Supabase Auth — পলি সাথী.
// Signing in to the app (Google or email/password) with the owner's verified
// email grants a Main Admin session automatically. The email is taken ONLY
// from the server-verified Supabase session (auth.getUser), never from
// anything the client sends. Every other email gets nothing.
import { randomBytes } from "node:crypto";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";
import {
  createSession, hashPassword, logActivity, type AdminAccount,
} from "@/lib/admin/auth";

export const OWNER_EMAIL = "zobaerhasan431@gmail.com";
export const OWNER_USERNAME = "zobaerio";

/** Pure check (unit-testable): exact owner email + verified/confirmed. */
export function isOwnerUser(
  user: { email?: string | null; email_confirmed_at?: string | null; confirmed_at?: string | null } | null | undefined,
): boolean {
  if (!user?.email) return false;
  if (user.email.trim().toLowerCase() !== OWNER_EMAIL) return false;
  // Google sign-in and confirmed email/password both set email_confirmed_at.
  return Boolean(user.email_confirmed_at || user.confirmed_at);
}

/** Server-verified current Supabase user, or null. */
export async function currentAuthUser(): Promise<User | null> {
  const sb = await supabaseServer();
  if (!sb) return null;
  const { data: { user } } = await sb.auth.getUser();
  return user ?? null;
}

export async function isOwnerSignedIn(): Promise<boolean> {
  return isOwnerUser(await currentAuthUser());
}

const ALL_PERMS = {
  fee_orders: true, fee_directory: true, moderation: true,
  add_notices: true, add_info: true,
};

/**
 * Find the Main Admin account, creating/linking it on first owner login.
 * The created account has a random unusable password hash — the owner signs
 * in with Google; the hidden-bar password login stays available once he sets
 * a password through setup only if no main admin exists yet.
 */
export async function ensureOwnerAdmin(
  db: SupabaseClient,
  user: User,
): Promise<AdminAccount | null> {
  const { data: existing } = await db
    .from("admin_accounts").select("*").eq("role", "main")
    .order("created_at", { ascending: true }).limit(1);
  if (existing && existing.length > 0) return existing[0] as AdminAccount;

  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const displayName =
    (typeof meta.full_name === "string" && meta.full_name.trim()) ||
    (typeof meta.name === "string" && meta.name.trim()) ||
    "MD Zobaer Hasan";
  const { data, error } = await db.from("admin_accounts").insert({
    username: OWNER_USERNAME,
    display_name: displayName,
    password_hash: hashPassword(randomBytes(32).toString("base64url")),
    role: "main",
    permissions: ALL_PERMS,
  }).select("*").single();
  if (!error && data) {
    await logActivity(db, (data as AdminAccount).id, "setup_main_admin_google", {
      username: OWNER_USERNAME, email: OWNER_EMAIL,
    });
    return data as AdminAccount;
  }
  // Race / username taken: re-read main, else the zobaerio row if it is main.
  const { data: again } = await db
    .from("admin_accounts").select("*").eq("role", "main")
    .order("created_at", { ascending: true }).limit(1);
  if (again && again.length > 0) return again[0] as AdminAccount;
  return null;
}

/**
 * If the current Supabase session is the verified owner, create a Main Admin
 * session. Returns admin + cookie token, or null for everyone else.
 */
export async function grantOwnerAdminSession(db: SupabaseClient): Promise<{
  admin: AdminAccount; token: string; expiresAt: Date;
} | null> {
  const user = await currentAuthUser();
  if (!isOwnerUser(user) || !user) return null;
  const admin = await ensureOwnerAdmin(db, user);
  if (!admin) return null;
  const session = await createSession(db, admin.id);
  if (!session) return null;
  const provider =
    (user.app_metadata as Record<string, unknown> | undefined)?.provider ?? "email";
  await logActivity(db, admin.id, "login_owner_google", {
    email: OWNER_EMAIL, provider: String(provider),
  });
  return { admin, token: session.token, expiresAt: session.expiresAt };
}
