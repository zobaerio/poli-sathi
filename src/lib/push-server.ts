import webpush from "web-push";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Server-side web push to one student (all their subscriptions).
 *  Best-effort: never throws; dead endpoints are pruned. Keys never logged. */
export async function sendPushToUser(
  db: SupabaseClient, userId: string, title: string, body: string, url = "/fee",
): Promise<{ sent: number; failed: number }> {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) return { sent: 0, failed: 0 };
  try {
    const { data } = await db
      .from("push_subscriptions")
      .select("endpoint,p256dh,auth")
      .eq("user_id", userId)
      .limit(20);
    const subs = (data ?? []) as { endpoint: string; p256dh: string; auth: string }[];
    if (subs.length === 0) return { sent: 0, failed: 0 };
    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT || "mailto:admin@example.com", publicKey, privateKey,
    );
    const message = JSON.stringify({ title, body, url, tag: "fee-order" });
    let sent = 0, failed = 0;
    const dead: string[] = [];
    await Promise.allSettled(subs.map(async (s) => {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          message, { TTL: 60 * 60 * 24 },
        );
        sent++;
      } catch (e) {
        failed++;
        const code = (e as { statusCode?: number })?.statusCode;
        if (code === 404 || code === 410) dead.push(s.endpoint);
      }
    }));
    if (dead.length) await db.from("push_subscriptions").delete().in("endpoint", dead);
    return { sent, failed };
  } catch {
    return { sent: 0, failed: 0 };
  }
}
