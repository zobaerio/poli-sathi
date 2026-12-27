"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth, localProfile, saveLocalProfile } from "@/lib/auth";
import { supabaseBrowser } from "@/lib/supabase/client";
import { SEMESTERS } from "@/lib/bangla";
import type { Profile } from "@/lib/types";
import { INSTITUTES, DEPARTMENTS } from "@/lib/seed-data";
import { Icon } from "@/components/icons";
import { Field, Loading, Toggle, toast } from "@/components/ui";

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

export default function ProfilePage() {
  const { configured, loading, userId, email, profile, refreshProfile } = useAuth();
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [name, setName] = useState("");
  const [instId, setInstId] = useState("");
  const [instCustom, setInstCustom] = useState("");
  const [dept, setDept] = useState("");
  const [deptCustom, setDeptCustom] = useState("");
  const [semester, setSemester] = useState(1);
  const [shift, setShift] = useState("১ম শিফট");
  const [group, setGroup] = useState("");
  const [roll, setRoll] = useState("");
  const [phone, setPhone] = useState("");
  const [inDirectory, setInDirectory] = useState(false);
  const [busy, setBusy] = useState(false);

  const prof = profile ?? (hydrated ? localProfile() : null);

  useEffect(() => {
    if (loading || hydrated) return;
    const p = profile ?? localProfile();
    if (p) {
      setName(p.display_name ?? "");
      if (p.institute_id && INST_OPTS.some((i) => i.id === p.institute_id)) {
        setInstId(p.institute_id);
      } else if (p.institute_name) {
        const match = INST_OPTS.find((i) => i.name === p.institute_name);
        if (match) setInstId(match.id);
        else { setInstId("__custom"); setInstCustom(p.institute_name); }
      }
      if (p.department && DEPT_OPTS.includes(p.department)) setDept(p.department);
      else if (p.department) { setDept("__custom"); setDeptCustom(p.department); }
      setSemester(p.semester || 1);
      setShift(p.shift || "১ম শিফট");
      setGroup(p.group_name ?? "");
      setRoll(p.roll ?? "");
      setPhone(p.phone ?? "");
      setInDirectory(Boolean(p.show_in_directory));
    }
    setHydrated(true);
  }, [loading, profile, hydrated]);

  const save = async () => {
    const institute = instId === "__custom" ? instCustom.trim()
      : INST_OPTS.find((i) => i.id === instId)?.name ?? "";
    const department = dept === "__custom" ? deptCustom.trim() : dept;
    if (!name.trim()) { toast("তোমার নাম লেখো"); return; }
    if (!institute) { toast("প্রতিষ্ঠান বেছে নাও বা নাম লেখো"); return; }
    setBusy(true);
    const base: Profile = {
      id: userId ?? prof?.id ?? "local",
      display_name: name.trim(),
      institute_id: instId && instId !== "__custom" ? instId : null,
      institute_name: institute,
      department,
      semester,
      shift,
      group_name: group.trim(),
      roll: roll.trim() || null,
      phone: phone.trim() || null,
      show_in_directory: inDirectory,
      created_at: prof?.created_at ?? new Date().toISOString(),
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
    await refreshProfile();
    setBusy(false);
  };

  const logout = async () => {
    const sb = supabaseBrowser();
    if (sb) await sb.auth.signOut();
    await refreshProfile();
    toast("লগআউট হয়েছে");
    router.push("/");
  };

  if (loading || !hydrated) return <div className="fadein"><Loading /></div>;

  return (
    <div className="fadein">
      <h1 className="h-title" style={{ margin: "6px 0 4px" }}>আমার প্রোফাইল</h1>
      <p className="muted small" style={{ marginTop: 0 }}>
        {userId
          ? `লগইন করা আছে${email ? ` — ${email}` : ""}। তথ্য তোমার অ্যাকাউন্টে সেভ থাকে।`
          : configured
            ? "লগইন করা নেই — তথ্য শুধু এই ডিভাইসে সেভ থাকবে।"
            : "সার্ভার সংযোগ চালু হয়নি — তথ্য শুধু এই ডিভাইসে সেভ থাকবে।"}
      </p>

      <section className="hero" style={{ marginBottom: 16 }}>
        <div className="row" style={{ gap: 14 }}>
          <span className="glass" style={{ width: 58, height: 58, borderRadius: 19, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flex: "none" }}>
            <Icon name="cap" size={30} />
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 20 }}>{name.trim() || "তোমার নাম"}</div>
            <div className="small" style={{ opacity: 0.92 }}>
              {(instId === "__custom" ? instCustom : INST_OPTS.find((i) => i.id === instId)?.name) || "প্রতিষ্ঠান সেট করা নেই"}
              {(dept === "__custom" ? deptCustom : dept) ? ` • ${dept === "__custom" ? deptCustom : dept}` : ""}
              {` • ${SEMESTERS[semester - 1]} সেমিস্টার`}
            </div>
          </div>
        </div>
      </section>

      <div className="card">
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
        <Field label="মোবাইল নম্বর (ঐচ্ছিক)">
          <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" placeholder="01XXXXXXXXX" />
        </Field>
        <div className="small muted" style={{ marginBottom: 6 }}>
          রোল আর মোবাইল নম্বর কখনো অন্য ছাত্রদের দেখানো হয় না — ফি সার্ভিসে অর্ডারের সময় কাজে লাগতে পারে বলে রাখা।
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="spread">
          <div style={{ flex: 1, paddingRight: 12 }}>
            <div style={{ fontWeight: 700 }}>ছাত্র ডিরেক্টরিতে আমার নাম দেখাও</div>
            <div className="small muted">
              চালু করলে অন্য ছাত্ররা চ্যাটে তোমার নাম, প্রতিষ্ঠান, ডিপার্টমেন্ট আর সেমিস্টার দেখতে পাবে —
              যাতে একই প্রতিষ্ঠানের বন্ধু খুঁজে পাওয়া সহজ হয়। <b>ফোন নম্বর ও রোল কখনোই দেখানো হবে না।</b>
              যেকোনো সময় বন্ধ করে দিতে পারবে।
            </div>
            {!userId && (
              <div className="small" style={{ marginTop: 6, color: "#b45309", fontWeight: 600 }}>
                ডিরেক্টরিতে দেখাতে হলে লগইন করা লাগবে — এখন চালু করলে পছন্দটা সেভ থাকবে।
              </div>
            )}
          </div>
          <Toggle on={inDirectory} onChange={setInDirectory} label="ছাত্র ডিরেক্টরিতে দেখাও" />
        </div>
      </div>

      <button className="btn" style={{ width: "100%", marginTop: 16 }} disabled={busy} onClick={save}>
        <Icon name="check" size={18} /> {busy ? "সেভ হচ্ছে…" : "প্রোফাইল সেভ করো"}
      </button>

      {configured && (userId ? (
        <button className="btn btn-ghost" style={{ width: "100%", marginTop: 10, color: "var(--danger)" }} onClick={logout}>
          লগআউট করো
        </button>
      ) : (
        <Link href="/login" className="btn btn-ghost" style={{ width: "100%", marginTop: 10 }}>
          লগইন করো
        </Link>
      ))}
    </div>
  );
}
