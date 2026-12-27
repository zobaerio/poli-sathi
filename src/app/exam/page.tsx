"use client";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabaseBrowser } from "@/lib/supabase/client";
import { bnNum, bnDateWithDay, bnDaysLeft, daysLeft } from "@/lib/bangla";
import { Icon, IconBadge } from "@/components/icons";
import { Sheet, Field, Empty, Loading, toast } from "@/components/ui";

type Exam = { id: string; subject: string; exam_date: string; exam_time: string | null };
const KEY = "ps-exams";
function loadLocal(): Exam[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Exam[]; } catch { return []; }
}
function saveLocal(list: Exam[]) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* ignore */ }
}
function bnTime(t: string | null): string {
  if (!t) return "";
  const [hRaw, mRaw] = t.split(":");
  const h = Number(hRaw), m = Number(mRaw ?? 0);
  if (Number.isNaN(h)) return bnNum(t);
  const period = h < 6 ? "ভোর" : h < 12 ? "সকাল" : h < 15 ? "দুপুর" : h < 18 ? "বিকাল" : h < 20 ? "সন্ধ্যা" : "রাত";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${period} ${bnNum(h12)}:${bnNum(String(m).padStart(2, "0"))}`;
}

export default function ExamPage() {
  const { loading, userId } = useAuth();
  const [list, setList] = useState<Exam[]>([]);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState<Exam | "new" | null>(null);
  const remote = () => { const sb = supabaseBrowser(); return sb && userId ? sb : null; };

  useEffect(() => {
    if (loading) return;
    let alive = true;
    (async () => {
      const sb = remote();
      if (sb) {
        const { data, error } = await sb.from("exams").select("*").eq("user_id", userId).order("exam_date");
        if (alive) setList(!error && data
          ? (data as Array<Record<string, unknown>>).map((r) => ({
              id: String(r.id), subject: String(r.subject ?? ""),
              exam_date: String(r.exam_date ?? ""), exam_time: r.exam_time ? String(r.exam_time).slice(0, 5) : null,
            }))
          : loadLocal());
      } else if (alive) setList(loadLocal());
      if (alive) setReady(true);
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, userId]);

  const sorted = useMemo(
    () => [...list].sort((a, b) => a.exam_date.localeCompare(b.exam_date) || (a.exam_time ?? "").localeCompare(b.exam_time ?? "")),
    [list]
  );
  const next = sorted.find((e) => daysLeft(e.exam_date) >= 0) ?? null;

  const persist = (nextList: Exam[]) => { setList(nextList); if (!remote()) saveLocal(nextList); };

  const save = async (draft: { subject: string; exam_date: string; exam_time: string }) => {
    const sb = remote();
    if (editing && editing !== "new") {
      const nextList = list.map((x) => (x.id === editing.id
        ? { ...x, subject: draft.subject, exam_date: draft.exam_date, exam_time: draft.exam_time || null } : x));
      persist(nextList);
      if (sb) {
        const { error } = await sb.from("exams")
          .update({ subject: draft.subject, exam_date: draft.exam_date, exam_time: draft.exam_time || null })
          .eq("id", editing.id).eq("user_id", userId);
        if (error) { saveLocal(nextList); toast("সার্ভারে সেভ হয়নি — এই ডিভাইসে সেভ হয়েছে"); }
        else toast("আপডেট হয়েছে ✓");
      } else toast("আপডেট হয়েছে ✓");
    } else {
      const row: Exam = { id: crypto.randomUUID(), subject: draft.subject, exam_date: draft.exam_date, exam_time: draft.exam_time || null };
      if (sb) {
        const { data, error } = await sb.from("exams")
          .insert({ user_id: userId, subject: row.subject, exam_date: row.exam_date, exam_time: row.exam_time })
          .select("*").single();
        if (error) { const nl = [...list, row]; persist(nl); saveLocal(nl); toast("সার্ভারে সেভ হয়নি — এই ডিভাইসে সেভ হয়েছে"); }
        else { persist([...list, { ...row, id: String((data as Record<string, unknown>).id) }]); toast("পরীক্ষা যোগ হয়েছে ✓"); }
      } else { persist([...list, row]); toast("পরীক্ষা যোগ হয়েছে ✓"); }
    }
    setEditing(null);
  };

  const remove = async (e: Exam) => {
    if (!window.confirm(`"${e.subject}" পরীক্ষাটি রুটিন থেকে মুছে ফেলবে?`)) return;
    const nextList = list.filter((x) => x.id !== e.id);
    persist(nextList);
    const sb = remote();
    if (sb) {
      const { error } = await sb.from("exams").delete().eq("id", e.id).eq("user_id", userId);
      if (error) { saveLocal(nextList); toast("সার্ভার থেকে মোছা যায়নি — এই ডিভাইসে মুছেছে"); }
      else toast("মুছে ফেলা হয়েছে");
    } else toast("মুছে ফেলা হয়েছে");
  };

  return (
    <div className="fadein">
      <div className="spread" style={{ margin: "6px 0 4px" }}>
        <h1 className="h-title">পরীক্ষার রুটিন</h1>
        <button className="btn btn-sm" onClick={() => setEditing("new")}><Icon name="plus" size={16} /> নতুন</button>
      </div>
      <p className="muted small" style={{ marginTop: 0 }}>
        নিজের রুটিন নিজে যোগ করো — অফিসিয়াল রুটিনের জন্য নোটিশ পেজ আর প্রতিষ্ঠানের নোটিশ বোর্ড দেখো।
      </p>

      {next ? (
        <section className="hero" style={{ marginBottom: 16 }}>
          <div className="small" style={{ opacity: 0.9 }}>পরের পরীক্ষা</div>
          <div style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.3 }}>{next.subject}</div>
          <div className="small" style={{ opacity: 0.92 }}>
            {bnDateWithDay(next.exam_date)}{next.exam_time ? ` • ${bnTime(next.exam_time)}` : ""}
          </div>
          <div className="glass" style={{ display: "inline-flex", padding: "7px 14px", marginTop: 12, fontWeight: 800, fontSize: 17 }}>
            {daysLeft(next.exam_date) === 0 ? "আজই পরীক্ষা!" : `আর ${bnNum(daysLeft(next.exam_date))} দিন বাকি`}
          </div>
        </section>
      ) : ready && list.length > 0 ? (
        <div className="card" style={{ marginBottom: 16, textAlign: "center" }}>
          <div style={{ fontWeight: 700 }}>সামনে আর পরীক্ষা নেই 🎉</div>
          <div className="small muted">নতুন রুটিন এলে «নতুন» বোতামে যোগ করে নাও।</div>
        </div>
      ) : null}

      {!ready ? <Loading /> : sorted.length === 0 ? (
        <Empty icon="exam" title="রুটিনে এখনো পরীক্ষা নেই"
          sub="বিষয়, তারিখ আর সময় দিয়ে প্রথম পরীক্ষাটা যোগ করো — কাউন্টডাউন এখানেই দেখবে।" />
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {sorted.map((e, i) => {
            const left = daysLeft(e.exam_date);
            const past = left < 0;
            return (
              <div key={e.id} className="card spread" style={{ padding: "13px 14px", opacity: past ? 0.6 : 1 }}>
                <div className="row" style={{ minWidth: 0 }}>
                  <IconBadge name="exam" i={i} size={44} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700 }}>{e.subject}</div>
                    <div className="small muted">
                      {bnDateWithDay(e.exam_date)}{e.exam_time ? ` • ${bnTime(e.exam_time)}` : ""}
                    </div>
                    <span className={`chip ${past ? "" : left <= 1 ? "chip-red" : left <= 7 ? "chip-amber" : "chip-green"}`} style={{ marginTop: 5 }}>
                      {past ? "শেষ হয়েছে" : bnDaysLeft(e.exam_date)}
                    </span>
                  </div>
                </div>
                <div className="row" style={{ gap: 4 }}>
                  <button className="btn btn-ghost btn-sm" aria-label="সম্পাদনা" onClick={() => setEditing(e)}>
                    <Icon name="edit" size={16} />
                  </button>
                  <button className="btn btn-ghost btn-sm" aria-label="মুছো" onClick={() => remove(e)} style={{ color: "var(--danger)" }}>
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <ExamSheet initial={editing === "new" ? null : editing}
          onClose={() => setEditing(null)} onSave={save} />
      )}
    </div>
  );
}

function ExamSheet({ initial, onClose, onSave }: {
  initial: Exam | null; onClose: () => void;
  onSave: (d: { subject: string; exam_date: string; exam_time: string }) => Promise<void>;
}) {
  const [subject, setSubject] = useState(initial?.subject ?? "");
  const [date, setDate] = useState(initial?.exam_date ?? "");
  const [time, setTime] = useState(initial?.exam_time ?? "");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!subject.trim()) { toast("বিষয়ের নাম লেখো"); return; }
    if (!date) { toast("পরীক্ষার তারিখ বেছে নাও"); return; }
    setBusy(true);
    await onSave({ subject: subject.trim(), exam_date: date, exam_time: time });
    setBusy(false);
  };
  return (
    <Sheet title={initial ? "পরীক্ষা সম্পাদনা" : "নতুন পরীক্ষা"} onClose={onClose}>
      <Field label="বিষয়ের নাম *">
        <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="যেমন: ম্যাথমেটিক্স-৩" />
      </Field>
      <div className="grid2">
        <Field label="তারিখ *">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label="সময়">
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </Field>
      </div>
      <button className="btn" style={{ width: "100%" }} disabled={busy} onClick={submit}>
        {busy ? "সেভ হচ্ছে…" : initial ? "আপডেট করো" : "যোগ করো"}
      </button>
    </Sheet>
  );
}
