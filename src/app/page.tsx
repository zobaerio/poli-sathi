"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth, localProfile, saveLocalProfile } from "@/lib/auth";
import { supabaseBrowser } from "@/lib/supabase/client";
import { bnNum, bnDateWithDay, bnDaysLeft, daysLeft, greetingBn, SEMESTERS } from "@/lib/bangla";
import { feeTypeLabel, type Deadline, type FeeDirectoryEntry, type Profile } from "@/lib/types";
import { INSTITUTES, DEPARTMENTS } from "@/lib/seed-data";
import { Icon, IconBadge } from "@/components/icons";
import { Sheet, Field, Empty, OfflineBanner, toast } from "@/components/ui";
import { ThemeToggle } from "@/components/nav";

/* Seed shapes are owned by another agent; normalize defensively. */
type InstOpt = { id: string; name: string; district: string };
const INST_OPTS: InstOpt[] = (INSTITUTES as unknown as Array<Record<string, unknown>>).map((r) => ({
  id: String(r.id ?? r.name_bn ?? r.name ?? ""),
  name: String(r.name_bn ?? r.name ?? ""),
  district: String(r.district ?? ""),
})).filter((r) => r.name);
const DEPT_OPTS: string[] = (DEPARTMENTS as unknown as Array<unknown>).map((d) =>
  typeof d === "string" ? d : String((d as Record<string, unknown>)?.name_bn ?? (d as Record<string, unknown>)?.name ?? "")
).filter(Boolean);

function loadLocal<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback; }
  catch { return fallback; }
}

const TILES = [
  { href: "/fee", label: "ফি সার্ভিস", icon: "wallet" },
  { href: "/exam", label: "পরীক্ষা", icon: "exam" },
  { href: "/gpa", label: "GPA হিসাব", icon: "calc" },
  { href: "/documents", label: "ডকুমেন্ট", icon: "folder" },
  { href: "/chat", label: "চ্যাট", icon: "chat" },
  { href: "/result", label: "রেজাল্ট", icon: "result" },
  { href: "/notices", label: "নোটিশ", icon: "notice" },
  { href: "/info", label: "তথ্য ভান্ডার", icon: "book" },
  { href: "/more", label: "আরও", icon: "grid" },
];

export default function HomePage() {
  const { configured, loading, userId, profile, refreshProfile } = useAuth();
  const [localProf, setLocalProf] = useState<Profile | null>(null);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [examCount, setExamCount] = useState(0);
  const [noticeCount, setNoticeCount] = useState(0);
  const [unread, setUnread] = useState(0);
  const [fees, setFees] = useState<FeeDirectoryEntry[]>([]);
  const [setupOpen, setSetupOpen] = useState(false);
  const [today, setToday] = useState("");

  const prof = profile ?? localProf;

  useEffect(() => {
    setToday(bnDateWithDay(new Date()));
    setLocalProf(localProfile());
  }, []);

  useEffect(() => {
    if (loading) return;
    let alive = true;
    (async () => {
      const sb = supabaseBrowser();
      // Deadlines + exams (personal)
      if (sb && userId) {
        const [d, e, n] = await Promise.all([
          sb.from("deadlines").select("*").eq("user_id", userId).order("due_date"),
          sb.from("exams").select("id", { count: "exact", head: true }).eq("user_id", userId),
          sb.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("read", false),
        ]);
        if (!alive) return;
        if (!d.error && d.data) setDeadlines(d.data as Deadline[]);
        else setDeadlines(loadLocal<Deadline[]>("ps-deadlines", []));
        setExamCount(e.count ?? loadLocal<unknown[]>("ps-exams", []).length);
        setUnread(n.count ?? 0);
      } else {
        if (!alive) return;
        setDeadlines(loadLocal<Deadline[]>("ps-deadlines", []));
        setExamCount(loadLocal<unknown[]>("ps-exams", []).length);
        setUnread(loadLocal<Array<{ read?: boolean }>>("ps-notifications", []).filter((x) => !x.read).length);
      }
      // Official notices count (public table; ০ when unconfigured)
      if (sb) {
        const { count } = await sb.from("official_notices")
          .select("id", { count: "exact", head: true }).eq("hidden", false);
        if (alive) setNoticeCount(count ?? 0);
      }
    })();
    return () => { alive = false; };
  }, [loading, userId]);

  // Verified fees for the student's own institute
  useEffect(() => {
    const sb = supabaseBrowser();
    if (!sb || !prof?.institute_name) { setFees([]); return; }
    let alive = true;
    (async () => {
      let q = sb.from("fee_directory").select("*").eq("status", "verified")
        .in("fee_type", ["registration", "form_fillup", "semester"]);
      q = prof.institute_id ? q.eq("institute_id", prof.institute_id) : q.eq("institute_name", prof.institute_name);
      const { data, error } = await q.order("fee_type");
      if (alive && !error && data) setFees(data as FeeDirectoryEntry[]);
    })();
    return () => { alive = false; };
  }, [prof?.institute_id, prof?.institute_name]);

  // First-run profile setup (once per browser session until completed/dismissed)
  useEffect(() => {
    if (loading || prof) return;
    try {
      if (!sessionStorage.getItem("ps-setup-dismissed")) setSetupOpen(true);
    } catch { /* ignore */ }
  }, [loading, prof]);

  const openDeadlines = useMemo(
    () => deadlines.filter((d) => !d.done).sort((a, b) => a.due_date.localeCompare(b.due_date)),
    [deadlines]
  );
  const nearest = openDeadlines[0] ?? null;
  const dueSoon = openDeadlines.filter((d) => daysLeft(d.due_date) <= 7);
  const ringDays = nearest ? daysLeft(nearest.due_date) : 0;
  const ringFrac = nearest ? Math.max(0.04, Math.min(1, ringDays / 30)) : 0;
  const R = 34, CIRC = 2 * Math.PI * R;

  const closeSetup = () => {
    setSetupOpen(false);
    try { sessionStorage.setItem("ps-setup-dismissed", "1"); } catch { /* ignore */ }
  };

  return (
    <div className="fadein">
      {!configured && <OfflineBanner />}

      {/* ---------- Hero ---------- */}
      <section className="hero">
        <div className="spread" style={{ alignItems: "flex-start" }}>
          <div>
            <div className="small" style={{ opacity: 0.9 }}>{today}</div>
            <h1 style={{ margin: "4px 0 2px", fontSize: 27, lineHeight: 1.25 }}>{greetingBn()}</h1>
            {prof ? (
              <div style={{ opacity: 0.95 }}>
                <div style={{ fontWeight: 700, fontSize: 18 }}>{prof.display_name}</div>
                <div className="small" style={{ opacity: 0.9 }}>
                  {prof.institute_name}
                  {prof.department ? ` • ${prof.department}` : ""}
                  {prof.semester ? ` • ${SEMESTERS[prof.semester - 1] ?? bnNum(prof.semester)} সেমিস্টার` : ""}
                </div>
              </div>
            ) : (
              <div className="small" style={{ opacity: 0.92, maxWidth: 300 }}>
                পলি সাথীতে স্বাগতম! প্রোফাইল সেট করলেই তোমার প্রতিষ্ঠানের ফি, ডেডলাইন আর নোটিশ সাজিয়ে দেখাব।
              </div>
            )}
          </div>
          <div className="row" style={{ gap: 8 }}>
            <Link href="/notifications" aria-label="নোটিফিকেশন" className="glass"
              style={{ width: 44, height: 44, borderRadius: 15, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
              <Icon name="bell" size={21} />
              {unread > 0 && (
                <span style={{ position: "absolute", top: -5, right: -5, background: "#f43f5e", color: "#fff", borderRadius: 999, minWidth: 20, height: 20, fontSize: 12, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 5px" }}>
                  {bnNum(unread)}
                </span>
              )}
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <div className="glass" style={{ marginTop: 16, padding: 14 }}>
          {nearest ? (
            <div className="row" style={{ gap: 14 }}>
              <div style={{ position: "relative", width: 84, height: 84, flex: "none" }}>
                <svg width="84" height="84" viewBox="0 0 84 84">
                  <circle cx="42" cy="42" r={R} fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="8" />
                  <circle cx="42" cy="42" r={R} fill="none"
                    stroke={ringDays <= 1 ? "#fda4af" : ringDays <= 7 ? "#fcd34d" : "#5eead4"}
                    strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - ringFrac)}
                    transform="rotate(-90 42 42)" />
                </svg>
                <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontSize: 22, fontWeight: 800, lineHeight: 1 }}>{bnNum(Math.max(0, ringDays))}</span>
                  <span style={{ fontSize: 11, opacity: 0.9 }}>দিন বাকি</span>
                </div>
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="small" style={{ opacity: 0.85 }}>সবচেয়ে কাছের ডেডলাইন</div>
                <div style={{ fontWeight: 800, fontSize: 18, lineHeight: 1.3 }}>{nearest.title}</div>
                <div className="small" style={{ opacity: 0.92 }}>{bnDaysLeft(nearest.due_date)}</div>
                <Link href="/deadlines" className="chip" style={{ marginTop: 8, background: "rgba(255,255,255,.2)", color: "#fff", borderColor: "rgba(255,255,255,.35)" }}>
                  সব ডেডলাইন দেখো <Icon name="chev" size={13} />
                </Link>
              </div>
            </div>
          ) : (
            <div className="spread">
              <div>
                <div style={{ fontWeight: 800, fontSize: 17 }}>কোনো ডেডলাইন সেট করা নেই</div>
                <div className="small" style={{ opacity: 0.9 }}>ফি, ফর্ম ফিলাপ বা পরীক্ষার তারিখ যোগ করলেই এখানে কাউন্টডাউন দেখবে।</div>
              </div>
              <Link href="/deadlines" className="btn btn-sm" style={{ background: "#fff", color: "#0b6e5d", boxShadow: "none", flex: "none" }}>
                <Icon name="plus" size={16} /> রিমাইন্ডার
              </Link>
            </div>
          )}
        </div>

        {!prof && (
          <button className="btn" style={{ marginTop: 14, width: "100%", background: "linear-gradient(135deg,#f59e0b,#ea580c)" }}
            onClick={() => setSetupOpen(true)}>
            <Icon name="user" size={19} /> প্রোফাইল সেট করো
          </button>
        )}
      </section>

      {/* ---------- Stat chips ---------- */}
      <div className="grid3" style={{ marginTop: 14 }}>
        {[
          { href: "/deadlines", label: "চলমান ডেডলাইন", value: openDeadlines.length, icon: "calendar" },
          { href: "/notices", label: "অফিসিয়াল নোটিশ", value: noticeCount, icon: "notice" },
          { href: "/exam", label: "পরীক্ষা রুটিন", value: examCount, icon: "exam" },
        ].map((s, i) => (
          <Link key={s.href} href={s.href} className="card" style={{ textAlign: "center", padding: "14px 6px" }}>
            <IconBadge name={s.icon} i={i + 2} size={42} />
            <div style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.1 }}>{bnNum(s.value)}</div>
            <div className="small muted">{s.label}</div>
          </Link>
        ))}
      </div>

      {/* ---------- Quick tiles ---------- */}
      <h2 className="section-title">দ্রুত সেবা</h2>
      <div className="grid3">
        {TILES.map((t, i) => (
          <Link key={t.href} href={t.href} className="tile">
            <IconBadge name={t.icon} i={i} />
            <div style={{ fontWeight: 700, fontSize: 14.5 }}>{t.label}</div>
          </Link>
        ))}
      </div>

      {/* ---------- Institute fees ---------- */}
      <h2 className="section-title">আমার প্রতিষ্ঠানের ফি</h2>
      <div className="card">
        {prof?.institute_name && <div className="small muted" style={{ marginBottom: 10 }}>{prof.institute_name}</div>}
        {fees.length > 0 ? (
          <>
            <div className="grid3">
              {fees.map((f) => (
                <div key={f.id} style={{ textAlign: "center", background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 16, padding: "12px 4px" }}>
                  <div style={{ fontSize: 21, fontWeight: 800, color: "var(--teal)" }}>৳{bnNum(f.amount.toLocaleString("en-IN"))}</div>
                  <div className="small muted">{feeTypeLabel(f.fee_type)}{f.semester ? ` • ${SEMESTERS[f.semester - 1] ?? bnNum(f.semester)} সেমি.` : ""}</div>
                </div>
              ))}
            </div>
            <div className="small muted" style={{ marginTop: 10 }}>
              যাচাই করা ফি। আমাদের মাধ্যমে জমা দিলে মাত্র ৳২০ সার্ভিস চার্জ যোগ হবে।
            </div>
            <Link href="/fee" className="btn" style={{ width: "100%", marginTop: 12 }}>
              <Icon name="wallet" size={19} /> ফি জমা দাও
            </Link>
          </>
        ) : (
          <>
            <Empty icon="wallet" title="এখনো ফি যোগ হয়নি"
              sub={prof ? "তোমার প্রতিষ্ঠানের যাচাই করা ফি এখনো আমাদের কাছে নেই। তুমি জানলে যোগ করে দাও — যাচাইয়ের পর সবার জন্য দেখানো হবে।" : "প্রোফাইলে প্রতিষ্ঠান সেট করলে এখানে সেই প্রতিষ্ঠানের যাচাই করা ফি দেখবে।"} />
            <Link href="/fee" className="btn btn-ghost" style={{ width: "100%", marginTop: 12 }}>
              <Icon name="plus" size={17} /> ফি যোগ করো / ফি সার্ভিস দেখো
            </Link>
          </>
        )}
      </div>

      {/* ---------- Due soon ---------- */}
      {dueSoon.length > 0 && (
        <>
          <h2 className="section-title">শীঘ্রই শেষ হচ্ছে</h2>
          <div style={{ display: "grid", gap: 10 }}>
            {dueSoon.map((d) => {
              const left = daysLeft(d.due_date);
              return (
                <Link key={d.id} href="/deadlines" className="card spread" style={{ padding: "13px 16px" }}>
                  <div className="row" style={{ minWidth: 0 }}>
                    <span style={{ color: left <= 1 ? "var(--danger)" : "#d97706" }}><Icon name="clock" size={22} /></span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700 }}>{d.title}</div>
                      <div className="small muted">{bnDateWithDay(d.due_date)}</div>
                    </div>
                  </div>
                  <span className={`chip ${left <= 1 ? "chip-red" : "chip-amber"}`}>{bnDaysLeft(d.due_date)}</span>
                </Link>
              );
            })}
          </div>
        </>
      )}

      {setupOpen && (
        <ProfileSetupSheet
          onClose={closeSetup}
          onSaved={async () => { setLocalProf(localProfile()); await refreshProfile(); closeSetup(); }}
        />
      )}
    </div>
  );
}

function ProfileSetupSheet({ onClose, onSaved }: { onClose: () => void; onSaved: () => Promise<void> }) {
  const { userId } = useAuth();
  const [name, setName] = useState("");
  const [instId, setInstId] = useState("");
  const [instCustom, setInstCustom] = useState("");
  const [dept, setDept] = useState("");
  const [deptCustom, setDeptCustom] = useState("");
  const [semester, setSemester] = useState(1);
  const [shift, setShift] = useState("১ম শিফট");
  const [group, setGroup] = useState("");
  const [roll, setRoll] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const institute = instId === "__custom" ? instCustom.trim()
      : INST_OPTS.find((i) => i.id === instId)?.name ?? "";
    const department = dept === "__custom" ? deptCustom.trim() : dept;
    if (!name.trim()) { toast("তোমার নাম লেখো"); return; }
    if (!institute) { toast("প্রতিষ্ঠান বেছে নাও বা নাম লেখো"); return; }
    setBusy(true);
    const base: Profile = {
      id: userId ?? "local",
      display_name: name.trim(),
      institute_id: instId && instId !== "__custom" ? instId : null,
      institute_name: institute,
      department,
      semester,
      shift,
      group_name: group.trim(),
      roll: roll.trim() || null,
      phone: null,
      show_in_directory: false,
      created_at: new Date().toISOString(),
    };
    const sb = supabaseBrowser();
    if (sb && userId) {
      const { error } = await sb.from("profiles").upsert(base);
      if (error) { saveLocalProfile(base); toast("সার্ভারে সেভ হয়নি — এই ডিভাইসে সেভ হয়েছে"); }
      else toast("প্রোফাইল সেভ হয়েছে ✓");
    } else {
      saveLocalProfile(base);
      toast(sb ? "এই ডিভাইসে সেভ হয়েছে — লগইন করলে সব ডিভাইসে পাবে" : "প্রোফাইল সেভ হয়েছে ✓");
    }
    setBusy(false);
    await onSaved();
  };

  return (
    <Sheet title="প্রোফাইল সেট করো" onClose={onClose}>
      <Field label="তোমার নাম *">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="যেমন: মোঃ রাকিব হাসান" />
      </Field>
      <Field label="প্রতিষ্ঠান *">
        <select value={instId} onChange={(e) => setInstId(e.target.value)}>
          <option value="">— প্রতিষ্ঠান বেছে নাও —</option>
          {INST_OPTS.map((i) => (
            <option key={i.id} value={i.id}>{i.name}{i.district ? ` (${i.district})` : ""}</option>
          ))}
          <option value="__custom">আমার প্রতিষ্ঠান তালিকায় নেই (বেসরকারি/অন্যান্য)</option>
        </select>
      </Field>
      {instId === "__custom" && (
        <Field label="প্রতিষ্ঠানের নাম লেখো *">
          <input value={instCustom} onChange={(e) => setInstCustom(e.target.value)} placeholder="প্রতিষ্ঠানের পুরো নাম" />
        </Field>
      )}
      <Field label="ডিপার্টমেন্ট">
        <select value={dept} onChange={(e) => setDept(e.target.value)}>
          <option value="">— ডিপার্টমেন্ট বেছে নাও —</option>
          {DEPT_OPTS.map((d) => <option key={d} value={d}>{d}</option>)}
          <option value="__custom">অন্যান্য (নিজে লেখো)</option>
        </select>
      </Field>
      {dept === "__custom" && (
        <Field label="ডিপার্টমেন্টের নাম">
          <input value={deptCustom} onChange={(e) => setDeptCustom(e.target.value)} placeholder="ডিপার্টমেন্টের নাম" />
        </Field>
      )}
      <div className="grid2">
        <Field label="সেমিস্টার">
          <select value={semester} onChange={(e) => setSemester(Number(e.target.value))}>
            {SEMESTERS.map((s, i) => <option key={s} value={i + 1}>{s} সেমিস্টার</option>)}
          </select>
        </Field>
        <Field label="শিফট">
          <select value={shift} onChange={(e) => setShift(e.target.value)}>
            <option>১ম শিফট</option><option>২য় শিফট</option>
          </select>
        </Field>
      </div>
      <div className="grid2">
        <Field label="গ্রুপ (যদি থাকে)">
          <input value={group} onChange={(e) => setGroup(e.target.value)} placeholder="যেমন: A" />
        </Field>
        <Field label="রোল (ঐচ্ছিক)">
          <input value={roll} onChange={(e) => setRoll(e.target.value)} inputMode="numeric" placeholder="রোল নম্বর" />
        </Field>
      </div>
      <div className="small muted" style={{ marginBottom: 14 }}>রোল কখনো অন্য ছাত্রদের দেখানো হয় না।</div>
      <button className="btn" style={{ width: "100%" }} disabled={busy} onClick={save}>
        {busy ? "সেভ হচ্ছে…" : "সেভ করো"}
      </button>
    </Sheet>
  );
}
