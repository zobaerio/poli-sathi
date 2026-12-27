import { NextResponse } from "next/server";
import { syncOfficialNotices } from "@/lib/notices/sync";
import { supabaseAdmin } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

// On-open stale check from the notices page. Rate-limited: at most one
// official sync per 30 minutes, judged by the collection log (DB) plus an
// in-memory guard for concurrent opens. Safe no-op when unconfigured.
const STALE_MS = 30 * 60 * 1000;
let lastRunAt = 0;
let running = false;

export async function POST() {
  const admin = supabaseAdmin();
  if (!admin) {
    return NextResponse.json({ ok: true, configured: false, skipped: true });
  }
  const now = Date.now();
  if (running || now - lastRunAt < STALE_MS) {
    return NextResponse.json({ ok: true, configured: true, skipped: true, reason: "fresh" });
  }
  const { data } = await admin
    .from("institute_collection_log")
    .select("checked_at")
    .in("source", ["bteb", "dte", "admission"])
    .order("checked_at", { ascending: false })
    .limit(1);
  const last = data?.[0]?.checked_at ? new Date(data[0].checked_at as string).getTime() : 0;
  if (now - last < STALE_MS) {
    lastRunAt = last;
    return NextResponse.json({ ok: true, configured: true, skipped: true, reason: "fresh" });
  }
  running = true;
  lastRunAt = now;
  try {
    const result = await syncOfficialNotices();
    return NextResponse.json({ ok: true, skipped: false, ...result });
  } finally {
    running = false;
  }
}
