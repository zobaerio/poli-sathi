import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Official BTEB result lookup proxy (result.bteb.gov.bd public API).
// Researched live 2026-12-27:
//   GET  /api/public/curriculums -> [{id, curriculumCode, curriculumName,
//                                    totalSemesters, isActive, ...}]
//   GET  /api/public/captcha     -> {image: data-uri PNG, question, token,
//                                    expiresIn}
//   POST /api/public/result      -> {code, message, data}; the board
//        answers a bare 403 unless Origin is https://result.bteb.gov.bd,
//        so this server route sets it (same as the official portal).
// The student reads the security code themselves and types it — no
// captcha solving/bypass anywhere. Roll/registration are never logged
// or stored; they are forwarded once and forgotten.

const BASE = "https://result.bteb.gov.bd/api/public";
const UA =
  "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36";
const HEADERS = {
  "user-agent": UA,
  origin: "https://result.bteb.gov.bd",
  referer: "https://result.bteb.gov.bd/result-search",
  accept: "application/json",
};

type AnyObj = Record<string, unknown>;

let curriculumCache: { at: number; list: unknown[] } | null = null;

async function fetchCurriculums(): Promise<unknown[]> {
  if (curriculumCache && Date.now() - curriculumCache.at < 30 * 60 * 1000) {
    return curriculumCache.list;
  }
  const res = await fetch(`${BASE}/curriculums`, {
    headers: HEADERS,
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`curriculums HTTP ${res.status}`);
  const json = (await res.json()) as unknown;
  const list = Array.isArray(json)
    ? json
    : Array.isArray((json as AnyObj)?.data)
      ? ((json as AnyObj).data as unknown[])
      : [];
  const mapped = list
    .filter((c): c is AnyObj => typeof c === "object" && c !== null)
    .filter((c) => c.isActive !== false)
    .map((c) => ({
      id: c.id ?? null,
      code: String(c.curriculumCode ?? c.code ?? ""),
      name: String(c.curriculumName ?? c.name ?? ""),
      totalSemesters: Number(c.totalSemesters ?? 8) || 8,
    }))
    .filter((c) => c.code && c.name);
  curriculumCache = { at: Date.now(), list: mapped };
  return mapped;
}

/** GET: curriculum list + a fresh security-code image/token for the student. */
export async function GET() {
  try {
    const [curriculums, captchaRes] = await Promise.all([
      fetchCurriculums().catch(() => [] as unknown[]),
      fetch(`${BASE}/captcha`, {
        headers: HEADERS,
        signal: AbortSignal.timeout(15000),
        cache: "no-store",
      }),
    ]);
    if (!captchaRes.ok) {
      return NextResponse.json(
        { ok: false, error: "server_busy", curriculums },
        { status: 503 },
      );
    }
    const captcha = (await captchaRes.json()) as AnyObj;
    return NextResponse.json({
      ok: true,
      curriculums,
      captchaImage: (captcha.image as string) ?? null,
      captchaQuestion: (captcha.question as string) ?? null,
      token: (captcha.token as string) ?? null,
      expiresIn: (captcha.expiresIn as number) ?? null,
    });
  } catch {
    return NextResponse.json({ ok: false, error: "server_busy" }, { status: 503 });
  }
}

const toEn = (s: string) =>
  s.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).trim();

/** POST: mirror the official payload; classify errors for the UI. */
export async function POST(req: Request) {
  let body: AnyObj;
  try {
    body = (await req.json()) as AnyObj;
  } catch {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }
  const roll = toEn(String(body.roll ?? ""));
  const registration = toEn(String(body.registration ?? ""));
  const curriculumCode = String(body.curriculumCode ?? "");
  const curriculumId = body.curriculumId ?? null;
  const semester = Number(body.semester ?? 0);
  const examYear = Number(body.examYear ?? 0);
  const examination = String(body.examination ?? "");
  const token = String(body.token ?? "");
  const captchaAnswer = String(body.captchaAnswer ?? "").trim();

  if (!/^\d{6}$/.test(roll) || !/^\d{6,10}$/.test(registration)) {
    return NextResponse.json({ ok: false, error: "invalid_roll" }, { status: 400 });
  }
  if (!curriculumCode || !semester || semester < 1 || semester > 12 ||
      !examYear || examYear < 2005 || examYear > 2100) {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }
  if (!token || !captchaAnswer) {
    return NextResponse.json({ ok: false, error: "captcha_wrong" }, { status: 400 });
  }

  // Field-name aliases: the board's payload names are mirrored as closely
  // as researched; extra aliases are ignored by JSON APIs.
  const payload: AnyObj = {
    examination,
    curriculumId,
    curriculumCode,
    semester,
    examYear,
    rollNo: roll,
    roll,
    registrationNo: registration,
    registration,
    captchaToken: token,
    token,
    captchaAnswer,
    captcha: captchaAnswer,
  };

  let res: Response;
  try {
    res = await fetch(`${BASE}/result`, {
      method: "POST",
      headers: { ...HEADERS, "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(30000),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json({ ok: false, error: "server_busy" }, { status: 503 });
  }
  if (res.status === 429 || res.status >= 500) {
    return NextResponse.json({ ok: false, error: "server_busy" }, { status: 503 });
  }
  let json: AnyObj;
  try {
    json = (await res.json()) as AnyObj;
  } catch {
    return NextResponse.json({ ok: false, error: "server_busy" }, { status: 503 });
  }

  const message = String(json.message ?? json.error ?? "");
  const data = json.data ?? null;
  const code = json.code;
  const success =
    data !== null &&
    (code === undefined || code === 0 || code === 200 || code === "200" ||
      json.success === true);
  if (success) {
    return NextResponse.json({ ok: true, data });
  }
  if (/captcha|security|code.*(wrong|invalid|expired|mismatch)/i.test(message)) {
    return NextResponse.json(
      { ok: false, error: "captcha_wrong", message },
      { status: 400 },
    );
  }
  if (/not found|no result|no record|পাওয়া যায়নি/i.test(message) || data === null) {
    return NextResponse.json(
      { ok: false, error: "not_found", message },
      { status: 404 },
    );
  }
  return NextResponse.json(
    { ok: false, error: "server_busy", message },
    { status: 503 },
  );
}
