import { NextResponse } from "next/server";
import { collectInstituteNotices, getCollectionStatus } from "@/lib/notices/collector";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.warn("[cron] CRON_SECRET is not set — allowing request (dev mode)");
    return true;
  }
  return req.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const batch = Number(new URL(req.url).searchParams.get("batch") ?? 9);
  const result = await collectInstituteNotices(
    Number.isFinite(batch) && batch > 0 ? batch : 9,
  );
  const status = await getCollectionStatus();
  return NextResponse.json({ ok: true, ...result, status });
}
