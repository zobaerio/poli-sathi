"use client";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabaseBrowser } from "@/lib/supabase/client";
import { bnNum, SEMESTERS } from "@/lib/bangla";
import { Icon } from "@/components/icons";
import { Empty, Loading, toast } from "@/components/ui";

type Subject = { id: string; name: string; credit: number; grade: number };
type SemRow = { id: string; label: string; gpa: string; credit: string };

const GRADES = [
  { point: 4.0, letter: "A+" }, { point: 3.75, letter: "A" }, { point: 3.5, letter: "A−" },
  { point: 3.25, letter: "B+" }, { point: 3.0, letter: "B" }, { point: 2.75, letter: "B−" },
  { point: 2.5, letter: "C+" }, { point: 2.25, letter: "C" }, { point: 2.0, letter: "D" },
  { point: 0, letter: "F" },
];

function loadLocal<T>(key: string, fallback: T): T {
  try { const r = localStorage.getItem(key); return r ? (JSON.parse(r) as T) : fallback; }
  catch { return fallback; }
}
function saveLocal(key: string, v: unknown) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* ignore */ }
}
const blank = (): Subject => ({ id: crypto.randomUUID(), name: "", credit: 3, grade: 4 });

export default function GpaPage() {
  const { loading, userId } = useAuth();
  const [mode, setMode] = useState<"gpa" | "cgpa">("gpa");
  const [subjects, setSubjects] = useState<Subject[]>([blank(), blank(), blank()]);
  const [sems, setSems] = useState<SemRow[]>([
    { id: crypto.randomUUID(), label: "১ম সেমিস্টার", gpa: "", credit: "" },
    { id: crypto.randomUUID(), label: "২য় সেমিস্টার", gpa: "", credit: "" },
  ]);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (loading) return;
    let alive = true;
    (async () => {
      const savedSems = loadLocal<SemRow[]>("ps-cgpa", []);
      if (savedSems.length) setSems(savedSems);
      const sb = supabaseBrowser();
      if (sb && userId) {
        const { data, error } = await sb.from("gpa_subjects").select("*").eq("user_id", userId);
        if (alive && !error && data && data.length) {
          setSubjects((data as Array<Record<string, unknown>>).map((r) => ({
            id: String(r.id), name: String(r.name ?? ""),
            credit: Number(r.credit ?? 0), grade: Number(r.grade_point ?? 0),
          })));
        } else if (alive) {
          const local = loadLocal<Subject[]>("ps-gpa", []);
          if (local.length) setSubjects(local);
        }
      } else if (alive) {
        const local = loadLocal<Subject[]>("ps-gpa", []);
        if (local.length) setSubjects(local);
      }
      if (alive) setReady(true);
    })();
    return () => { alive = false; };
  }, [loading, userId]);

  const valid = subjects.filter((s) => s.credit > 0);
  const totalCredit = valid.reduce((a, s) => a + s.credit, 0);
  const weighted = valid.reduce((a, s) => a + s.credit * s.grade, 0);
  const gpa = totalCredit > 0 ? weighted / totalCredit : 0;

  const cg = useMemo(() => {
    const rows = sems.map((s) => ({ g: parseFloat(s.gpa), c: parseFloat(s.credit) }))
      .filter((r) => Number.isFinite(r.g) && Number.isFinite(r.c) && r.c > 0 && r.g >= 0 && r.g <= 4);
    const tc = rows.reduce((a, r) => a + r.c, 0);
    const w = rows.reduce((a, r) => a + r.g * r.c, 0);
    return { rows, tc, w, value: tc > 0 ? w / tc : 0 };
  }, [sems]);

  const save = async () => {
    const clean = subjects.filter((s) => s.name.trim() || s.credit > 0);
    saveLocal("ps-gpa", clean);
    saveLocal("ps-cgpa", sems);
    const sb = supabaseBrowser();
    if (sb && userId) {
      setSaving(true);
      const del = await sb.from("gpa_subjects").delete().eq("user_id", userId);
      let failed = Boolean(del.error);
      if (!failed && clean.length) {
        const ins = await sb.from("gpa_subjects").insert(clean.map((s) => ({
          user_id: userId, name: s.name.trim() || "বিষয়", credit: s.credit, grade_point: s.grade,
        })));
        failed = Boolean(ins.error);
      }
      setSaving(false);
      toast(failed ? "সার্ভারে সেভ হয়নি — এই ডিভাইসে সেভ হয়েছে" : "সেভ হয়েছে ✓");
    } else {
      toast("এই ডিভাইসে সেভ হয়েছে ✓");
    }
  };

  const setSub = (id: string, patch: Partial<Subject>) =>
    setSubjects((list) => list.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const setSem = (id: string, patch: Partial<SemRow>) =>
    setSems((list) => list.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const resultCard = (label: string, value: number, formula: string) => (
    <div className="hero" style={{ textAlign: "center", padding: "22px 16px" }}>
      <div className="small" style={{ opacity: 0.9 }}>{label}</div>
      <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.1 }}>{bnNum(value.toFixed(2))}</div>
      <div className="small" style={{ opacity: 0.92 }}>{formula}</div>
    </div>
  );

  return (
    <div className="fadein">
      <h1 className="h-title" style={{ margin: "6px 0 4px" }}>GPA / CGPA হিসাব</h1>
      <p className="muted small" style={{ marginTop: 0 }}>
        বিষয় অনুযায়ী ক্রেডিট আর গ্রেড বসালেই ওজনযুক্ত (weighted) GPA বের হবে — হিসাবটা নিচে খোলাখুলি দেখানো আছে।
      </p>

      <div className="grid2" style={{ marginBottom: 16 }}>
        <button className={`btn ${mode === "gpa" ? "" : "btn-ghost"}`} onClick={() => setMode("gpa")}>সেমিস্টার GPA</button>
        <button className={`btn ${mode === "cgpa" ? "" : "btn-ghost"}`} onClick={() => setMode("cgpa")}>CGPA</button>
      </div>

      {!ready ? <Loading /> : mode === "gpa" ? (
        <>
          {resultCard("তোমার GPA (৪.০০ স্কেলে)", gpa,
            totalCredit > 0
              ? `Σ(ক্রেডিট × গ্রেড পয়েন্ট) ÷ Σক্রেডিট = ${bnNum(weighted.toFixed(2))} ÷ ${bnNum(totalCredit)}`
              : "ক্রেডিট বসালেই হিসাব দেখাবে")}
          <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
            {subjects.map((s, i) => (
              <div key={s.id} className="card" style={{ padding: "12px 14px" }}>
                <div className="row">
                  <span className="chip">{bnNum(i + 1)}</span>
                  <input value={s.name} onChange={(e) => setSub(s.id, { name: e.target.value })}
                    placeholder="বিষয়ের নাম" style={{ flex: 1 }} />
                  <button className="btn btn-ghost btn-sm" aria-label="বিষয় মুছো"
                    onClick={() => setSubjects((l) => l.filter((x) => x.id !== s.id))}
                    style={{ color: "var(--danger)" }}>
                    <Icon name="trash" size={16} />
                  </button>
                </div>
                <div className="grid2" style={{ marginTop: 10 }}>
                  <div>
                    <label>ক্রেডিট</label>
                    <input type="number" min="0" step="0.5" value={s.credit || ""}
                      onChange={(e) => setSub(s.id, { credit: parseFloat(e.target.value) || 0 })} />
                  </div>
                  <div>
                    <label>গ্রেড</label>
                    <select value={s.grade} onChange={(e) => setSub(s.id, { grade: parseFloat(e.target.value) })}>
                      {GRADES.map((g) => (
                        <option key={g.point} value={g.point}>{g.letter} — {bnNum(g.point.toFixed(2))}</option>
                      ))}
                    </select>
                  </div>
                </div>
                {s.credit > 0 && (
                  <div className="small muted" style={{ marginTop: 8 }}>
                    অবদান: {bnNum(s.credit)} × {bnNum(s.grade.toFixed(2))} = {bnNum((s.credit * s.grade).toFixed(2))}
                  </div>
                )}
              </div>
            ))}
          </div>
          {subjects.length === 0 && <div style={{ marginTop: 16 }}><Empty icon="calc" title="কোনো বিষয় নেই" sub="নিচের বোতামে বিষয় যোগ করো।" /></div>}
          <button className="btn btn-ghost" style={{ width: "100%", marginTop: 14 }}
            onClick={() => setSubjects((l) => [...l, blank()])}>
            <Icon name="plus" size={17} /> বিষয় যোগ করো
          </button>
        </>
      ) : (
        <>
          {resultCard("তোমার CGPA (৪.০০ স্কেলে)", cg.value,
            cg.tc > 0
              ? `Σ(সেমিস্টার GPA × ক্রেডিট) ÷ Σক্রেডিট = ${bnNum(cg.w.toFixed(2))} ÷ ${bnNum(cg.tc)}`
              : "প্রতি সেমিস্টারের GPA ও মোট ক্রেডিট বসাও")}
          <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
            {sems.map((s, i) => (
              <div key={s.id} className="card" style={{ padding: "12px 14px" }}>
                <div className="row">
                  <select value={s.label} onChange={(e) => setSem(s.id, { label: e.target.value })} style={{ flex: 1 }}>
                    {SEMESTERS.map((x) => <option key={x} value={`${x} সেমিস্টার`}>{x} সেমিস্টার</option>)}
                  </select>
                  <button className="btn btn-ghost btn-sm" aria-label="সেমিস্টার মুছো"
                    onClick={() => setSems((l) => l.filter((x) => x.id !== s.id))} style={{ color: "var(--danger)" }}>
                    <Icon name="trash" size={16} />
                  </button>
                </div>
                <div className="grid2" style={{ marginTop: 10 }}>
                  <div>
                    <label>GPA (০–৪.০০)</label>
                    <input type="number" min="0" max="4" step="0.01" value={s.gpa} placeholder="যেমন: 3.65"
                      onChange={(e) => setSem(s.id, { gpa: e.target.value })} />
                  </div>
                  <div>
                    <label>মোট ক্রেডিট</label>
                    <input type="number" min="0" step="0.5" value={s.credit} placeholder="যেমন: 22"
                      onChange={(e) => setSem(s.id, { credit: e.target.value })} />
                  </div>
                </div>
                <span className="small muted">সারি {bnNum(i + 1)}</span>
              </div>
            ))}
          </div>
          <button className="btn btn-ghost" style={{ width: "100%", marginTop: 14 }}
            onClick={() => setSems((l) => [...l, {
              id: crypto.randomUUID(),
              label: `${SEMESTERS[Math.min(l.length, 7)]} সেমিস্টার`, gpa: "", credit: "",
            }])}>
            <Icon name="plus" size={17} /> সেমিস্টার যোগ করো
          </button>
          <p className="small muted">
            মনে রেখো: অফিসিয়াল CGPA বোর্ডের নিয়মে হয় — কোনো সেমিস্টারে ক্রেডিট না জানলে সমান ক্রেডিট ধরে হিসাব করলে ফল কাছাকাছি আসবে, হুবহু নাও মিলতে পারে।
          </p>
        </>
      )}

      <button className="btn" style={{ width: "100%", marginTop: 16 }} disabled={saving} onClick={save}>
        <Icon name="check" size={18} /> {saving ? "সেভ হচ্ছে…" : "হিসাব সেভ করো"}
      </button>
    </div>
  );
}
