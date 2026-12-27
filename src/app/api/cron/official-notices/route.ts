import { NextResponse } from "next/server";
import { syncOfficialNotices } from "@/lib/notices/sync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    // Dev convenience only; production must set CRON_SECRET.
    console.warn("[cron] CRON_SECRET is not set — allowing request (dev mode)");
    return true;
  }
  return req.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const result = await syncOfficialNotices();
  return NextResponse.json({ ok: true, ...result });
}
