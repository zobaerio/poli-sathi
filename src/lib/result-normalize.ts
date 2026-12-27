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
//
// Referred accuracy (owner bug 2026-12-27: one referred subject showed
// as two bare "(T)" bullets): the same subject can arrive from BOTH the
// latest publication's failed list AND the record-level
// currentFailedSubjects, and entry key names vary. So: extract code/name
// from every known key variant (incl. nested subject objects and
// "25931(T)" / "25931 Mathematics-III (T)" strings), merge theory (T)
// and practical (P) parts of the same subject into ONE entry, collapse
// exact duplicates, drop entries with neither code nor name, and prefer
// the latest publication's list over the record-level list (which is
// only used for semesters the publication list does not cover).

type AnyObj = Record<string, unknown>;
const isObj = (v: unknown): v is AnyObj =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const pick = (o: AnyObj, keys: string[]): unknown => {
  for (const k of keys) if (o[k] !== undefined && o[k] !== null && o[k] !== "") return o[k];
  return null;
};
const asStr = (v: unknown): string | null =>
  v === null || v === undefined || v === "" || typeof v === "object"
    ? null
    : String(v).trim() || null;

export type ReferredSubject = {
  code: string | null;
  name: string | null;
  /** Joined failure parts, e.g. "T" or "T+P" (back-compat display). */
  type: string | null;
  /** Distinct failure parts: "T" theory, "P" practical. */
  types: string[];
};
export type SubjectGrade = {
  code: string | null;
  name: string | null;
  grade: string | null;
  gradePoint: string | null;
  marks: string | null;
  credit: string | null;
};
export type NormalizedSemester = {
  semester: string | null;
  status: string | null;
  gpa: string | null;
  cgpa: string | null;
  published_at: string | null;
  referred: ReferredSubject[];
  subjects: SubjectGrade[];
};
export type NormalizedResult = {
  institute: string | null;
  curriculum: string | null;
  regulation: string | null;
  cgpa: string | null;
  semesters: NormalizedSemester[];
};

// Verified common Diploma-in-Engineering subject names (BTEB Probidhan-2022
// course structures, checked 2026-12-27). Only unambiguous codes are
// listed; anything else shows its code alone, never a guessed name.
const SUBJECT_NAMES: Record<string, string> = {
  "21011": "Engineering Drawing",
  "25711": "Bangla-I",
  "25712": "English-I",
  "25721": "Bangla-II",
  "25722": "English-II",
  "25811": "Social Science",
  "25831": "Business Communication",
  "25911": "Mathematics-I",
  "25912": "Physics-I",
  "25913": "Chemistry",
  "25916": "Statistics",
  "25921": "Mathematics-II",
  "25922": "Physics-II",
  "25931": "Mathematics-III",
  "26711": "Basic Electricity",
  "26811": "Basic Electronics",
  "28511": "Computer Office Application",
  "26432": "Surveying-I",
  "26433": "Construction Process-I",
  "26447": "Basic Estimating & Costing",
  "26457": "Water Supply and Sanitary Engineering",
};
export const subjectNameFor = (code: string | null): string | null =>
  code ? (SUBJECT_NAMES[code] ?? null) : null;

const CODE_KEYS = [
  "code", "subjectCode", "subject_code", "subjectId", "subject_id",
  "subCode", "sub_code", "courseCode", "course_code",
];
const NAME_KEYS = [
  "name", "subjectName", "subject_name", "subjectTitle", "title",
  "courseName", "course_name", "nameBn", "nameEn",
];
const TYPE_KEYS = [
  "type", "failureType", "failType", "failedType", "part", "examType",
  "referredType", "status",
];

/** Pull a 4–6 digit subject code out of any string value. */
const codeFromText = (v: unknown): string | null => {
  const s = asStr(v);
  if (!s) return null;
  const m = s.match(/\b(\d{4,6})\b/);
  return m ? m[1] : null;
};

/** Failure parts from a raw type value: "T", "P", "T+P", "Theory", … */
function typesFrom(v: unknown): string[] {
  const s = asStr(v);
  if (!s) return [];
  const out: string[] = [];
  if (/\bT\b|theory|তত্ত্ব/i.test(s)) out.push("T");
  if (/\bP\b|practical|ব্যবহারিক/i.test(s)) out.push("P");
  return out;
}

type RawReferred = { code: string | null; name: string | null; types: string[] };

function parseReferredItem(item: unknown): RawReferred | null {
  if (isObj(item)) {
    // Nested subject object: { subject: { code, name }, type: "T" }
    const nested = [item.subject, item.course, item.subjectInfo].find(isObj);
    const code =
      codeFromText(pick(item, CODE_KEYS)) ??
      (nested ? codeFromText(pick(nested, CODE_KEYS)) : null) ??
      codeFromText(pick(item, ["subject", "label", "text", "display"]));
    let name =
      asStr(pick(item, NAME_KEYS)) ??
      (nested ? asStr(pick(nested, NAME_KEYS)) : null) ??
      asStr(pick(item, ["subject"]));
    // A name that is just the code / code+type carries no information.
    if (name && code && name.replace(/[\s()TP+]/gi, "") === code) name = null;
    if (name && /^\d{4,6}$/.test(name)) name = null;
    const types = typesFrom(pick(item, TYPE_KEYS));
    if (!code && !name) return null; // bare "(T)"-style entry: never show
    return { code, name: name ?? subjectNameFor(code), types };
  }
  const text = String(item ?? "").trim();
  if (!text) return null;
  // "25931(T)", "25931 (T)", "25931 Mathematics-III (T)", "Mathematics-III"
  const m = text.match(/^(\d{4,6})\s*(?:[-–—:]\s*)?(.*?)\s*(?:\(([^)]+)\))?$/);
  if (m) {
    const name = m[2]?.trim() || null;
    return {
      code: m[1],
      name: name && !/^[TP]$/i.test(name) ? name : subjectNameFor(m[1]),
      types: typesFrom(m[3] ?? null),
    };
  }
  if (/^\(?[TP]\)?$/i.test(text)) return null;
  return { code: null, name: text, types: [] };
}

/** Merge T/P parts of one subject, collapse duplicates, drop empties. */
export function mergeReferred(items: RawReferred[]): ReferredSubject[] {
  const byKey = new Map<string, ReferredSubject>();
  for (const item of items) {
    if (!item.code && !item.name) continue;
    const key = item.code ?? `name:${item.name!.toLowerCase()}`;
    const existing = byKey.get(key);
    if (existing) {
      for (const t of item.types) if (!existing.types.includes(t)) existing.types.push(t);
      if (!existing.name && item.name) existing.name = item.name;
    } else {
      byKey.set(key, {
        code: item.code,
        name: item.name ?? subjectNameFor(item.code),
        type: null,
        types: [...item.types],
      });
    }
  }
  const out = [...byKey.values()];
  for (const r of out) {
    r.types.sort(); // P before T alphabetically; display T first
    r.types.sort((a, b) => (a === "T" ? -1 : b === "T" ? 1 : 0));
    r.type = r.types.length ? r.types.join("+") : null;
  }
  return out;
}

function normalizeReferred(v: unknown): ReferredSubject[] {
  if (!Array.isArray(v)) {
    // Map form: { "25931": "T", "26432": "P" }
    if (isObj(v)) {
      return mergeReferred(
        Object.entries(v)
          .filter(([code]) => /^\d{4,6}$/.test(code))
          .map(([code, t]): RawReferred => ({
            code,
            name: subjectNameFor(code),
            types: typesFrom(t),
          })),
      );
    }
    return [];
  }
  return mergeReferred(
    v.map(parseReferredItem).filter((x): x is RawReferred => x !== null),
  );
}

const REFERRED_KEYS = [
  "referredSubjects", "referred_subjects", "referred",
  "failedSubjects", "failed_subjects", "failSubjects",
  "currentFailedSubjects", "failed", "refSubjects",
];
const referredOf = (o: AnyObj): ReferredSubject[] => {
  for (const k of REFERRED_KEYS) {
    if (o[k] !== undefined && o[k] !== null) return normalizeReferred(o[k]);
  }
  return [];
};

/** Subject-wise grades, only when the payload actually carries them. */
function normalizeSubjects(v: unknown): SubjectGrade[] {
  if (!Array.isArray(v)) return [];
  const out: SubjectGrade[] = [];
  for (const item of v) {
    if (!isObj(item)) continue;
    const nested = [item.subject, item.course].find(isObj);
    const code =
      codeFromText(pick(item, CODE_KEYS)) ??
      (nested ? codeFromText(pick(nested, CODE_KEYS)) : null);
    const name =
      asStr(pick(item, NAME_KEYS)) ??
      (nested ? asStr(pick(nested, NAME_KEYS)) : null) ??
      subjectNameFor(code);
    const grade = asStr(pick(item, ["grade", "letterGrade", "resultGrade", "gpGrade"]));
    const gradePoint = asStr(
      pick(item, ["gradePoint", "grade_point", "gp", "point", "gpa"]),
    );
    const marks = asStr(
      pick(item, ["marks", "mark", "obtainedMarks", "totalMarksObtained", "score"]),
    );
    const credit = asStr(pick(item, ["credit", "credits", "creditHour", "creditHours"]));
    if (!code && !name) continue;
    if (!grade && !gradePoint && !marks) continue;
    out.push({ code, name, grade, gradePoint, marks, credit });
  }
  return out;
}
const subjectsOf = (o: AnyObj): SubjectGrade[] => {
  for (const k of ["subjects", "subjectResults", "subjectGrades", "grades", "courses"]) {
    const list = normalizeSubjects(o[k]);
    if (list.length) return list;
  }
  return [];
};

function normalizeSemesterEntry(s: AnyObj): NormalizedSemester {
  const publications = (Array.isArray(s.results) ? s.results : []).filter(isObj);
  // Latest publication wins; ISO dates sort lexicographically.
  const sorted = [...publications].sort((a, b) =>
    String(a.date ?? "").localeCompare(String(b.date ?? "")),
  );
  const latest = sorted[sorted.length - 1];
  const withGpa = [...sorted].reverse().find((p) => pick(p, ["gpa", "GPA"]) !== null);
  const withCgpa = [...sorted].reverse().find((p) => pick(p, ["cgpa", "CGPA"]) !== null);
  // Latest publication's failed list is authoritative; fall back to the
  // semester entry's own list only when the publication carries none.
  let referred = latest ? referredOf(latest) : [];
  if (!referred.length) referred = referredOf(s);
  let subjects = latest ? subjectsOf(latest) : [];
  if (!subjects.length) subjects = subjectsOf(s);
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
    subjects,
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

  // Record-level currently-failed subjects fill ONLY semesters whose
  // latest publication carried no failed list — merging both lists is
  // what double-counted one referred subject as two.
  const rawFailed = Array.isArray(record.currentFailedSubjects)
    ? record.currentFailedSubjects
    : [];
  if (rawFailed.length) {
    const tagged = new Map<string, RawReferred[]>();
    const untagged: RawReferred[] = [];
    for (const item of rawFailed) {
      const parsed = parseReferredItem(item);
      if (!parsed) continue;
      const sem = isObj(item)
        ? asStr(pick(item, ["semester", "semesterNo", "semester_no"]))
        : null;
      if (sem) tagged.set(sem, [...(tagged.get(sem) ?? []), parsed]);
      else untagged.push(parsed);
    }
    for (const [sem, entries] of tagged) {
      const target = semesters.find((s) => s.semester === sem);
      if (target && !target.referred.length) target.referred = mergeReferred(entries);
    }
    if (untagged.length) {
      const target =
        [...semesters].reverse().find((s) => !s.gpa && !s.referred.length) ??
        [...semesters].reverse().find((s) => !s.gpa);
      if (target && !target.referred.length) target.referred = mergeReferred(untagged);
    }
  }

  const institute = isObj(record.institute) ? record.institute : null;
  const latestResults = (Array.isArray(record.latestResults) ? record.latestResults : [])
    .filter(isObj);
  const latestCgpa = [...latestResults]
    .reverse()
    .find((p) => pick(p, ["cgpa", "CGPA"]) !== null);
  const cgpa =
    asStr(pick(record, ["cgpa", "CGPA"])) ??
    (latestCgpa ? asStr(pick(latestCgpa, ["cgpa", "CGPA"])) : null) ??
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
