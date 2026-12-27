"use client";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabaseBrowser } from "@/lib/supabase/client";
import { bnDateWithDay, bnDaysLeft, daysLeft } from "@/lib/bangla";
import { DEADLINE_CATEGORIES, type Deadline } from "@/lib/types";
import { Icon, IconBadge } from "@/components/icons";
import { Sheet, Field, Empty, Loading, toast } from "@/components/ui";

const KEY = "ps-deadlines";
function loadLocal(): Deadline[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Deadline[]; } catch { return []; }
}
function saveLocal(list: Deadline[]) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* ignore */ }
}
const catLabel = (k: string) => DEADLINE_CATEGORIES.find((c) => c.key === k)?.label ?? "অন্যান্য";
const catIcon = (k: string) => DEADLINE_CATEGORIES.find((c) => c.key === k)?.icon ?? "bell";
const catIndex = (k: string) => Math.max(0, DEADLINE_CATEGORIES.findIndex((c) => c.key === k));

function dueChip(d: Deadline): { cls: string; text: string } {
  if (d.done) return { cls: "chip-green", text: "সম্পন্ন ✓" };
  const left = daysLeft(d.due_date);
  if (left < 0) return { cls: "chip-red", text: bnDaysLeft(d.due_date) };
  if (left <= 1) return { cls: "chip-red", text: bnDaysLeft(d.due_date) };
  if (left <= 7) return { cls: "chip-amber", text: bnDaysLeft(d.due_date) };
  return { cls: "", text: bnDaysLeft(d.due_date) };
}

export default function DeadlinesPage() {
  const { loading, userId } = useAuth();
  const [list, setList] = useState<Deadline[]>([]);
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<Deadline | "new" | null>(null);

  const remote = () => { const sb = supabaseBrowser(); return sb && userId ? sb : null; };

  useEffect(() => {
    if (loading) return;
    let alive = true;
    (async () => {
      const sb = remote();
      if (sb) {
        const { data, error } = await sb.from("deadlines").select("*")
          .eq("user_id", userId).order("due_date");
        if (alive) setList(!error && data ? (data as Deadline[]) : loadLocal());
      } else if (alive) setList(loadLocal());
      if (alive) setReady(true);
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, userId]);

  const persist = (next: Deadline[]) => {
    const sorted = [...next].sort((a, b) => Number(a.done) - Number(b.done) || a.due_date.localeCompare(b.due_date));
    setList(sorted);
    if (!remote()) saveLocal(sorted);
  };

  const toggleDone = async (d: Deadline) => {
    const next = list.map((x) => (x.id === d.id ? { ...x, done: !x.done } : x));
    persist(next);
    const sb = remote();
    if (sb) {
      const { error } = await sb.from("deadlines").update({ done: !d.done }).eq("id", d.id).eq("user_id", userId);
      if (error) { saveLocal(next); toast("সার্ভারে আপডেট হয়নি — এই ডিভাইসে সেভ হয়েছে"); }
    }
  };

  const remove = async (d: Deadline) => {
    if (!window.confirm(`"${d.title}" ডেডলাইনটি মুছে ফেলবে?`)) return;
    const next = list.filter((x) => x.id !== d.id);
    persist(next);
    const sb = remote();
    if (sb) {
      const { error } = await sb.from("deadlines").delete().eq("id", d.id).eq("user_id", userId);
      if (error) { saveLocal(next); toast("সার্ভার থেকে মোছা যায়নি — এই ডিভাইসে মুছেছে"); }
      else toast("মুছে ফেলা হয়েছে");
    } else toast("মুছে ফেলা হয়েছে");
  };

  const save = async (draft: { title: string; category: string; due_date: string; note: string }) => {
    const sb = remote();
    if (editing && editing !== "new") {
      const updated = { ...editing, ...draft, note: draft.note || null };
      const next = list.map((x) => (x.id === editing.id ? updated : x));
      persist(next);
      if (sb) {
        const { error } = await sb.from("deadlines")
          .update({ title: draft.title, category: draft.category, due_date: draft.due_date, note: draft.note || null })
          .eq("id", editing.id).eq("user_id", userId);
        if (error) { saveLocal(next); toast("সার্ভারে সেভ হয়নি — এই ডিভাইসে সেভ হয়েছে"); }
        else toast("আপডেট হয়েছে ✓");
      } else toast("আপডেট হয়েছে ✓");
    } else {
      const row: Deadline = {
        id: crypto.randomUUID(), user_id: userId ?? "local",
        title: draft.title, category: draft.category, due_date: draft.due_date,
        note: draft.note || null, done: false, created_at: new Date().toISOString(),
      };
      if (sb) {
        const { data, error } = await sb.from("deadlines").insert(row).select("*").single();
        if (error) { const next = [...list, row]; persist(next); saveLocal(next); toast("সার্ভারে সেভ হয়নি — এই ডিভাইসে সেভ হয়েছে"); }
        else { persist([...list, data as Deadline]); toast("ডেডলাইন যোগ হয়েছে ✓"); }
      } else { persist([...list, row]); toast("ডেডলাইন যোগ হয়েছে ✓"); }
    }
    setEditing(null);
  };

  const shown = useMemo(
    () => (filter === "all" ? list : list.filter((d) => d.category === filter)),
    [list, filter]
  );

  return (
    <div className="fadein">
      <div className="spread" style={{ margin: "6px 0 4px" }}>
        <h1 className="h-title">আমার ডেডলাইন</h1>
        <button className="btn btn-sm" onClick={() => setEditing("new")}><Icon name="plus" size={16} /> নতুন</button>
      </div>
      <p className="muted small" style={{ marginTop: 0 }}>
        ফি, ফর্ম ফিলাপ, পরীক্ষা — গুরুত্বপূর্ণ তারিখগুলো এখানে রাখো, যাতে কিছু মিস না হয়।
      </p>

      <div className="scroll-x" style={{ marginBottom: 14 }}>
        <button className={`chip ${filter === "all" ? "chip-on" : ""}`} onClick={() => setFilter("all")}>সব</button>
        {DEADLINE_CATEGORIES.map((c) => (
          <button key={c.key} className={`chip ${filter === c.key ? "chip-on" : ""}`} onClick={() => setFilter(c.key)}>
            <Icon name={c.icon} size={14} /> {c.label}
          </button>
        ))}
      </div>

      {!ready ? <Loading /> : shown.length === 0 ? (
        <Empty icon="calendar"
          title={filter === "all" ? "এখনো কোনো ডেডলাইন নেই" : "এই ক্যাটাগরিতে ডেডলাইন নেই"}
          sub="উপরের «নতুন» বোতামে প্রথম রিমাইন্ডার যোগ করো — যেমন সেমিস্টার ফি জমার শেষ তারিখ।" />
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {shown.map((d) => {
            const chip = dueChip(d);
            return (
              <div key={d.id} className="card" style={{ padding: "13px 14px", opacity: d.done ? 0.72 : 1 }}>
                <div className="row" style={{ alignItems: "flex-start" }}>
                  <button aria-label={d.done ? "অসম্পন্ন করো" : "সম্পন্ন করো"} onClick={() => toggleDone(d)}
                    style={{
                      width: 30, height: 30, borderRadius: 10, flex: "none", marginTop: 2,
                      border: "2px solid var(--teal2)", color: "#fff",
                      background: d.done ? "linear-gradient(135deg,var(--teal2),var(--indigo))" : "transparent",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                    {d.done && <Icon name="check" size={17} />}
                  </button>
                  <IconBadge name={catIcon(d.category)} i={catIndex(d.category)} size={42} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, textDecoration: d.done ? "line-through" : "none" }}>{d.title}</div>
                    <div className="small muted">{catLabel(d.category)} • {bnDateWithDay(d.due_date)}</div>
                    {d.note && <div className="small muted">{d.note}</div>}
                    <span className={`chip ${chip.cls}`} style={{ marginTop: 6 }}>{chip.text}</span>
                  </div>
                  <div className="row" style={{ gap: 4 }}>
                    <button className="btn btn-ghost btn-sm" aria-label="সম্পাদনা" onClick={() => setEditing(d)}>
                      <Icon name="edit" size={16} />
                    </button>
                    <button className="btn btn-ghost btn-sm" aria-label="মুছো" onClick={() => remove(d)} style={{ color: "var(--danger)" }}>
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <DeadlineSheet
          initial={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
    </div>
  );
}

function DeadlineSheet({ initial, onClose, onSave }: {
  initial: Deadline | null;
  onClose: () => void;
  onSave: (d: { title: string; category: string; due_date: string; note: string }) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [category, setCategory] = useState<string>(initial?.category ?? "semester_fee");
  const [due, setDue] = useState(initial?.due_date ?? "");
  const [note, setNote] = useState(initial?.note ?? "");
  const [busy, setBusy] = useState(false);

  const pickTemplate = (key: string, label: string) => {
    setCategory(key);
    if (!title.trim() || DEADLINE_CATEGORIES.some((c) => c.label === title.trim())) setTitle(label);
  };

  const submit = async () => {
    if (!title.trim()) { toast("ডেডলাইনের নাম লেখো"); return; }
    if (!due) { toast("শেষ তারিখ বেছে নাও"); return; }
    setBusy(true);
    await onSave({ title: title.trim(), category, due_date: due, note: note.trim() });
    setBusy(false);
  };

  return (
    <Sheet title={initial ? "ডেডলাইন সম্পাদনা" : "নতুন ডেডলাইন"} onClose={onClose}>
      <label>টেমপ্লেট বেছে নাও</label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
        {DEADLINE_CATEGORIES.map((c) => (
          <button key={c.key} className={`chip ${category === c.key ? "chip-on" : ""}`}
            onClick={() => pickTemplate(c.key, c.label)}>
            <Icon name={c.icon} size={14} /> {c.label}
          </button>
        ))}
      </div>
      <Field label="নাম *">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="যেমন: ৫ম সেমিস্টার ফি জমা" />
      </Field>
      <Field label="শেষ তারিখ *">
        <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
      </Field>
      <Field label="নোট (ঐচ্ছিক)">
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="আর কিছু মনে রাখার থাকলে লেখো" />
      </Field>
      <button className="btn" style={{ width: "100%" }} disabled={busy} onClick={submit}>
        {busy ? "সেভ হচ্ছে…" : initial ? "আপডেট করো" : "যোগ করো"}
      </button>
    </Sheet>
  );
}
