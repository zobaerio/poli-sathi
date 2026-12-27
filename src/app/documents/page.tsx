"use client";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabaseBrowser } from "@/lib/supabase/client";
import { bnNum } from "@/lib/bangla";
import { Icon, IconBadge } from "@/components/icons";
import { Empty, Field, Loading, toast } from "@/components/ui";

type DocItem = { key: string; label: string; hint: string; icon: string; custom?: boolean };
type DocState = { done: boolean; fileName?: string; path?: string };

const DEFAULT_DOCS: DocItem[] = [
  { key: "admit_card", label: "অ্যাডমিট কার্ড", hint: "পরীক্ষার আগে প্রতিষ্ঠান থেকে সংগ্রহ করো", icon: "card" },
  { key: "registration_card", label: "রেজিস্ট্রেশন কার্ড", hint: "বোর্ড রেজিস্ট্রেশনের পর পাওয়া যায়", icon: "form" },
  { key: "marksheet", label: "মার্কশিট / ট্রান্সক্রিপ্ট", hint: "SSC ও প্রতি সেমিস্টারের", icon: "result" },
  { key: "certificate", label: "সার্টিফিকেট", hint: "SSC ও ডিপ্লোমা (শেষ হলে)", icon: "cap" },
  { key: "photo", label: "পাসপোর্ট সাইজ ছবি", hint: "সাম্প্রতিক তোলা, কয়েক কপি হাতে রাখো", icon: "user" },
  { key: "nid_birth", label: "জাতীয় পরিচয়পত্র / জন্মনিবন্ধন", hint: "যেটা আছে তার কপি", icon: "shield" },
  { key: "testimonial", label: "প্রশংসাপত্র (টেস্টিমোনিয়াল)", hint: "আগের প্রতিষ্ঠান থেকে", icon: "bookmark" },
  { key: "id_card", label: "প্রতিষ্ঠানের আইডি কার্ড", hint: "ক্যাম্পাসে সবসময় সঙ্গে রাখো", icon: "card" },
];

const KEY = "ps-documents";
type Store = { items: DocItem[]; state: Record<string, DocState> };
function loadLocal(): Store {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Store | null;
    if (raw && Array.isArray(raw.items)) return raw;
  } catch { /* ignore */ }
  return { items: DEFAULT_DOCS, state: {} };
}
function saveLocal(s: Store) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ }
}

export default function DocumentsPage() {
  const { loading, userId } = useAuth();
  const [store, setStore] = useState<Store>({ items: DEFAULT_DOCS, state: {} });
  const [ready, setReady] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const pendingKey = useRef<string | null>(null);
  const remote = () => { const sb = supabaseBrowser(); return sb && userId ? sb : null; };

  useEffect(() => {
    if (loading) return;
    let alive = true;
    (async () => {
      const local = loadLocal();
      const sb = remote();
      if (sb) {
        const { data, error } = await sb.from("documents").select("*").eq("user_id", userId);
        if (alive && !error && data && data.length) {
          const state: Record<string, DocState> = { ...local.state };
          const items = [...local.items];
          for (const r of data as Array<Record<string, unknown>>) {
            const key = String(r.doc_key ?? "");
            if (!key) continue;
            state[key] = {
              done: Boolean(r.have ?? r.done),
              fileName: r.file_name ? String(r.file_name) : state[key]?.fileName,
              path: r.file_path ? String(r.file_path) : undefined,
            };
            if (!items.some((i) => i.key === key)) {
              items.push({ key, label: String(r.label ?? key), hint: "", icon: "folder", custom: true });
            }
          }
          setStore({ items, state });
        } else if (alive) setStore(local);
      } else if (alive) setStore(local);
      if (alive) setReady(true);
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, userId]);

  const update = async (next: Store, changedKey?: string) => {
    setStore(next);
    saveLocal(next);
    const sb = remote();
    if (sb && changedKey) {
      const item = next.items.find((i) => i.key === changedKey);
      const st = next.state[changedKey] ?? { done: false };
      const { error } = await sb.from("documents").upsert({
        user_id: userId, doc_key: changedKey, label: item?.label ?? changedKey,
        have: st.done, file_name: st.fileName ?? null, file_path: st.path ?? null,
      }, { onConflict: "user_id,doc_key" });
      if (error) toast("সার্ভারে সেভ হয়নি — এই ডিভাইসে সেভ হয়েছে");
    }
  };

  const toggle = (key: string) => {
    const cur = store.state[key] ?? { done: false };
    update({ ...store, state: { ...store.state, [key]: { ...cur, done: !cur.done } } }, key);
  };

  const pickFile = (key: string) => { pendingKey.current = key; fileRef.current?.click(); };

  const onFile = async (file: File | undefined) => {
    const key = pendingKey.current;
    if (!file || !key) return;
    const sb = remote();
    if (sb) {
      setUploadingKey(key);
      const safe = file.name.replace(/[^\w.\-]/g, "_");
      const path = `${userId}/${key}-${Date.now()}-${safe}`;
      const { error } = await sb.storage.from("documents").upload(path, file, { upsert: true });
      setUploadingKey(null);
      if (error) { toast("আপলোড হয়নি — আবার চেষ্টা করো"); return; }
      const cur = store.state[key] ?? { done: false };
      await update({ ...store, state: { ...store.state, [key]: { ...cur, done: true, fileName: file.name, path } } }, key);
      toast("ছবি/ফাইল আপলোড হয়েছে ✓");
    } else {
      const cur = store.state[key] ?? { done: false };
      await update({ ...store, state: { ...store.state, [key]: { ...cur, done: true, fileName: file.name } } }, key);
      toast("ফাইলের নাম সেভ হয়েছে — লগইন করলে আসল ফাইল আপলোড হবে");
    }
  };

  const addCustom = () => {
    const label = newLabel.trim();
    if (!label) { toast("ডকুমেন্টের নাম লেখো"); return; }
    const key = `custom-${Date.now()}`;
    update({ ...store, items: [...store.items, { key, label, hint: "", icon: "folder", custom: true }] }, key);
    setNewLabel("");
    toast("যোগ হয়েছে ✓");
  };

  const removeCustom = async (key: string) => {
    const state = { ...store.state };
    delete state[key];
    const next = { items: store.items.filter((i) => i.key !== key), state };
    setStore(next); saveLocal(next);
    const sb = remote();
    if (sb) await sb.from("documents").delete().eq("user_id", userId).eq("doc_key", key);
  };

  const doneCount = store.items.filter((i) => store.state[i.key]?.done).length;
  const pct = store.items.length ? Math.round((doneCount / store.items.length) * 100) : 0;

  return (
    <div className="fadein">
      <h1 className="h-title" style={{ margin: "6px 0 4px" }}>আমার ডকুমেন্ট</h1>
      <p className="muted small" style={{ marginTop: 0 }}>
        জরুরি কাগজপত্রের চেকলিস্ট — যেটা হাতে আছে টিক দাও, চাইলে ছবি তুলে আপলোডও করে রাখো।
      </p>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="spread">
          <div style={{ fontWeight: 700 }}>প্রস্তুতি</div>
          <div className="muted small">{bnNum(doneCount)}/{bnNum(store.items.length)} টি আছে • {bnNum(pct)}%</div>
        </div>
        <div style={{ height: 12, borderRadius: 999, background: "var(--surface2)", border: "1px solid var(--border)", marginTop: 10, overflow: "hidden" }}>
          <div style={{
            height: "100%", width: `${pct}%`, borderRadius: 999,
            background: "linear-gradient(90deg,var(--teal2),var(--indigo))", transition: "width .4s ease",
          }} />
        </div>
        {pct === 100 && <div className="small" style={{ marginTop: 8, color: "var(--ok)", fontWeight: 700 }}>সব ডকুমেন্ট তৈরি! 🎉</div>}
      </div>

      <input ref={fileRef} type="file" accept="image/*,.pdf" hidden
        onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />

      {!ready ? <Loading /> : store.items.length === 0 ? (
        <Empty icon="folder" title="চেকলিস্ট খালি" sub="নিচে নিজের ডকুমেন্ট যোগ করো।" />
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {store.items.map((item, i) => {
            const st = store.state[item.key] ?? { done: false };
            return (
              <div key={item.key} className="card" style={{ padding: "13px 14px" }}>
                <div className="row" style={{ alignItems: "flex-start" }}>
                  <button aria-label={st.done ? "নেই হিসেবে চিহ্নিত করো" : "আছে হিসেবে চিহ্নিত করো"}
                    onClick={() => toggle(item.key)}
                    style={{
                      width: 30, height: 30, borderRadius: 10, flex: "none", marginTop: 4,
                      border: "2px solid var(--teal2)", color: "#fff",
                      background: st.done ? "linear-gradient(135deg,var(--teal2),var(--indigo))" : "transparent",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                    {st.done && <Icon name="check" size={17} />}
                  </button>
                  <IconBadge name={item.icon} i={i} size={44} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700 }}>{item.label}</div>
                    {item.hint && <div className="small muted">{item.hint}</div>}
                    {st.fileName && (
                      <div className="small" style={{ color: "var(--ok)", fontWeight: 600, wordBreak: "break-all" }}>
                        📎 {st.fileName}{st.path ? "" : " (শুধু নাম সেভ আছে)"}
                      </div>
                    )}
                    <div className="row" style={{ marginTop: 8, gap: 8 }}>
                      <button className="btn btn-ghost btn-sm" disabled={uploadingKey === item.key}
                        onClick={() => pickFile(item.key)}>
                        <Icon name="plus" size={15} />
                        {uploadingKey === item.key ? "আপলোড হচ্ছে…" : st.fileName ? "আবার আপলোড" : "ছবি/ফাইল আপলোড"}
                      </button>
                      {item.custom && (
                        <button className="btn btn-ghost btn-sm" onClick={() => removeCustom(item.key)}
                          style={{ color: "var(--danger)" }}>
                          <Icon name="trash" size={15} /> মুছো
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="card" style={{ marginTop: 16 }}>
        <Field label="নিজের ডকুমেন্ট যোগ করো">
          <input value={newLabel} onChange={(e) => setNewLabel(e.target.value)}
            placeholder="যেমন: ব্যাংক অ্যাকাউন্টের কাগজ" />
        </Field>
        <button className="btn btn-ghost" style={{ width: "100%" }} onClick={addCustom}>
          <Icon name="plus" size={17} /> যোগ করো
        </button>
        <p className="small muted" style={{ marginBottom: 0 }}>
          লগইন করা থাকলে ফাইল তোমার নিজের অ্যাকাউন্টে নিরাপদে জমা থাকে; লগইন ছাড়া শুধু ফাইলের নাম এই ডিভাইসে থাকে — আসল ফাইল কোথাও পাঠানো হয় না।
        </p>
      </div>
    </div>
  );
}
