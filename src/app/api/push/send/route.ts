import { NextResponse } from "next/server";
import webpush from "web-push";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase/server";

/**
 * POST /api/push/send — admin/cron only. Never callable by normal users.
 *
 * Auth (either):
 *  1. Authorization: Bearer <CRON_SECRET>          (Vercel Cron / server jobs)
 *  2. Signed-in admin session: Supabase session cookie whose email is listed
 *     in ADMIN_EMAILS (comma-separated env). TODO-OWNER: set ADMIN_EMAILS at
 *     go-live; until then only the CRON_SECRET path works.
 *
 * Body: { title: string, body: string, url?: string, tag?: string,
 *         user_ids?: string[] }   // omit user_ids = all subscribers
 *
 * Dead endpoints (404/410 from the push service) are pruned from
 * push_subscriptions. Subscription keys are never logged or returned.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PushBody = {
  title?: string; body?: string; url?: string; tag?: string; user_ids?: string[];
};
type SubRow = { id?: string; user_id: string; endpoint: string; p256dh: string; auth: string };

async function isAuthorised(req: Request): Promise<boolean> {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization") ?? "";
  if (secret && auth === `Bearer ${secret}`) return true;

  const adminEmails = (process.env.ADMIN_EMAILS ?? "")
    .split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (adminEmails.length === 0) return false;
  const sb = await supabaseServer();
  if (!sb) return false;
  const { data: { user } } = await sb.auth.getUser();
  return Boolean(user?.email && adminEmails.includes(user.email.toLowerCase()));
}

export async function POST(req: Request) {
  if (!(await isAuthorised(req))) {
    return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  }

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:admin@example.com";
  if (!publicKey || !privateKey) {
    return NextResponse.json({ error: "vapid_not_configured" }, { status: 503 });
  }
  const admin = supabaseAdmin();
  if (!admin) {
    return NextResponse.json({ error: "supabase_not_configured" }, { status: 503 });
  }

  let payload: PushBody;
  try { payload = (await req.json()) as PushBody; }
  catch { return NextResponse.json({ error: "invalid_json" }, { status: 400 }); }

  const title = (payload.title ?? "").trim();
  const body = (payload.body ?? "").trim();
  if (!title || !body) {
    return NextResponse.json({ error: "title_and_body_required" }, { status: 400 });
  }
  const url = typeof payload.url === "string" && payload.url.startsWith("/") ? payload.url : "/notifications";
  const tag = typeof payload.tag === "string" ? payload.tag.slice(0, 64) : undefined;

  let query = admin.from("push_subscriptions").select("user_id, endpoint, p256dh, auth");
  if (Array.isArray(payload.user_ids) && payload.user_ids.length > 0) {
    query = query.in("user_id", payload.user_ids.slice(0, 1000));
  }
  const { data, error } = await query.limit(5000);
  if (error) return NextResponse.json({ error: "subscription_read_failed" }, { status: 500 });

  const subs = (data ?? []) as SubRow[];
  webpush.setVapidDetails(subject, publicKey, privateKey);
  const message = JSON.stringify({ title, body, url, tag });

  let sent = 0;
  let failed = 0;
  const deadEndpoints: string[] = [];
  // Small batches: push services dislike huge bursts from one sender.
  for (let i = 0; i < subs.length; i += 50) {
    const batch = subs.slice(i, i + 50);
    const results = await Promise.allSettled(
      batch.map((s) => webpush.sendNotification(
        { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, message, { TTL: 60 * 60 * 24 },
      )),
    );
    results.forEach((r, idx) => {
      if (r.status === "fulfilled") { sent++; return; }
      failed++;
      const status = (r.reason as { statusCode?: number })?.statusCode;
      if (status === 404 || status === 410) deadEndpoints.push(batch[idx].endpoint);
      // Deliberately no logging of endpoint/keys.
    });
  }

  let pruned = 0;
  if (deadEndpoints.length > 0) {
    const { error: delError } = await admin
      .from("push_subscriptions").delete().in("endpoint", deadEndpoints);
    if (!delError) pruned = deadEndpoints.length;
  }

  return NextResponse.json({ ok: true, total: subs.length, sent, failed, pruned });
}
