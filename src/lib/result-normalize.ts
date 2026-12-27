// Normalizes the upstream individual-result payload into the shape the
// result page renders. Verified live 2026-12-27 against the upstream
// site's own placeholder example (values never stored):
//
//   { success: true, data: [ {
//       roll, curriculumId, regulation (number), deptCode,
//       institute: { code, name, nameBn, district, districtBn },
//       currentFailedSubjects: [...],
//       semesterResults: [ { semester (number), status,
//         results: [ { date, semester, gpa? | cgpa?, republished,
//                      failedSubjects?/referredSubjects? } ] } ],
//       latestResults: [ { date, semester, cgpa } ]
//   } ] }
//
// `data` is an ARRAY of records (a roll can exist under more than one
// regulation). Each semester can have several publications; the latest
// one is the current result. Older defensive shapes are still handled.

type AnyObj = Record<string, unknown>;
const isObj = (v: unknown): v is AnyObj =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const pick = (o: AnyObj, keys: string[]): unknown => {
  for (const k of keys) if (o[k] !== undefined && o[k] !== null && o[k] !== "") return o[k];
  return null;
};
const asStr = (v: unknown): string | null =>
  v === null || v === undefined || v === "" ? null : String(v);

export type ReferredSubject = {
  code: string | null;
  name: string | null;
  type: string | null;
};
export type NormalizedSemester = {
  semester: string | null;
  status: string | null;
  gpa: string | null;
  cgpa: string | null;
  published_at: string | null;
  referred: ReferredSubject[];
};
export type NormalizedResult = {
  institute: string | null;
  curriculum: string | null;
  regulation: string | null;
  cgpa: string | null;
  semesters: NormalizedSemester[];
};

function normalizeReferred(v: unknown): ReferredSubject[] {
  if (!Array.isArray(v)) return [];
  return v.map((item) => {
    if (isObj(item)) {
      return {
        code: asStr(pick(item, ["code", "subjectCode", "subject_code"])),
        name: asStr(pick(item, ["name", "subjectName", "subject_name", "subject", "title"])),
        type: asStr(pick(item, ["type", "failureType", "failType", "failedType", "status"])),
      };
    }
    // e.g. "25722 (T)"
    const text = String(item).trim();
    const m = text.match(/^(\d{4,6})\s*(?:\(([^)]+)\))?$/);
    if (m) return { code: m[1], name: null, type: m[2] ?? null };
    return { code: null, name: text, type: null };
  });
}

const referredOf = (o: AnyObj): ReferredSubject[] =>
  normalizeReferred(
    pick(o, [
      "referredSubjects",
      "referred_subjects",
      "referred",
      "failedSubjects",
      "failed_subjects",
      "failSubjects",
      "currentFailedSubjects",
    ]),
  );

function normalizeSemesterEntry(s: AnyObj): NormalizedSemester {
  const publications = (Array.isArray(s.results) ? s.results : []).filter(isObj);
  // Latest publication wins; ISO dates sort lexicographically.
  const sorted = [...publications].sort((a, b) =>
    String(a.date ?? "").localeCompare(String(b.date ?? "")),
  );
  const latest = sorted[sorted.length - 1];
  const withGpa = [...sorted].reverse().find((p) => pick(p, ["gpa", "GPA"]) !== null);
  const withCgpa = [...sorted].reverse().find((p) => pick(p, ["cgpa", "CGPA"]) !== null);
  const referred = latest ? referredOf(latest) : referredOf(s);
  return {
    semester: asStr(pick(s, ["semester", "semesterName", "semester_name", "term"])),
    status: asStr(pick(s, ["status", "resultStatus"])),
    gpa: asStr(
      withGpa ? pick(withGpa, ["gpa", "GPA"]) : pick(s, ["gpa", "GPA", "gradePoint", "gp"]),
    ),
    cgpa: asStr(withCgpa ? pick(withCgpa, ["cgpa", "CGPA"]) : pick(s, ["cgpa", "CGPA"])),
    published_at: asStr(
      latest
        ? pick(latest, ["date", "publishedAt", "published_at", "publishDate", "publicationDate"])
        : pick(s, ["publishedAt", "published_at", "publishDate", "publicationDate", "date"]),
    ),
    referred,
  };
}

function normalizeRecord(record: AnyObj): NormalizedResult {
  const semestersRaw =
    (Array.isArray(record.semesterResults) && record.semesterResults) ||
    (Array.isArray(record.semesters) && record.semesters) ||
    (Array.isArray(record.results) && record.results) ||
    [];
  const semesters = (semestersRaw as unknown[])
    .filter(isObj)
    .map(normalizeSemesterEntry)
    .sort((a, b) => (Number(a.semester) || 99) - (Number(b.semester) || 99));

  // Record-level currently-failed subjects: attach to their semester when
  // tagged, otherwise to the latest semester without a GPA.
  const currentFailed = normalizeReferred(record.currentFailedSubjects);
  if (currentFailed.length) {
    const rawFailed = Array.isArray(record.currentFailedSubjects)
      ? record.currentFailedSubjects
      : [];
    rawFailed.forEach((item, i) => {
      const sem = isObj(item) ? asStr(pick(item, ["semester", "semesterNo"])) : null;
      const target =
        (sem && semesters.find((s) => s.semester === sem)) ||
        [...semesters].reverse().find((s) => !s.gpa) ||
        semesters[semesters.length - 1];
      if (target && !target.referred.some((r) => r.code && r.code === currentFailed[i].code)) {
        target.referred.push(currentFailed[i]);
      }
    });
  }

  const institute = isObj(record.institute) ? record.institute : null;
  const latestResults = (Array.isArray(record.latestResults) ? record.latestResults : [])
    .filter(isObj);
  const cgpa =
    asStr(pick(record, ["cgpa", "CGPA"])) ??
    asStr(
      [...latestResults].reverse().find((p) => pick(p, ["cgpa", "CGPA"]) !== null)
        ? pick(
            [...latestResults].reverse().find((p) => pick(p, ["cgpa", "CGPA"]) !== null)!,
            ["cgpa", "CGPA"],
          )
        : null,
    ) ??
    [...semesters].reverse().find((s) => s.cgpa)?.cgpa ??
    null;

  return {
    institute:
      (institute && asStr(pick(institute, ["nameBn", "name", "instituteName"]))) ??
      asStr(pick(record, ["institute", "instituteName", "institute_name", "institution"])),
    curriculum: asStr(pick(record, ["curriculum", "curriculumName", "exam", "examination"])),
    regulation: asStr(pick(record, ["regulation", "regulationYear"])),
    cgpa,
    semesters,
  };
}

/**
 * @param data upstream `data` payload (array of records, or legacy object)
 * @param regulation preferred regulation (from the student's session);
 *        the matching record wins, otherwise the record with the most
 *        semester results.
 */
export function normalizeResult(data: unknown, regulation?: string): NormalizedResult {
  const records: AnyObj[] = Array.isArray(data)
    ? data.filter(isObj)
    : isObj(data)
      ? [isObj(data.student) ? { ...data, ...(data.student as AnyObj) } : data]
      : [];
  if (!records.length) {
    return { institute: null, curriculum: null, regulation: null, cgpa: null, semesters: [] };
  }
  const normalized = records.map(normalizeRecord);
  if (regulation) {
    const match = normalized.find((r) => r.regulation === regulation);
    if (match) return match;
  }
  return normalized.sort((a, b) => b.semesters.length - a.semesters.length)[0];
}
