// Admin API — single catch-all route. Every handler re-checks the session and
// the role/permission server-side; the UI hiding a tab is never the security.
// Moderators can never reach config (payment numbers), moderators, invites,
// activity or income: those routes require role "main".
import { NextResponse, type NextRequest } from "next/server";
import { randomBytes, randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  clearLoginFailures, clearSessionCookie, createSession, hashPassword,
  jsonError, lockedMinutes, lockoutKey, logActivity, normalizePermissions,
  recordLoginFailure, requireAdmin, requireDb, revokeAllSessions,
  revokeSession, sessionCookie, sha256Hex, toPublicAdmin, verifyPassword,
  type AdminAccount, type AdminPermission,
} from "@/lib/admin/auth";
import { FEE_TYPES, feeTypeLabel } from "@/lib/types";
import { grantOwnerAdminSession, isOwnerSignedIn } from "@/lib/admin/owner";
import { sendPushToUser } from "@/lib/push-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BUCKET = "fee-screenshots";
const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{2,29}$/;
const PHONE_RE = /^01[3-9]\d{8}$/;

const str = (v: unknown, max = 200): string =>
  typeof v === "string" ? v.trim().slice(0, max) : "";
const isUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

async function body(req: NextRequest): Promise<Record<string, unknown>> {
  try {
    const j = await req.json();
    return j && typeof j === "object" ? (j as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Insert, retrying without optional columns if the schema lacks them. */
async function insertFlex(
  db: SupabaseClient, table: string, row: Record<string, unknown>, optional: string[],
) {
  const first = await db.from(table).insert(row).select("*").single();
  if (!first.error) return first;
  const minimal = { ...row };
  optional.forEach((k) => delete minimal[k]);
  if (Object.keys(minimal).length === Object.keys(row).length) return first;
  return db.from(table).insert(minimal).select("*").single();
}

async function mainExists(db: SupabaseClient): Promise<boolean> {
  const { data } = await db
    .from("admin_accounts").select("id").eq("role", "main").limit(1);
  return Boolean(data && data.length > 0);
}

async function signedUrl(db: SupabaseClient, path: string | null): Promise<string | null> {
  if (!path) return null;
  const { data } = await db.storage.from(BUCKET).createSignedUrl(path, 3600);
  return data?.signedUrl ?? null;
}

async function notify(
  db: SupabaseClient, userId: string, title: string, text: string,
) {
  await db.from("notifications").insert({
    user_id: userId, kind: "fee_order", title, body: text, link: "/fee",
  });
  await sendPushToUser(db, userId, title, text, "/fee");
}

const ORDER_STATUSES = ["verifying", "received", "paid", "cancelled_refund"];

/** Bangla student message per status transition. */
function statusMessage(order: Record<string, unknown>, status: string, reason?: string) {
  const fee = feeTypeLabel(String(order.fee_type));
  const total = Number(order.total ?? 0);
  const code = String(order.order_code);
  if (status === "received")
    return { title: "টাকা পেয়েছি ✅",
      text: `আপনার ${fee} বাবদ ৳${total} টাকা আমরা পেয়েছি (অর্ডার ${code})। ফি পরিশোধ হলেই আবার জানানো হবে।` };
  if (status === "paid")
    return { title: "ফি দেওয়া হয়ে গেছে ✅",
      text: `আপনার ${fee} দেওয়া হয়ে গেছে (অর্ডার ${code}, মোট ৳${total})। রসিদ অ্যাপের "আমার অর্ডার" অংশে পাবেন।` };
  if (status === "cancelled_refund")
    return { title: "অর্ডার বাতিল / রিফান্ড",
      text: `আপনার অর্ডার ${code} (${fee}, ৳${total}) বাতিল করা হয়েছে।${reason ? ` কারণ: ${reason}` : ""} টাকা ফেরতের বিষয়ে অ্যাপে নোট দেখুন বা যোগাযোগ করুন।` };
  return null;
}

// ---------------------------------------------------------------- handlers
async function handleSetup(req: NextRequest) {
  const g = requireDb();
  if (!g.ok) return g.response;
  const { db } = g;
  if (await mainExists(db)) return jsonError("মেইন অ্যাডমিন ইতিমধ্যে তৈরি হয়ে গেছে।", 409);
  const b = await body(req);
  const displayName = str(b.display_name, 80);
  const username = str(b.username, 30).toLowerCase();
  const password = typeof b.password === "string" ? b.password : "";
  if (!displayName) return jsonError("নাম দাও।");
  if (!USERNAME_RE.test(username)) return jsonError("ইউজারনেমে শুধু ছোট হাতের ইংরেজি অক্ষর, সংখ্যা, ডট, আন্ডারস্কোর বা হাইফেন চলবে (৩–৩০ অক্ষর)।");
  if (password.length < 8) return jsonError("পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।");
  const { data, error } = await insertFlex(db, "admin_accounts", {
    username, display_name: displayName, password_hash: hashPassword(password),
    role: "main",
    permissions: { fee_orders: true, fee_directory: true, moderation: true, add_notices: true, add_info: true },
  }, ["display_name"]);
  if (error || !data) return jsonError("অ্যাকাউন্ট তৈরি করা গেল না। আবার চেষ্টা করো।", 500);
  const admin = data as AdminAccount;
  await logActivity(db, admin.id, "setup_main_admin", { username });
  const session = await createSession(db, admin.id);
  const res = NextResponse.json({ admin: toPublicAdmin(admin) });
  if (session) res.headers.set("Set-Cookie", sessionCookie(session.token, session.expiresAt));
  return res;
}

async function handleLogin(req: NextRequest) {
  const g = requireDb();
  if (!g.ok) return g.response;
  const { db } = g;
  const b = await body(req);
  const username = str(b.username, 30).toLowerCase();
  const password = typeof b.password === "string" ? b.password : "";
  if (!username || !password) return jsonError("ইউজারনেম ও পাসওয়ার্ড দাও।");
  const key = lockoutKey(username, req);
  const { data } = await db.from("admin_accounts").select("*").eq("username", username).maybeSingle();
  const account = (data as AdminAccount) ?? null;
  const locked = lockedMinutes(key, account);
  if (locked > 0) return jsonError(`অনেকবার ভুল পাসওয়ার্ড দেওয়া হয়েছে। ${locked} মিনিট পর আবার চেষ্টা করো।`, 429);
  if (!account || !verifyPassword(password, account.password_hash)) {
    await recordLoginFailure(db, key, account);
    if (account) await logActivity(db, account.id, "login_failed", { username });
    return jsonError("ইউজারনেম বা পাসওয়ার্ড ভুল।", 401);
  }
  await clearLoginFailures(db, key, account);
  const session = await createSession(db, account.id);
  if (!session) return jsonError("সেশন তৈরি করা গেল না। আবার চেষ্টা করো।", 500);
  await logActivity(db, account.id, "login", { username });
  const res = NextResponse.json({ admin: toPublicAdmin(account) });
  res.headers.set("Set-Cookie", sessionCookie(session.token, session.expiresAt));
  return res;
}

async function handleInviteAccept(req: NextRequest) {
  const g = requireDb();
  if (!g.ok) return g.response;
  const { db } = g;
  const b = await body(req);
  const code = str(b.code, 40).toUpperCase().replace(/[^A-Z0-9]/g, "");
  const displayName = str(b.display_name, 80);
  const username = str(b.username, 30).toLowerCase();
  const password = typeof b.password === "string" ? b.password : "";
  if (code.length < 12) return jsonError("ইনভাইট কোড ঠিকমতো দাও।");
  if (!displayName) return jsonError("নাম দাও।");
  if (!USERNAME_RE.test(username)) return jsonError("ইউজারনেমে শুধু ছোট হাতের ইংরেজি অক্ষর, সংখ্যা, ডট, আন্ডারস্কোর বা হাইফেন চলবে (৩–৩০ অক্ষর)।");
  if (password.length < 8) return jsonError("পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।");
  const { data: invite } = await db
    .from("admin_invites").select("*").eq("code_hash", sha256Hex(code)).maybeSingle();
  if (!invite || invite.used) return jsonError("এই ইনভাইট কোডটি কাজ করছে না (ব্যবহৃত বা ভুল)।", 400);
  if (new Date(invite.expires_at as string).getTime() <= Date.now())
    return jsonError("ইনভাইট কোডের মেয়াদ শেষ হয়ে গেছে। মেইন অ্যাডমিনের কাছে নতুন কোড চাও।", 400);
  const { data: taken } = await db
    .from("admin_accounts").select("id").eq("username", username).maybeSingle();
  if (taken) return jsonError("এই ইউজারনেমটি আগেই নেওয়া হয়েছে। অন্য একটি বেছে নাও।", 409);
  const permissions = normalizePermissions(
    (invite as Record<string, unknown>).permissions,
  );
  const { data, error } = await insertFlex(db, "admin_accounts", {
    username, display_name: displayName, password_hash: hashPassword(password),
    role: "moderator", permissions,
  }, ["display_name"]);
  if (error || !data) return jsonError("অ্যাকাউন্ট তৈরি করা গেল না। আবার চেষ্টা করো।", 500);
  await db.from("admin_invites").update({ used: true }).eq("id", invite.id as string);
  const admin = data as AdminAccount;
  await logActivity(db, admin.id, "invite_accepted", { username, permissions });
  const session = await createSession(db, admin.id);
  const res = NextResponse.json({ admin: toPublicAdmin(admin) });
  if (session) res.headers.set("Set-Cookie", sessionCookie(session.token, session.expiresAt));
  return res;
}

async function dashboard(db: SupabaseClient, admin: AdminAccount) {
  const perms = toPublicAdmin(admin).permissions;
  const out: Record<string, unknown> = { admin: toPublicAdmin(admin) };
  const count = async (table: string, apply?: (q: any) => any) => {
    let q = db.from(table).select("id", { count: "exact", head: true });
    if (apply) q = apply(q);
    const { count: c } = await q;
    return c ?? 0;
  };
  if (perms.fee_orders) {
    out.orders_verifying = await count("fee_orders", (q) => q.eq("status", "verifying"));
    out.orders_received = await count("fee_orders", (q) => q.eq("status", "received"));
    out.orders_total = await count("fee_orders");
    out.orders_paid = await count("fee_orders", (q) => q.eq("status", "paid"));
    out.orders_cancelled = await count("fee_orders", (q) => q.eq("status", "cancelled_refund"));
  }
  if (perms.fee_directory) {
    out.directory_pending = await count("fee_directory", (q) => q.eq("status", "pending"));
    out.directory_verified = await count("fee_directory", (q) => q.eq("status", "verified"));
  }
  if (perms.moderation) {
    out.student_info = await count("student_info");
    out.private_institutes_pending = await count("institutes", (q) =>
      q.eq("type", "private").eq("approved", false));
  }
  if (perms.add_notices) {
    out.moderator_notices = await count("official_notices", (q) => {
      q = q.eq("source", "moderator");
      return admin.role === "main" ? q : q.eq("contributor_id", admin.id);
    });
  }
  if (perms.add_info) {
    out.moderator_info = await count("moderator_info", (q) =>
      admin.role === "main" ? q : q.eq("contributor_id", admin.id));
  }
  if (admin.role === "main") out.income = await incomeSummary(db);
  return NextResponse.json(out);
}

async function incomeSummary(db: SupabaseClient) {
  const { data } = await db
    .from("fee_orders")
    .select("service_charge,total,created_at")
    .eq("status", "paid")
    .limit(5000);
  const rows = (data ?? []) as { service_charge: number; total: number; created_at: string }[];
  const monthStart = new Date();
  monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
  const thisMonth = rows.filter((r) => new Date(r.created_at) >= monthStart);
  const { data: receivedRows } = await db
    .from("fee_orders").select("total").in("status", ["received", "paid"]).limit(5000);
  const received = (receivedRows ?? []) as { total: number }[];
  return {
    paid_count: rows.length,
    service_income: rows.reduce((s, r) => s + (r.service_charge || 0), 0),
    total_collected: rows.reduce((s, r) => s + (r.total || 0), 0),
    month_paid_count: thisMonth.length,
    month_service_income: thisMonth.reduce((s, r) => s + (r.service_charge || 0), 0),
    received_count: received.length,
    received_total: received.reduce((s, r) => s + (r.total || 0), 0),
  };
}

// ---------------------------------------------------------------- router
type Ctx = { params: Promise<{ path: string[] }> };

async function dispatch(req: NextRequest, ctx: Ctx): Promise<NextResponse> {
  const seg = (await ctx.params).path ?? [];
  const route = seg.join("/");
  const method = req.method;
  const url = new URL(req.url);

  // Public (pre-login) endpoints.
  if (route === "status" && method === "GET") {
    const g = requireDb();
    if (!g.ok) return NextResponse.json({ configured: false, needs_setup: false });
    return NextResponse.json({ configured: true, needs_setup: !(await mainExists(g.db)) });
  }
  if (route === "owner-status" && method === "GET") {
    // Reveals only to the signed-in user whether THEY are the owner.
    return NextResponse.json({ is_owner: await isOwnerSignedIn() });
  }
  if (route === "owner-login" && method === "POST") {
    // Google/email sign-in with the owner's verified email -> Main Admin.
    const g = requireDb();
    if (!g.ok) return g.response;
    const grant = await grantOwnerAdminSession(g.db);
    if (!grant) return jsonError("এই অ্যাকাউন্টে অ্যাডমিন অ্যাক্সেস নেই।", 403);
    const res = NextResponse.json({ admin: toPublicAdmin(grant.admin) });
    res.headers.set("Set-Cookie", sessionCookie(grant.token, grant.expiresAt));
    return res;
  }
  if (route === "setup" && method === "POST") return handleSetup(req);
  if (route === "login" && method === "POST") return handleLogin(req);
  if (route === "invite/accept" && method === "POST") return handleInviteAccept(req);
  if (route === "logout" && method === "POST") {
    const g = requireDb();
    if (g.ok) {
      const guard = await requireAdmin(req);
      if (guard.ok) await logActivity(g.db, guard.admin.id, "logout", {});
      await revokeSession(g.db, req);
    }
    const res = NextResponse.json({ ok: true });
    res.headers.set("Set-Cookie", clearSessionCookie());
    return res;
  }

  // Everything below needs a session. Permission per route:
  const permFor = (): AdminPermission | "main" | undefined => {
    if (route.startsWith("orders")) return "fee_orders";
    if (route.startsWith("directory")) return "fee_directory";
    if (route.startsWith("moderation")) return "moderation";
    if (route.startsWith("content/notices")) return "add_notices";
    if (route.startsWith("content/info")) return "add_info";
    if (["config", "moderators", "activity", "income"].some((p) => route.startsWith(p)))
      return "main";
    return undefined; // me, dashboard
  };
  const guard = await requireAdmin(req, permFor());
  if (!guard.ok) return guard.response;
  const { db, admin } = guard;
  const log = (action: string, details: Record<string, unknown> = {}) =>
    logActivity(db, admin.id, action, details);

  if (route === "password/set" && method === "POST") {
    // Own-account password (e.g. owner after Google sign-in, so the
    // hidden-bar username/password login also works afterwards).
    const b = await body(req);
    const password = typeof b.password === "string" ? b.password : "";
    if (password.length < 8) return jsonError("পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।");
    const { error } = await db.from("admin_accounts")
      .update({ password_hash: hashPassword(password) }).eq("id", admin.id);
    if (error) return jsonError("পাসওয়ার্ড সেট করা গেল না।", 500);
    await log("password_set", { username: admin.username });
    return NextResponse.json({ ok: true });
  }
  if (route === "me" && method === "GET")
    return NextResponse.json({ admin: toPublicAdmin(admin) });
  if (route === "dashboard" && method === "GET") return dashboard(db, admin);
  if (route === "income" && method === "GET")
    return NextResponse.json(await incomeSummary(db));

  // ---- Service config (main only: contains payment numbers) ----
  if (route === "config" && method === "GET") {
    const { data } = await db.from("fee_service_config").select("*").eq("id", 1).maybeSingle();
    return NextResponse.json({
      config: data ?? { id: 1, active: false, service_charge: 20, bkash_number: null, nagad_number: null },
    });
  }
  if (route === "config" && method === "POST") {
    const b = await body(req);
    const active = b.active === true;
    const charge = Number(b.service_charge);
    const bkash = str(b.bkash_number, 20).replace(/[\s-]/g, "");
    const nagad = str(b.nagad_number, 20).replace(/[\s-]/g, "");
    if (!Number.isInteger(charge) || charge < 0 || charge > 200)
      return jsonError("সার্ভিস চার্জ ঠিকমতো দাও।");
    if (bkash && !PHONE_RE.test(bkash)) return jsonError("বিকাশ নম্বরটি ঠিক নয় (১১ সংখ্যার মোবাইল নম্বর দাও)।");
    if (nagad && !PHONE_RE.test(nagad)) return jsonError("নগদ নম্বরটি ঠিক নয় (১১ সংখ্যার মোবাইল নম্বর দাও)।");
    if (active && !bkash && !nagad)
      return jsonError("সার্ভিস চালু করার আগে অন্তত একটি পেমেন্ট নম্বর (বিকাশ বা নগদ) দাও।");
    const row = {
      id: 1, active, service_charge: charge,
      bkash_number: bkash || null, nagad_number: nagad || null,
    };
    const { data, error } = await db
      .from("fee_service_config").upsert(row, { onConflict: "id" }).select("*").single();
    if (error) return jsonError("সেটিং সেভ করা গেল না।", 500);
    await log("config_update", { active, service_charge: charge, bkash_set: Boolean(bkash), nagad_set: Boolean(nagad) });
    return NextResponse.json({ config: data });
  }

  // ---- Fee orders ----
  const orderFilters = (query: any) => {
    const status = url.searchParams.get("status") ?? "";
    const methodF = url.searchParams.get("method") ?? "";
    const institute = (url.searchParams.get("institute") ?? "").replace(/[,()%]/g, "").trim();
    const from = url.searchParams.get("from") ?? "";
    const to = url.searchParams.get("to") ?? "";
    const q = (url.searchParams.get("q") ?? "").replace(/[,()%]/g, "").trim();
    if (ORDER_STATUSES.includes(status)) query = query.eq("status", status);
    if (["bkash", "nagad"].includes(methodF)) query = query.eq("payment_method", methodF);
    if (institute) query = query.ilike("institute_name", `%${institute}%`);
    if (/^\d{4}-\d{2}-\d{2}$/.test(from)) query = query.gte("created_at", `${from}T00:00:00+06:00`);
    if (/^\d{4}-\d{2}-\d{2}$/.test(to)) query = query.lte("created_at", `${to}T23:59:59+06:00`);
    if (q) query = query.or(
      `order_code.ilike.%${q}%,student_name.ilike.%${q}%,phone.ilike.%${q}%,contact_number.ilike.%${q}%,trx_id.ilike.%${q}%,roll.ilike.%${q}%,sender_number.ilike.%${q}%`,
    );
    return query;
  };
  if (route === "orders/export" && method === "GET") {
    const { data, error } = await orderFilters(
      db.from("fee_orders").select("*").order("created_at", { ascending: false }).limit(5000));
    if (error) return jsonError("এক্সপোর্ট করা গেল না।", 500);
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const head = ["order_code","date","student_name","roll","semester","institute","department","fee_type","fee_amount","service_charge","total","method","sender_number","contact_number","trx_id","status"];
    const lines = [head.join(",")];
    for (const o of (data ?? []) as Record<string, unknown>[]) {
      lines.push([o.order_code, o.created_at, o.student_name, o.roll, o.semester, o.institute_name,
        o.department, feeTypeLabel(String(o.fee_type)), o.fee_amount, o.service_charge,
        o.total, o.payment_method, o.sender_number, o.contact_number ?? o.phone, o.trx_id, o.status].map(esc).join(","));
    }
    await log("orders_export", { rows: (data ?? []).length });
    return new NextResponse("\ufeff" + lines.join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="poli-sathi-fee-orders.csv"`,
      },
    });
  }
  if (route === "orders" && method === "GET") {
    const { data, error } = await orderFilters(
      db.from("fee_orders").select("*").order("created_at", { ascending: false }).limit(500));
    if (error) return jsonError("অর্ডার লোড করা গেল না।", 500);
    const orders = (data ?? []) as Record<string, unknown>[];
    // Summary over ALL orders (not just filtered page). Money totals: main only.
    const { data: all } = await db.from("fee_orders")
      .select("status,total,service_charge").limit(5000);
    const rows = (all ?? []) as { status: string; total: number; service_charge: number }[];
    const summary: Record<string, unknown> = {
      total_orders: rows.length,
      verifying: rows.filter((r) => r.status === "verifying").length,
      received: rows.filter((r) => r.status === "received").length,
      paid: rows.filter((r) => r.status === "paid").length,
      cancelled_refund: rows.filter((r) => r.status === "cancelled_refund").length,
    };
    if (admin.role === "main") {
      const got = rows.filter((r) => r.status === "received" || r.status === "paid");
      summary.amount_received = got.reduce((s, r) => s + (r.total || 0), 0);
      summary.service_income = rows.filter((r) => r.status === "paid")
        .reduce((s, r) => s + (r.service_charge || 0), 0);
    }
    return NextResponse.json({ orders, summary });
  }
  if (seg[0] === "orders" && seg[1] && isUuid(seg[1])) {
    const id = seg[1];
    const { data: order } = await db.from("fee_orders").select("*").eq("id", id).maybeSingle();
    if (!order) return jsonError("অর্ডার পাওয়া গেল না।", 404);
    if (seg.length === 2 && method === "GET") {
      return NextResponse.json({
        order,
        screenshot_url: await signedUrl(db, order.screenshot_path as string | null),
        receipt_url: await signedUrl(db, order.receipt_path as string | null),
      });
    }
    if (seg[2] === "status" && method === "POST") {
      const b = await body(req);
      const status = str(b.status, 30);
      if (!ORDER_STATUSES.includes(status)) return jsonError("স্ট্যাটাস ঠিক নয়।");
      const adminNote = str(b.admin_note, 500) || null;
      const reason = str(b.refund_reason, 500) || adminNote || undefined;
      if (status === "cancelled_refund" && order.status !== "cancelled_refund" && !reason)
        return jsonError("বাতিল/রিফান্ডের কারণ লেখো — ছাত্রকে জানানো হবে।");
      const now = new Date().toISOString();
      const patch: Record<string, unknown> = { status, admin_note: adminNote, updated_at: now };
      if (status === "received" && !order.payment_received_at) patch.payment_received_at = now;
      if (status === "paid") {
        if (!order.payment_received_at) patch.payment_received_at = now;
        patch.fee_paid_at = now;
      }
      if (status === "cancelled_refund") { patch.refunded_at = now; patch.refund_reason = reason ?? null; }
      const { data, error } = await db
        .from("fee_orders").update(patch).eq("id", id).select("*").single();
      if (error) return jsonError("স্ট্যাটাস বদলানো গেল না।", 500);
      await log("order_status", { order_code: order.order_code, from: order.status, to: status });
      if (status !== order.status) {
        const msg = statusMessage(order, status, reason);
        if (msg) await notify(db, order.user_id as string, msg.title, msg.text);
      }
      return NextResponse.json({ order: data });
    }
    if (seg[2] === "receipt" && method === "POST") {
      const form = await req.formData().catch(() => null);
      const file = form?.get("file");
      if (!(file instanceof File) || file.size === 0) return jsonError("রসিদের ছবি/ফাইল দাও।");
      if (file.size > 5 * 1024 * 1024) return jsonError("ফাইল ৫ MB-এর বেশি হতে পারবে না।");
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
      if (!["jpg", "jpeg", "png", "webp", "pdf"].includes(ext))
        return jsonError("শুধু ছবি (JPG/PNG/WEBP) বা PDF দেওয়া যাবে।");
      const path = `receipts/${order.order_code}-${Date.now()}.${ext}`;
      const up = await db.storage.from(BUCKET)
        .upload(path, await file.arrayBuffer(), { contentType: file.type || "application/octet-stream" });
      if (up.error) return jsonError("রসিদ আপলোড করা গেল না। আবার চেষ্টা করো।", 500);
      const now = new Date().toISOString();
      const { data, error } = await db
        .from("fee_orders")
        .update({ receipt_path: path, status: "paid", fee_paid_at: now,
          payment_received_at: order.payment_received_at ?? now, updated_at: now })
        .eq("id", id).select("*").single();
      if (error) return jsonError("রসিদ সেভ করা গেল না।", 500);
      await log("order_receipt_upload", { order_code: order.order_code });
      const msg = statusMessage(order, "paid");
      if (msg) await notify(db, order.user_id as string, msg.title, msg.text);
      return NextResponse.json({ order: data, receipt_url: await signedUrl(db, path) });
    }
  }

  // ---- Fee directory ----
  if (route === "directory" && method === "GET") {
    const status = url.searchParams.get("status") ?? "";
    let query = db.from("fee_directory").select("*").order("created_at", { ascending: false }).limit(500);
    if (["pending", "verified", "rejected"].includes(status)) query = query.eq("status", status);
    const { data, error } = await query;
    if (error) return jsonError("ফি ডিরেক্টরি লোড করা গেল না।", 500);
    return NextResponse.json({ entries: data ?? [] });
  }
  if (route === "directory" && method === "POST") {
    // Bulk upsert of verified entries (admin bulk entry per institute).
    const b = await body(req);
    const entries = Array.isArray(b.entries) ? b.entries : [];
    if (entries.length === 0 || entries.length > 100) return jsonError("এন্ট্রি ঠিকমতো দাও।");
    let saved = 0;
    for (const raw of entries) {
      const e = raw as Record<string, unknown>;
      const instituteName = str(e.institute_name, 160);
      const feeType = str(e.fee_type, 40);
      const amount = Number(e.amount);
      const semester = e.semester == null || e.semester === "" ? null : Number(e.semester);
      const session = str(e.session, 40) || null;
      const sourceUrl = str(e.source_url, 500) || null;
      if (!instituteName || !FEE_TYPES.some((f) => f.key === feeType)) continue;
      if (!Number.isInteger(amount) || amount <= 0 || amount > 200000) continue;
      if (semester !== null && (!Number.isInteger(semester) || semester < 1 || semester > 8)) continue;
      let existingQ = db.from("fee_directory").select("id")
        .eq("institute_name", instituteName).eq("fee_type", feeType).eq("status", "verified");
      existingQ = semester === null ? existingQ.is("semester", null) : existingQ.eq("semester", semester);
      existingQ = session === null ? existingQ.is("session", null) : existingQ.eq("session", session);
      const { data: existing } = await existingQ.maybeSingle();
      const row = {
        institute_id: str(e.institute_id, 60) || null, institute_name: instituteName,
        fee_type: feeType, semester, session, amount, source_url: sourceUrl,
        status: "verified", verified_at: new Date().toISOString(),
      };
      const res = existing
        ? await db.from("fee_directory").update(row).eq("id", existing.id as string)
        : await db.from("fee_directory").insert(row);
      if (!res.error) saved += 1;
    }
    await log("directory_bulk_upsert", { saved, submitted: entries.length });
    return NextResponse.json({ saved });
  }
  if (seg[0] === "directory" && seg[1] && isUuid(seg[1])) {
    const id = seg[1];
    if (seg[2] === "approve" && method === "POST") {
      const { data, error } = await db.from("fee_directory")
        .update({ status: "verified", verified_at: new Date().toISOString() })
        .eq("id", id).select("*").single();
      if (error) return jsonError("অনুমোদন করা গেল না।", 500);
      await log("directory_approve", { id, institute_name: data.institute_name, fee_type: data.fee_type });
      return NextResponse.json({ entry: data });
    }
    if (seg[2] === "reject" && method === "POST") {
      const { error } = await db.from("fee_directory").update({ status: "rejected" }).eq("id", id);
      if (error) return jsonError("বাতিল করা গেল না।", 500);
      await log("directory_reject", { id });
      return NextResponse.json({ ok: true });
    }
    if (seg.length === 2 && method === "PATCH") {
      const b = await body(req);
      const patch: Record<string, unknown> = {};
      if (b.amount !== undefined) {
        const amount = Number(b.amount);
        if (!Number.isInteger(amount) || amount <= 0 || amount > 200000)
          return jsonError("টাকার পরিমাণ ঠিক নয়।");
        patch.amount = amount;
      }
      if (b.fee_type !== undefined) {
        const feeType = str(b.fee_type, 40);
        if (!FEE_TYPES.some((f) => f.key === feeType)) return jsonError("ফির ধরন ঠিক নয়।");
        patch.fee_type = feeType;
      }
      if (b.semester !== undefined) {
        const semester = b.semester === null || b.semester === "" ? null : Number(b.semester);
        if (semester !== null && (!Number.isInteger(semester) || semester < 1 || semester > 8))
          return jsonError("সেমিস্টার ঠিক নয়।");
        patch.semester = semester;
      }
      if (b.session !== undefined) patch.session = str(b.session, 40) || null;
      if (b.source_url !== undefined) patch.source_url = str(b.source_url, 500) || null;
      if (b.institute_name !== undefined) {
        const name = str(b.institute_name, 160);
        if (!name) return jsonError("প্রতিষ্ঠানের নাম দাও।");
        patch.institute_name = name;
      }
      if (Object.keys(patch).length === 0) return jsonError("বদলানোর কিছু নেই।");
      patch.verified_at = new Date().toISOString();
      const { data, error } = await db.from("fee_directory").update(patch).eq("id", id).select("*").single();
      if (error) return jsonError("সেভ করা গেল না।", 500);
      await log("directory_edit", { id, fields: Object.keys(patch) });
      return NextResponse.json({ entry: data });
    }
    if (seg.length === 2 && method === "DELETE") {
      const { error } = await db.from("fee_directory").delete().eq("id", id);
      if (error) return jsonError("মুছে ফেলা গেল না।", 500);
      await log("directory_delete", { id });
      return NextResponse.json({ ok: true });
    }
  }

  // ---- Moderation ----
  if (route === "moderation/student-info" && method === "GET") {
    const { data, error } = await db.from("student_info").select("*")
      .order("created_at", { ascending: false }).limit(200);
    if (error) return jsonError("তথ্য লোড করা গেল না।", 500);
    return NextResponse.json({ items: data ?? [] });
  }
  if (seg[0] === "moderation" && seg[1] === "student-info" && seg[2] && method === "DELETE") {
    const { error } = await db.from("student_info").delete().eq("id", seg[2]);
    if (error) return jsonError("মুছে ফেলা গেল না।", 500);
    await log("moderation_student_info_delete", { id: seg[2] });
    return NextResponse.json({ ok: true });
  }
  if (route === "moderation/reports" && method === "GET") {
    const { data, error } = await db.from("chat_reports").select("*")
      .order("created_at", { ascending: false }).limit(200);
    if (error) return jsonError("রিপোর্ট লোড করা গেল না।", 500);
    return NextResponse.json({ items: data ?? [] });
  }
  if (seg[0] === "moderation" && seg[1] === "reports" && seg[2] && seg[3] === "resolve" && method === "POST") {
    let res = await db.from("chat_reports").update({ resolved: true }).eq("id", seg[2]);
    if (res.error) res = await db.from("chat_reports").update({ status: "resolved" }).eq("id", seg[2]);
    if (res.error) return jsonError("সমাধান হিসেবে চিহ্নিত করা গেল না।", 500);
    await log("moderation_report_resolve", { id: seg[2] });
    return NextResponse.json({ ok: true });
  }
  if (route === "moderation/notices" && method === "GET") {
    const { data, error } = await db.from("official_notices").select("*")
      .order("created_at", { ascending: false }).limit(200);
    if (error) return jsonError("নোটিশ লোড করা গেল না।", 500);
    return NextResponse.json({ items: data ?? [] });
  }
  if (seg[0] === "moderation" && seg[1] === "notices" && seg[2] && seg[3] === "hide" && method === "POST") {
    const b = await body(req);
    const hidden = b.hidden !== false;
    const { error } = await db.from("official_notices").update({ hidden }).eq("id", seg[2]);
    if (error) return jsonError("নোটিশের অবস্থা বদলানো গেল না।", 500);
    await log(hidden ? "moderation_notice_hide" : "moderation_notice_show", { id: seg[2] });
    return NextResponse.json({ ok: true, hidden });
  }
  if (route === "moderation/institutes" && method === "GET") {
    const { data, error } = await db.from("institutes").select("*")
      .eq("type", "private").order("name_bn", { ascending: true }).limit(300);
    if (error) return jsonError("প্রতিষ্ঠান লোড করা গেল না।", 500);
    return NextResponse.json({ items: data ?? [] });
  }
  if (seg[0] === "moderation" && seg[1] === "institutes" && seg[2] && seg[3] === "approve" && method === "POST") {
    const b = await body(req);
    const approved = b.approved !== false;
    const { error } = await db.from("institutes").update({ approved }).eq("id", seg[2]);
    if (error) return jsonError("অনুমোদনের অবস্থা বদলানো গেল না।", 500);
    await log(approved ? "moderation_institute_approve" : "moderation_institute_unapprove", { id: seg[2] });
    return NextResponse.json({ ok: true, approved });
  }

  // ---- Moderator content: notices (add_notices) + info (add_info) ----
  // Permission is enforced by permFor() above; ownership is enforced here:
  // a moderator can edit/hide/delete only their own entries, the main admin
  // can manage every moderator entry. Auto-synced official notices are never
  // touched here (source must be 'moderator').
  const NOTICE_CATEGORIES = ["form_fillup", "registration", "exam", "result", "admission", "scholarship", "other"];
  const validUrl = (v: string): boolean => {
    try {
      const u = new URL(v);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  };
  const validDate = (v: string): boolean =>
    /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));
  const contributorName = admin.display_name || admin.username;
  const ownsOrMain = (row: Record<string, unknown>): boolean =>
    admin.role === "main" || row.contributor_id === admin.id;

  /** Validate + normalize a moderator-notice payload (create or full edit). */
  const noticePayload = async (
    b: Record<string, unknown>,
  ): Promise<{ row: Record<string, unknown> } | { error: string }> => {
    const title = str(b.title, 300);
    const keyFact = str(b.key_fact, 500);
    const details = str(b.details, 5000);
    const category = str(b.category, 40) || "other";
    const sourceUrl = str(b.source_url, 1000);
    const attachmentUrl = str(b.attachment_url, 1000);
    const importantDate = str(b.important_date, 10);
    const instituteId = str(b.institute_id, 60);
    let instituteName = str(b.institute_name, 200);
    if (title.length < 5) return { error: "নোটিশের শিরোনাম আরেকটু বড় করে লিখো।" };
    if (!keyFact && !details) return { error: "মূল তথ্য বা বিস্তারিত — অন্তত একটি লিখো।" };
    if (!NOTICE_CATEGORIES.includes(category)) return { error: "নোটিশের ধরন ঠিক নয়।" };
    if (!validUrl(sourceUrl)) return { error: "সোর্স লিংক আবশ্যক — অফিসিয়াল নোটিশ/পেজের সঠিক লিংক (https://…) দাও।" };
    if (attachmentUrl && !validUrl(attachmentUrl)) return { error: "সংযুক্তির লিংকটি ঠিক নয় (https://… দাও)।" };
    if (importantDate && !validDate(importantDate)) return { error: "গুরুত্বপূর্ণ তারিখটি ঠিক নয়।" };
    if (instituteId) {
      if (!isUuid(instituteId)) return { error: "প্রতিষ্ঠান ঠিকমতো বেছে নাও, অথবা নাম লিখে দাও।" };
      const { data: inst } = await db.from("institutes").select("id,name_bn").eq("id", instituteId).maybeSingle();
      if (!inst) return { error: "বেছে নেওয়া প্রতিষ্ঠানটি পাওয়া গেল না — নাম লিখে দাও।" };
      if (!instituteName) instituteName = String(inst.name_bn ?? "");
    }
    return {
      row: {
        title,
        key_fact: keyFact || null,
        details: details || null,
        category,
        important_date: importantDate || null,
        institute_id: instituteId || null,
        institute_name: instituteName || null,
        url: sourceUrl,
        pdf_url: attachmentUrl || null,
      },
    };
  };

  /**
   * In-app notification (same path as the official sync: notifications table,
   * kind 'notice') for students of the notice's institute and students who
   * follow that institute. Best-effort; never blocks publishing.
   */
  const notifyInstituteStudents = async (notice: Record<string, unknown>): Promise<number> => {
    const instituteId = notice.institute_id as string | null;
    if (!instituteId) return 0;
    try {
      const [profilesRes, followsRes] = await Promise.all([
        db.from("profiles").select("id").eq("institute_id", instituteId).limit(500),
        db.from("notice_follows").select("user_id").eq("follow_key", `institute:${instituteId}`).limit(500),
      ]);
      const userIds = new Set<string>();
      for (const r of (profilesRes.data ?? []) as Record<string, unknown>[]) userIds.add(r.id as string);
      for (const r of (followsRes.data ?? []) as Record<string, unknown>[]) userIds.add(r.user_id as string);
      if (!userIds.size) return 0;
      const bodyText = String(notice.key_fact || notice.title || "").slice(0, 200);
      const notes = [...userIds].slice(0, 500).map((user_id) => ({
        user_id, kind: "notice", title: "নতুন নোটিশ (মডারেটর)", body: bodyText, link: "/notices",
      }));
      const { error } = await db.from("notifications").insert(notes);
      return error ? 0 : notes.length;
    } catch {
      return 0;
    }
  };

  if (route === "content/notices" && method === "GET") {
    let query = db.from("official_notices").select("*").eq("source", "moderator")
      .order("created_at", { ascending: false }).limit(300);
    if (admin.role !== "main") query = query.eq("contributor_id", admin.id);
    const { data, error } = await query;
    if (error) return jsonError("নোটিশ লোড করা গেল না।", 500);
    return NextResponse.json({ items: data ?? [] });
  }
  if (route === "content/notices" && method === "POST") {
    const parsed = await noticePayload(await body(req));
    if ("error" in parsed) return jsonError(parsed.error);
    const { data, error } = await db.from("official_notices").insert({
      ...parsed.row,
      source: "moderator",
      contributor_id: admin.id,
      contributor_name: contributorName,
      dedupe_key: `moderator:${randomUUID()}`,
      published_at: new Date().toISOString(),
      hidden: false,
    }).select("*").single();
    if (error || !data) return jsonError("নোটিশ প্রকাশ করা গেল না। আবার চেষ্টা করো।", 500);
    const notified = await notifyInstituteStudents(data as Record<string, unknown>);
    await log("moderator_notice_publish", { id: data.id, title: data.title, institute_name: data.institute_name, notified });
    return NextResponse.json({ notice: data, notified });
  }
  if (seg[0] === "content" && seg[1] === "notices" && seg[2] && isUuid(seg[2])) {
    const id = seg[2];
    const { data: existing } = await db.from("official_notices").select("*").eq("id", id).maybeSingle();
    if (!existing || existing.source !== "moderator") return jsonError("নোটিশ পাওয়া গেল না।", 404);
    if (!ownsOrMain(existing as Record<string, unknown>))
      return jsonError("এই নোটিশটি অন্য মডারেটরের — শুধু নিজের নোটিশ বদলানো/মোছা যাবে।", 403);
    if (seg.length === 3 && method === "PATCH") {
      const parsed = await noticePayload(await body(req));
      if ("error" in parsed) return jsonError(parsed.error);
      const { data, error } = await db.from("official_notices")
        .update({ ...parsed.row, updated_at: new Date().toISOString() })
        .eq("id", id).select("*").single();
      if (error || !data) return jsonError("নোটিশ সেভ করা গেল না।", 500);
      await log("moderator_notice_edit", { id, title: data.title });
      return NextResponse.json({ notice: data });
    }
    if (seg[3] === "hide" && method === "POST") {
      const b = await body(req);
      const hidden = b.hidden !== false;
      const { error } = await db.from("official_notices").update({ hidden }).eq("id", id);
      if (error) return jsonError("নোটিশের অবস্থা বদলানো গেল না।", 500);
      await log(hidden ? "moderator_notice_hide" : "moderator_notice_show", { id, title: existing.title });
      return NextResponse.json({ ok: true, hidden });
    }
    if (seg.length === 3 && method === "DELETE") {
      const { error } = await db.from("official_notices").delete().eq("id", id);
      if (error) return jsonError("নোটিশ মুছে ফেলা গেল না।", 500);
      await log("moderator_notice_delete", { id, title: existing.title });
      return NextResponse.json({ ok: true });
    }
  }

  const infoPayload = (
    b: Record<string, unknown>,
  ): { row: Record<string, unknown> } | { error: string } => {
    const title = str(b.title, 200);
    const category = str(b.category, 60) || "সাধারণ";
    const bodyText = str(b.body, 5000);
    const sourceUrl = str(b.source_url, 1000);
    if (title.length < 5) return { error: "তথ্যের শিরোনাম আরেকটু বড় করে লিখো।" };
    if (bodyText.length < 10) return { error: "বিস্তারিত লিখো।" };
    if (!validUrl(sourceUrl)) return { error: "সোর্স লিংক আবশ্যক — সঠিক লিংক (https://…) দাও।" };
    return { row: { title, category, body: bodyText, source_url: sourceUrl } };
  };

  if (route === "content/info" && method === "GET") {
    let query = db.from("moderator_info").select("*")
      .order("created_at", { ascending: false }).limit(300);
    if (admin.role !== "main") query = query.eq("contributor_id", admin.id);
    const { data, error } = await query;
    if (error) return jsonError("তথ্য লোড করা গেল না।", 500);
    return NextResponse.json({ items: data ?? [] });
  }
  if (route === "content/info" && method === "POST") {
    const parsed = infoPayload(await body(req));
    if ("error" in parsed) return jsonError(parsed.error);
    const { data, error } = await db.from("moderator_info").insert({
      ...parsed.row, contributor_id: admin.id, contributor_name: contributorName, hidden: false,
    }).select("*").single();
    if (error || !data) return jsonError("তথ্য প্রকাশ করা গেল না। আবার চেষ্টা করো।", 500);
    await log("moderator_info_publish", { id: data.id, title: data.title, category: data.category });
    return NextResponse.json({ info: data });
  }
  if (seg[0] === "content" && seg[1] === "info" && seg[2] && isUuid(seg[2])) {
    const id = seg[2];
    const { data: existing } = await db.from("moderator_info").select("*").eq("id", id).maybeSingle();
    if (!existing) return jsonError("তথ্য পাওয়া গেল না।", 404);
    if (!ownsOrMain(existing as Record<string, unknown>))
      return jsonError("এই তথ্যটি অন্য মডারেটরের — শুধু নিজের তথ্য বদলানো/মোছা যাবে।", 403);
    if (seg.length === 3 && method === "PATCH") {
      const parsed = infoPayload(await body(req));
      if ("error" in parsed) return jsonError(parsed.error);
      const { data, error } = await db.from("moderator_info")
        .update({ ...parsed.row, updated_at: new Date().toISOString() })
        .eq("id", id).select("*").single();
      if (error || !data) return jsonError("তথ্য সেভ করা গেল না।", 500);
      await log("moderator_info_edit", { id, title: data.title });
      return NextResponse.json({ info: data });
    }
    if (seg[3] === "hide" && method === "POST") {
      const b = await body(req);
      const hidden = b.hidden !== false;
      const { error } = await db.from("moderator_info").update({ hidden }).eq("id", id);
      if (error) return jsonError("তথ্যের অবস্থা বদলানো গেল না।", 500);
      await log(hidden ? "moderator_info_hide" : "moderator_info_show", { id, title: existing.title });
      return NextResponse.json({ ok: true, hidden });
    }
    if (seg.length === 3 && method === "DELETE") {
      const { error } = await db.from("moderator_info").delete().eq("id", id);
      if (error) return jsonError("তথ্য মুছে ফেলা গেল না।", 500);
      await log("moderator_info_delete", { id, title: existing.title });
      return NextResponse.json({ ok: true });
    }
  }

  // ---- Moderators & invites (main only) ----
  if (route === "moderators" && method === "GET") {
    const { data, error } = await db.from("admin_accounts").select("*")
      .eq("role", "moderator").order("created_at", { ascending: true });
    if (error) return jsonError("মডারেটর লোড করা গেল না।", 500);
    const { data: invites } = await db.from("admin_invites").select("*")
      .eq("used", false).order("created_at", { ascending: false }).limit(50);
    return NextResponse.json({
      moderators: ((data ?? []) as AdminAccount[]).map(toPublicAdmin),
      pending_invites: (invites ?? []).map((i: Record<string, unknown>) => ({
        id: i.id, expires_at: i.expires_at, created_at: i.created_at,
        permissions: normalizePermissions(i.permissions),
      })),
    });
  }
  if (route === "moderators/invite" && method === "POST") {
    const b = await body(req);
    const permissions = normalizePermissions(b.permissions);
    const hoursRaw = Number(b.expires_hours ?? 48);
    const hours = Number.isFinite(hoursRaw) ? Math.min(24 * 14, Math.max(1, hoursRaw)) : 48;
    const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    const raw = Array.from(randomBytes(16), (n) => alphabet[n % alphabet.length]).join("");
    const code = raw.replace(/(.{4})(?=.)/g, "$1-");
    const expiresAt = new Date(Date.now() + hours * 3600_000).toISOString();
    const { error } = await insertFlex(db, "admin_invites", {
      code_hash: sha256Hex(raw), expires_at: expiresAt, used: false,
      created_by: admin.id, permissions,
    }, ["permissions"]);
    if (error) return jsonError("ইনভাইট কোড তৈরি করা গেল না।", 500);
    await log("invite_create", { permissions, expires_hours: hours });
    // The plain code is returned exactly once; only its hash is stored.
    return NextResponse.json({ code, expires_at: expiresAt, permissions });
  }
  if (seg[0] === "moderators" && seg[1] && isUuid(seg[1])) {
    const id = seg[1];
    const { data: target } = await db.from("admin_accounts").select("*").eq("id", id).maybeSingle();
    if (!target || (target as AdminAccount).role !== "moderator")
      return jsonError("মডারেটর পাওয়া গেল না।", 404);
    if (seg.length === 2 && method === "DELETE") {
      await log("moderator_delete", { username: (target as AdminAccount).username });
      await revokeAllSessions(db, id); // sessions die immediately
      const { error } = await db.from("admin_accounts").delete().eq("id", id);
      if (error) return jsonError("মডারেটর মুছে ফেলা গেল না।", 500);
      return NextResponse.json({ ok: true });
    }
    if (seg[2] === "permissions" && method === "PATCH") {
      const b = await body(req);
      const permissions = normalizePermissions(b.permissions);
      const { error } = await db.from("admin_accounts").update({ permissions }).eq("id", id);
      if (error) return jsonError("অনুমতি সেভ করা গেল না।", 500);
      await log("moderator_permissions", { username: (target as AdminAccount).username, permissions });
      return NextResponse.json({ ok: true, permissions });
    }
  }

  // ---- Activity log (main only) ----
  if (route === "activity" && method === "GET") {
    const { data, error } = await db.from("admin_activity").select("*")
      .order("created_at", { ascending: false }).limit(300);
    if (error) return jsonError("অ্যাক্টিভিটি লোড করা গেল না।", 500);
    const { data: accounts } = await db.from("admin_accounts").select("id,username,display_name,role");
    const names = new Map(
      ((accounts ?? []) as Record<string, unknown>[]).map((a) => [
        a.id as string,
        `${(a.display_name as string) || (a.username as string)} (${a.username as string})`,
      ]),
    );
    return NextResponse.json({
      items: ((data ?? []) as Record<string, unknown>[]).map((r) => ({
        ...r,
        admin_label: r.admin_id ? names.get(r.admin_id as string) ?? "মুছে ফেলা অ্যাকাউন্ট" : "—",
      })),
    });
  }

  return jsonError("পাওয়া গেল না।", 404);
}

export async function GET(req: NextRequest, ctx: Ctx) { return dispatch(req, ctx); }
export async function POST(req: NextRequest, ctx: Ctx) { return dispatch(req, ctx); }
export async function PATCH(req: NextRequest, ctx: Ctx) { return dispatch(req, ctx); }
export async function DELETE(req: NextRequest, ctx: Ctx) { return dispatch(req, ctx); }
