"use client";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabaseBrowser } from "@/lib/supabase/client";
import { bnNum } from "@/lib/bangla";
import { Icon, IconBadge } from "@/components/icons";
import { Sheet, Field, Empty, Loading, toast } from "@/components/ui";

type Contact = { id: string; name: string; role: string; phone: string };
const KEY = "ps-contacts";
function loadLocal(): Contact[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Contact[]; } catch { return []; }
}
function saveLocal(list: Contact[]) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* ignore */ }
}

export default function ContactsPage() {
  const { loading, userId } = useAuth();
  const [list, setList] = useState<Contact[]>([]);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Contact | "new" | null>(null);
  const remote = () => { const sb = supabaseBrowser(); return sb && userId ? sb : null; };

  useEffect(() => {
    if (loading) return;
    let alive = true;
    (async () => {
      const sb = remote();
      if (sb) {
        const { data, error } = await sb.from("contacts").select("*").eq("user_id", userId).order("name");
        if (alive) setList(!error && data
          ? (data as Array<Record<string, unknown>>).map((r) => ({
              id: String(r.id), name: String(r.name ?? ""),
              role: String(r.role ?? ""), phone: String(r.phone ?? ""),
            }))
          : loadLocal());
      } else if (alive) setList(loadLocal());
      if (alive) setReady(true);
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, userId]);

  const persist = (next: Contact[]) => {
    const sorted = [...next].sort((a, b) => a.name.localeCompare(b.name, "bn"));
    setList(sorted);
    if (!remote()) saveLocal(sorted);
  };

  const save = async (draft: { name: string; role: string; phone: string }) => {
    const sb = remote();
    if (editing && editing !== "new") {
      const next = list.map((x) => (x.id === editing.id ? { ...x, ...draft } : x));
      persist(next);
      if (sb) {
        const { error } = await sb.from("contacts").update(draft).eq("id", editing.id).eq("user_id", userId);
        if (error) { saveLocal(next); toast("সার্ভারে সেভ হয়নি — এই ডিভাইসে সেভ হয়েছে"); }
        else toast("আপডেট হয়েছে ✓");
      } else toast("আপডেট হয়েছে ✓");
    } else {
      const row: Contact = { id: crypto.randomUUID(), ...draft };
      if (sb) {
        const { data, error } = await sb.from("contacts")
          .insert({ user_id: userId, ...draft }).select("*").single();
        if (error) { const nl = [...list, row]; persist(nl); saveLocal(nl); toast("সার্ভারে সেভ হয়নি — এই ডিভাইসে সেভ হয়েছে"); }
        else { persist([...list, { ...row, id: String((data as Record<string, unknown>).id) }]); toast("যোগাযোগ যোগ হয়েছে ✓"); }
      } else { persist([...list, row]); toast("যোগাযোগ যোগ হয়েছে ✓"); }
    }
    setEditing(null);
  };

  const remove = async (c: Contact) => {
    if (!window.confirm(`"${c.name}"-এর যোগাযোগ মুছে ফেলবে?`)) return;
    const next = list.filter((x) => x.id !== c.id);
    persist(next);
    const sb = remote();
    if (sb) {
      const { error } = await sb.from("contacts").delete().eq("id", c.id).eq("user_id", userId);
      if (error) { saveLocal(next); toast("সার্ভার থেকে মোছা যায়নি — এই ডিভাইসে মুছেছে"); }
      else toast("মুছে ফেলা হয়েছে");
    } else toast("মুছে ফেলা হয়েছে");
  };

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((c) =>
      c.name.toLowerCase().includes(q) || c.role.toLowerCase().includes(q) || c.phone.includes(q));
  }, [list, query]);

  return (
    <div className="fadein">
      <div className="spread" style={{ margin: "6px 0 4px" }}>
        <h1 className="h-title">যোগাযোগ</h1>
        <button className="btn btn-sm" onClick={() => setEditing("new")}><Icon name="plus" size={16} /> নতুন</button>
      </div>
      <p className="muted small" style={{ marginTop: 0 }}>
        শিক্ষক, অফিস, বন্ধু — জরুরি নম্বরগুলো এখানে রাখো। নম্বরে ট্যাপ করলেই কল যাবে।
      </p>

      {list.length > 3 && (
        <div style={{ position: "relative", marginBottom: 14 }}>
          <input value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="নাম বা নম্বর দিয়ে খুঁজো" style={{ paddingLeft: 42 }} />
          <span style={{ position: "absolute", left: 13, top: 12, color: "var(--muted)" }}>
            <Icon name="search" size={19} />
          </span>
        </div>
      )}

      {!ready ? <Loading /> : shown.length === 0 ? (
        <Empty icon="phone"
          title={list.length === 0 ? "এখনো কোনো যোগাযোগ নেই" : "খুঁজে পাওয়া যায়নি"}
          sub={list.length === 0
            ? "ডিপার্টমেন্টের শিক্ষক, রেজিস্ট্রার অফিস বা ক্লাস প্রতিনিধির নম্বর যোগ করে রাখো।"
            : "অন্য নাম বা নম্বর দিয়ে চেষ্টা করো।"} />
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {shown.map((c, i) => (
            <div key={c.id} className="card spread" style={{ padding: "13px 14px" }}>
              <div className="row" style={{ minWidth: 0 }}>
                <IconBadge name="user" i={i} size={46} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700 }}>{c.name}</div>
                  {c.role && <div className="small muted">{c.role}</div>}
                  <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}
                    style={{ color: "var(--teal)", fontWeight: 700, fontSize: 15 }}>
                    {bnNum(c.phone)}
                  </a>
                </div>
              </div>
              <div className="row" style={{ gap: 6 }}>
                <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} aria-label={`${c.name}-কে কল করো`}
                  className="btn btn-sm" style={{ padding: "10px 13px" }}>
                  <Icon name="phone" size={17} />
                </a>
                <button className="btn btn-ghost btn-sm" aria-label="সম্পাদনা" onClick={() => setEditing(c)}>
                  <Icon name="edit" size={16} />
                </button>
                <button className="btn btn-ghost btn-sm" aria-label="মুছো" onClick={() => remove(c)}
                  style={{ color: "var(--danger)" }}>
                  <Icon name="trash" size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <ContactSheet initial={editing === "new" ? null : editing}
          onClose={() => setEditing(null)} onSave={save} />
      )}
    </div>
  );
}

function ContactSheet({ initial, onClose, onSave }: {
  initial: Contact | null; onClose: () => void;
  onSave: (d: { name: string; role: string; phone: string }) => Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [role, setRole] = useState(initial?.role ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!name.trim()) { toast("নাম লেখো"); return; }
    if (phone.replace(/\D/g, "").length < 6) { toast("সঠিক ফোন নম্বর লেখো"); return; }
    setBusy(true);
    await onSave({ name: name.trim(), role: role.trim(), phone: phone.trim() });
    setBusy(false);
  };
  return (
    <Sheet title={initial ? "যোগাযোগ সম্পাদনা" : "নতুন যোগাযোগ"} onClose={onClose}>
      <Field label="নাম *">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="যেমন: মোঃ করিম স্যার" />
      </Field>
      <Field label="পদবি / প্রতিষ্ঠান">
        <input value={role} onChange={(e) => setRole(e.target.value)}
          placeholder="যেমন: বিভাগীয় প্রধান, সিভিল / রেজিস্ট্রার অফিস" />
      </Field>
      <Field label="ফোন নম্বর *">
        <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel"
          placeholder="01XXXXXXXXX" />
      </Field>
      <button className="btn" style={{ width: "100%" }} disabled={busy} onClick={submit}>
        {busy ? "সেভ হচ্ছে…" : initial ? "আপডেট করো" : "যোগ করো"}
      </button>
    </Sheet>
  );
}
