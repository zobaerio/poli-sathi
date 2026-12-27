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

console.log("result-normalize: all fixture tests passed");
