import { NextResponse } from "next/server";
import { createHash } from "crypto";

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
const isObj = (v: unknown): v is AnyObj =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const pick = (o: AnyObj, keys: string[]): unknown => {
  for (const k of keys) if (o[k] !== undefined && o[k] !== null && o[k] !== "") return o[k];
  return null;
};

type NormalizedSemester = {
  semester: string | null;
  gpa: string | null;
  cgpa: string | null;
  published_at: string | null;
  referred: { code: string | null; name: string | null; type: string | null }[];
};

function normalizeReferred(v: unknown): NormalizedSemester["referred"] {
  if (!Array.isArray(v)) return [];
  return v.map((item) => {
    if (isObj(item)) {
      return {
        code: (pick(item, ["code", "subjectCode", "subject_code"]) as string) ?? null,
        name: (pick(item, ["name", "subjectName", "subject_name", "subject"]) as string) ?? null,
        type: (pick(item, ["type", "failureType", "failType", "status"]) as string) ?? null,
      };
    }
    return { code: null, name: String(item), type: null };
  });
}

/** Defensive normalization: upstream field names vary by curriculum. */
function normalizeResult(data: unknown) {
  const root: AnyObj = isObj(data) ? data : {};
  const student: AnyObj = isObj(root.student) ? root.student : root;
  const semestersRaw =
    (Array.isArray(root.semesters) && root.semesters) ||
    (Array.isArray(root.results) && root.results) ||
    (Array.isArray(root.semesterResults) && root.semesterResults) ||
    (Array.isArray(data) ? data : []);

  const semesters: NormalizedSemester[] = (semestersRaw as unknown[])
    .filter(isObj)
    .map((s) => ({
      semester:
        (pick(s, ["semester", "semesterName", "semester_name", "term"]) as string) ?? null,
      gpa: (() => {
        const v = pick(s, ["gpa", "GPA", "gradePoint", "gp"]);
        return v === null ? null : String(v);
      })(),
      cgpa: (() => {
        const v = pick(s, ["cgpa", "CGPA"]);
        return v === null ? null : String(v);
      })(),
      published_at:
        (pick(s, ["publishedAt", "published_at", "publishDate", "publicationDate", "date"]) as string) ??
        null,
      referred: normalizeReferred(
        pick(s, ["referredSubjects", "referred_subjects", "referred", "failedSubjects", "failSubjects"]),
      ),
    }));

  const cgpaRaw = pick(student, ["cgpa", "CGPA"]) ??
    [...semesters].reverse().find((s) => s.cgpa)?.cgpa ?? null;
  return {
    institute:
      (pick(student, ["institute", "instituteName", "institute_name", "institution"]) as string) ??
      (pick(root, ["institute", "instituteName"]) as string) ?? null,
    curriculum:
      (pick(student, ["curriculum", "curriculumName", "exam", "examination"]) as string) ??
      (pick(root, ["curriculum", "curriculumName"]) as string) ?? null,
    regulation:
      (pick(student, ["regulation", "regulationYear"]) as string) ??
      (pick(root, ["regulation"]) as string) ?? null,
    cgpa: cgpaRaw === null ? null : String(cgpaRaw),
    semesters,
  };
}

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

  const params = new URLSearchParams({ roll, curriculumId });
  if (regulation) params.set("regulation", regulation);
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
    return NextResponse.json({ ok: false, error: "server_busy" }, { status: 503 });
  }
  if (upstream.status === 429 || upstream.status >= 500) {
    return NextResponse.json({ ok: false, error: "server_busy" }, { status: 503 });
  }
  let json: AnyObj;
  try {
    json = (await upstream.json()) as AnyObj;
  } catch {
    return NextResponse.json({ ok: false, error: "server_busy" }, { status: 503 });
  }

  if (json.success === false) {
    const msg = String(json.error ?? "");
    if (/invalid curriculum/i.test(msg)) {
      return NextResponse.json({ ok: false, error: "invalid_curriculum" }, { status: 400 });
    }
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }

  const data = (json.data ?? json.result ?? json) as unknown;
  const normalized = normalizeResult(data);
  const responseBody = { ok: true, result: normalized, data };
  if (cache.size > 200) cache.clear();
  cache.set(cacheKey, { at: Date.now(), body: responseBody });
  return NextResponse.json(responseBody);
}
