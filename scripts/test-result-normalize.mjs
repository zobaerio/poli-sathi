// Fixture tests for src/lib/result-normalize.ts (synthetic values only).
// Run: npx tsc src/lib/result-normalize.ts --module nodenext --target es2022 --outDir /tmp/ps-test
//      node scripts/test-result-normalize.mjs
import { normalizeResult } from "/tmp/ps-test/result-normalize.js";
import assert from "node:assert";

// Real upstream shape (verified 2026-12-27): data is an array of records,
// semesterResults[].results[] holds publications with gpa/cgpa + date.
const payload = [
  {
    roll: 111111,
    curriculumId: "diploma_in_engineering",
    regulation: 2022,
    deptCode: null,
    institute: { code: 1, name: "Example Institute", nameBn: "উদাহরণ ইনস্টিটিউট" },
    currentFailedSubjects: [{ code: "25931", name: "Mathematics-III", type: "T", semester: 5 }],
    semesterResults: [
      { semester: 2, status: "passed", results: [{ date: "2025-01-01", semester: 2, gpa: 3.5 }] },
      {
        semester: 1,
        status: "passed",
        results: [
          { date: "2024-06-01", semester: 1, gpa: 3.1 },
          { date: "2024-09-01", semester: 1, gpa: 3.25, republished: true },
        ],
      },
      { semester: 5, status: "failed", results: [{ date: "2026-11-10", semester: 5 }] },
      { semester: 8, status: "passed", results: [{ date: "2027-01-01", semester: 8, cgpa: 3.4 }] },
    ],
    latestResults: [{ date: "2027-01-01", semester: 8, cgpa: 3.4 }],
  },
  { roll: 111111, regulation: 2016, semesterResults: [], currentFailedSubjects: [] },
];

const r = normalizeResult(payload, "2022");
assert.equal(r.institute, "উদাহরণ ইনস্টিটিউট");
assert.equal(r.regulation, "2022");
assert.equal(r.cgpa, "3.4");
assert.deepEqual(r.semesters.map((s) => s.semester), ["1", "2", "5", "8"]);
assert.equal(r.semesters[0].gpa, "3.25"); // latest publication wins
assert.equal(r.semesters[0].published_at, "2024-09-01");
assert.equal(r.semesters[2].gpa, null);
assert.equal(r.semesters[2].status, "failed");
assert.equal(r.semesters[2].referred.length, 1);
assert.equal(r.semesters[2].referred[0].code, "25931");
assert.equal(r.semesters[3].cgpa, "3.4");

// Wrong session/regulation: falls back to the record with most semesters.
assert.equal(normalizeResult(payload, "2010").semesters.length, 4);
// Empty / garbage payloads stay honest.
assert.deepEqual(normalizeResult([]).semesters, []);
assert.deepEqual(normalizeResult(null).semesters, []);
assert.deepEqual(normalizeResult({}).semesters, []);

// Owner bug 2026-12-27: ONE referred subject must not show as two "(T)".
// Same subject in latest publication list AND currentFailedSubjects,
// with unknown key variants / bare entries mixed in.
const dup = normalizeResult([{
  regulation: 2022,
  currentFailedSubjects: [
    { subjectId: "25931", failureType: "T", semester: 5 },
    { type: "T" },
    "25931(T)",
  ],
  semesterResults: [
    { semester: 5, status: "failed", results: [
      { date: "2026-11-10", semester: 5, failedSubjects: [
        { subject: { code: "25931", name: "Mathematics-III" }, type: "T" },
        { type: "T" },
      ] },
    ] },
  ],
}], "2022");
assert.equal(dup.semesters[0].referred.length, 1);
assert.equal(dup.semesters[0].referred[0].code, "25931");
assert.equal(dup.semesters[0].referred[0].name, "Mathematics-III");
assert.deepEqual(dup.semesters[0].referred[0].types, ["T"]);

// Theory + practical of the same subject = one referred subject.
const tp = normalizeResult([{
  regulation: 2022, currentFailedSubjects: [],
  semesterResults: [{ semester: 3, status: "failed", results: [
    { date: "2026-01-01", semester: 3, failedSubjects: ["26432(T)", "26432(P)", "25931 Mathematics-III (T)"] },
  ] }],
}], "2022");
assert.equal(tp.semesters[0].referred.length, 2);
assert.equal(tp.semesters[0].referred[0].name, "Surveying-I");
assert.deepEqual(tp.semesters[0].referred[0].types, ["T", "P"]);
assert.equal(tp.semesters[0].referred[0].type, "T+P");

// Stale record-level list must not override latest publication list.
const stale = normalizeResult([{
  regulation: 2022,
  currentFailedSubjects: [{ code: "25722", type: "T", semester: 5 }],
  semesterResults: [{ semester: 5, status: "failed", results: [
    { date: "2026-11-10", semester: 5, failedSubjects: [{ code: "25931", type: "T" }] },
  ] }],
}], "2022");
assert.deepEqual(stale.semesters[0].referred.map((r) => r.code), ["25931"]);

// Subject-wise grades pass through only when present.
const subj = normalizeResult([{
  regulation: 2022, currentFailedSubjects: [],
  semesterResults: [{ semester: 1, status: "passed", results: [
    { date: "2025-01-01", semester: 1, gpa: 3.5, subjects: [
      { subjectCode: "25911", grade: "A", gradePoint: 3.75, credit: 4 },
      { subjectCode: "25711", grade: "A+", marks: 82 },
    ] },
  ] }],
}], "2022");
assert.equal(subj.semesters[0].subjects.length, 2);
assert.equal(subj.semesters[0].subjects[0].name, "Mathematics-I");
assert.equal(subj.semesters[0].subjects[1].marks, "82");

console.log("result-normalize: all fixture tests passed");
