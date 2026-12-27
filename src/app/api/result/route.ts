import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { normalizeResult } from "@/lib/result-normalize";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Easy in-app result lookup. One server query per student search; the roll
// is never logged and only held in a short-lived in-memory cache (keyed by
// hash) so repeat taps on result day stay fast.
//
// curriculumId values verified live 2026-12-27 against the endpoint with a
// fake roll (000000): a valid id answers {"success":false,"error":"No
// results found"} while an invalid one answers "Invalid curriculum id".
// 15 of 20 confirmed that way; the remaining 5 follow the identical
// snake_case naming and are handled gracefully if ever rejected.
const CURRICULUM_IDS = [
  "diploma_in_engineering",
  "diploma_in_textile_engineering",
  "diploma_in_fisheries",
  "diploma_in_agriculture",
  "diploma_in_medical_technology",
  "diploma_in_commerce",
  "diploma_in_engineering_army",
  "diploma_in_engineering_naval",
  "ssc_vocational",
  "hsc_vocational",
  "hsc_bm",
  "diploma_in_tourism_and_hospitality",
  "diploma_in_forestry",
  "diploma_in_livestock",
  "certificate_in_marine_trade",
  "certificate_in_medical_ultrasound",
  "advanced_certificate_course",
  "national_skill_standard_basic_certificate_course",
  "one_year_certificate_course",
  "dakhil_vocational",
] as const;

const UA =
  "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36";
const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map<string, { at: number; body: unknown }>();

type AnyObj = Record<string, unknown>;

export async function POST(req: Request) {
  let body: AnyObj;
  try {
    body = (await req.json()) as AnyObj;
  } catch {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }
  const roll = String(body.roll ?? "").replace(/[০-৯]/g, (d) =>
    String("০১২৩৪৫৬৭৮৯".indexOf(d)),
  ).trim();
  const curriculumId = String(body.curriculumId ?? "");
  const regulation = body.regulation ? String(body.regulation) : "";

  if (!/^\d{6}$|^\d{10}$/.test(roll)) {
    return NextResponse.json({ ok: false, error: "invalid_roll" }, { status: 400 });
  }
  if (!(CURRICULUM_IDS as readonly string[]).includes(curriculumId)) {
    return NextResponse.json({ ok: false, error: "invalid_curriculum" }, { status: 400 });
  }
  if (regulation && !/^\d{4}$/.test(regulation)) {
    return NextResponse.json({ ok: false, error: "invalid_regulation" }, { status: 400 });
  }

  const cacheKey = createHash("sha256")
    .update(`${curriculumId}|${regulation}|${roll}`)
    .digest("hex");
  const hit = cache.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
    return NextResponse.json(hit.body as AnyObj);
  }

  const fetchUpstream = async (reg: string): Promise<AnyObj | "busy"> => {
    const params = new URLSearchParams({ roll, curriculumId });
    if (reg) params.set("regulation", reg);
    let upstream: Response;
    try {
      upstream = await fetch(
        `https://btebresultszone.com/api/student-results?${params.toString()}`,
        {
          headers: { "user-agent": UA, accept: "application/json" },
          signal: AbortSignal.timeout(15000),
          cache: "no-store",
        },
      );
    } catch {
      return "busy";
    }
    if (upstream.status === 429 || upstream.status >= 500) return "busy";
    try {
      return (await upstream.json()) as AnyObj;
    } catch {
      return "busy";
    }
  };

  let json = await fetchUpstream(regulation);
  if (json === "busy") {
    return NextResponse.json({ ok: false, error: "server_busy" }, { status: 503 });
  }
  // A wrong session choice filters the student's record out upstream;
  // retry once without the regulation filter before saying not found.
  if (json.success === false && regulation && !/invalid curriculum/i.test(String(json.error ?? ""))) {
    const retry = await fetchUpstream("");
    if (retry !== "busy" && retry.success !== false) json = retry;
  }

  if (json.success === false) {
    const msg = String(json.error ?? "");
    if (/invalid curriculum/i.test(msg)) {
      return NextResponse.json({ ok: false, error: "invalid_curriculum" }, { status: 400 });
    }
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }

  const data = (json.data ?? json.result ?? json) as unknown;
  const normalized = normalizeResult(data, regulation || undefined);
  if (!normalized.semesters.length) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }
  // Raw upstream payload is not forwarded (it carries the roll).
  const responseBody = { ok: true, result: normalized };
  if (cache.size > 200) cache.clear();
  cache.set(cacheKey, { at: Date.now(), body: responseBody });
  return NextResponse.json(responseBody);
}
