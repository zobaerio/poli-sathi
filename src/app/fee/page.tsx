"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { bnDate, bnMoney, bnNum, SEMESTERS } from "@/lib/bangla";
import { FEE_TYPES, feeTypeLabel, type FeeDirectoryEntry, type FeeOrder, type FeeServiceConfig } from "@/lib/types";
import { INSTITUTES, DEPARTMENTS } from "@/lib/seed-data";
import { Icon, IconBadge } from "@/components/icons";
import { Empty, Field, Loading, Sheet, toast } from "@/components/ui";

/* Seed shapes are owned by another agent; normalize defensively. */
type InstOpt = { id: string; name: string; district: string; division: string };
const INST_OPTS: InstOpt[] = (INSTITUTES as unknown as Array<Record<string, unknown>>).map((r) => ({
  id: String(r.id ?? r.name_bn ?? r.name ?? ""),
  name: String(r.name_bn ?? r.name ?? ""),
  district: String(r.district ?? ""),
  division: String(r.division ?? ""),
})).filter((r) => r.name);
const DEPT_OPTS: string[] = (DEPARTMENTS as unknown as Array<unknown>).map((d) =>
  typeof d === "string" ? d : String((d as Record<string, unknown>)?.name_bn ?? (d as Record<string, unknown>)?.name ?? ""),
).filter(Boolean);
const DIVISIONS = Array.from(new Set(INST_OPTS.map((i) => i.division).filter(Boolean)));
const divisionOf = (instituteName: string) =>
  INST_OPTS.find((i) => i.name === instituteName)?.division ?? "";

type MyOrder = FeeOrder & { receipt_url: string | null };
type BoardData = {
  configured: boolean;
  config: FeeServiceConfig;
  directory: FeeDirectoryEntry[];
  my_orders: MyOrder[];
};

const STATUS_META: Record<string, { label: string; chip: string }> = {
  verifying: { label: "যাচাই চলছে", chip: "chip-amber" },
  received: { label: "টাকা পেয়েছি", chip: "chip-blue" },
  paid: { label: "ফি দেওয়া হয়েছে", chip: "chip-green" },
  cancelled_refund: { label: "বাতিল / রিফান্ড", chip: "chip-red" },
};

export default function FeePage() {
  const { userId, profile, loading: authLoading } = useAuth();
  const [data, setData] = useState<BoardData | null>(null);
  const [loadError, setLoadError] = useState("");
  const [confirmed, setConfirmed] = useState<MyOrder | null>(null);
  const orderRef = useRef<HTMLDivElement>(null);

  // Board filters
  const [search, setSearch] = useState("");
  const [division, setDivision] = useState("");
  const [boardFeeType, setBoardFeeType] = useState("");
  const [boardSemester, setBoardSemester] = useState("");

  // Add-fee form
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({ institute: "", instituteCustom: "", fee_type: "semester", semester: "", session: "", amount: "", source_url: "" });
  const [addBusy, setAddBusy] = useState(false);

  // Order form
  const [form, setForm] = useState({
    student_name: "", roll: "", registration: "", phone: "",
    institute: "", instituteCustom: "", department: "", departmentCustom: "",
    semester: "", shift: "", group_name: "", fee_type: "semester",
    fee_amount: "", payment_method: "bkash", sender_number: "", trx_id: "", note: "",
  });
  const [directoryEntryId, setDirectoryEntryId] = useState("");
  const [sameNumber, setSameNumber] = useState(true);
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [orderBusy, setOrderBusy] = useState(false);
  const [orderError, setOrderError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/fee/order", { cache: "no-store" });
      const j = (await res.json()) as BoardData;
      setData(j);
    } catch {
      setLoadError("তথ্য লোড করা গেল না। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করো।");
    }
  }, []);

  useEffect(() => { load(); }, [load, userId]);

  // Prefill from profile once.
  const prefilled = useRef(false);
  useEffect(() => {
    if (!profile || prefilled.current) return;
    prefilled.current = true;
    setForm((f) => ({
      ...f,
      student_name: f.student_name || profile.display_name || "",
      roll: f.roll || profile.roll || "",
      phone: f.phone || profile.phone || "",
      institute: f.institute || INST_OPTS.find((i) => i.name === profile.institute_name)?.id
        || (profile.institute_name ? "__private" : ""),
      instituteCustom: INST_OPTS.some((i) => i.name === profile.institute_name) ? f.instituteCustom : profile.institute_name || "",
      department: f.department || (DEPT_OPTS.includes(profile.department) ? profile.department : ""),
      departmentCustom: DEPT_OPTS.includes(profile.department) ? f.departmentCustom : profile.department || "",
      semester: f.semester || (profile.semester ? String(profile.semester) : ""),
      shift: f.shift || profile.shift || "",
      group_name: f.group_name || profile.group_name || "",
    }));
  }, [profile]);

  const config = data?.config;
  const active = Boolean(config?.active);
  const charge = config?.service_charge ?? 20;
  const directory = useMemo(() => data?.directory ?? [], [data]);

  const myInstituteFees = useMemo(() => {
    if (!profile?.institute_name) return [];
    return directory.filter((e) => e.institute_name === profile.institute_name);
  }, [directory, profile?.institute_name]);

  const boardRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return directory
      .filter((e) => !q || e.institute_name.toLowerCase().includes(q))
      .filter((e) => !division || divisionOf(e.institute_name) === division)
      .filter((e) => !boardFeeType || e.fee_type === boardFeeType)
      .filter((e) => !boardSemester || e.semester === Number(boardSemester))
      .sort((a, b) => (boardFeeType ? a.amount - b.amount : a.institute_name.localeCompare(b.institute_name)));
  }, [directory, search, division, boardFeeType, boardSemester]);

  const instituteNameOf = (id: string, custom: string) =>
    id === "__private" ? custom.trim() : INST_OPTS.find((i) => i.id === id)?.name ?? "";

  // Auto-match verified directory amount for the order form.
  const matchedEntry = useMemo(() => {
    const name = instituteNameOf(form.institute, form.instituteCustom);
    if (!name || !form.fee_type) return null;
    const sem = form.semester ? Number(form.semester) : null;
    return (
      directory.find((e) => e.institute_name === name && e.fee_type === form.fee_type && e.semester === sem) ??
      directory.find((e) => e.institute_name === name && e.fee_type === form.fee_type && e.semester === null) ??
      null
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [directory, form.institute, form.instituteCustom, form.fee_type, form.semester]);

  useEffect(() => {
    if (matchedEntry) {
      setDirectoryEntryId(matchedEntry.id);
      setForm((f) => ({ ...f, fee_amount: String(matchedEntry.amount) }));
    } else {
      setDirectoryEntryId("");
    }
  }, [matchedEntry]);

  const feeAmountNum = Number(form.fee_amount) || 0;
  const total = feeAmountNum > 0 ? feeAmountNum + charge : 0;
  const payNumber = form.payment_method === "bkash" ? config?.bkash_number : config?.nagad_number;

  const prefillOrder = (entry: FeeDirectoryEntry) => {
    const inst = INST_OPTS.find((i) => i.name === entry.institute_name);
    setForm((f) => ({
      ...f,
      institute: inst?.id ?? "__private",
      instituteCustom: inst ? f.instituteCustom : entry.institute_name,
      fee_type: entry.fee_type,
      semester: entry.semester ? String(entry.semester) : f.semester,
      fee_amount: String(entry.amount),
    }));
    setDirectoryEntryId(entry.id);
    orderRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    toast("অর্ডার ফর্মে তথ্য বসানো হয়েছে — বাকিটা পূরণ করো");
  };

  const submitAddFee = async () => {
    const name = instituteNameOf(addForm.institute, addForm.instituteCustom);
    if (!name) return toast("প্রতিষ্ঠান বেছে নাও");
    if (!addForm.amount || Number(addForm.amount) <= 0) return toast("ফির পরিমাণ দাও");
    setAddBusy(true);
    try {
      const res = await fetch("/api/fee/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "fee-submission",
          institute_id: addForm.institute !== "__private" ? addForm.institute : null,
          institute_name: name,
          fee_type: addForm.fee_type,
          semester: addForm.semester ? Number(addForm.semester) : null,
          session: addForm.session || null,
          amount: Number(addForm.amount),
          source_url: addForm.source_url || null,
        }),
      });
      const j = await res.json();
      if (!res.ok) return toast(j.error ?? "জমা দেওয়া গেল না");
      toast(j.message ?? "জমা হয়েছে");
      setAddOpen(false);
      setAddForm({ institute: "", instituteCustom: "", fee_type: "semester", semester: "", session: "", amount: "", source_url: "" });
    } catch {
      toast("ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করো");
    } finally {
      setAddBusy(false);
    }
  };

  const submitOrder = async () => {
    setOrderError("");
    const name = instituteNameOf(form.institute, form.instituteCustom);
    const dept = form.department === "__other" ? form.departmentCustom.trim() : form.department;
    if (!userId) return setOrderError("আগে লগইন করো, তারপর অর্ডার করো।");
    if (!form.student_name.trim()) return setOrderError("তোমার নাম দাও।");
    if (!form.roll.trim()) return setOrderError("রোল নম্বর দাও।");
    if (!form.semester) return setOrderError("সেমিস্টার বেছে নাও।");
    if (!name) return setOrderError("প্রতিষ্ঠান বেছে নাও।");
    if (!dept) return setOrderError("ডিপার্টমেন্ট দাও।");
    if (feeAmountNum <= 0) return setOrderError("ফির পরিমাণ দাও।");
    if (!payNumber) return setOrderError("এই মাধ্যমে পেমেন্ট এখন পাওয়া যাচ্ছে না। অন্য মাধ্যম বেছে নাও।");
    if (!/^01[3-9]\d{8}$/.test(form.sender_number.replace(/[\s-]/g, ""))) return setOrderError("যে নম্বর থেকে টাকা পাঠিয়েছো সেটি ঠিক নয় (১১ সংখ্যার নম্বর দাও)।");
    const contactNumber = sameNumber ? form.sender_number : form.phone;
    if (!/^01[3-9]\d{8}$/.test(contactNumber.replace(/[\s-]/g, ""))) return setOrderError("যে নম্বরে মেসেজ/নোটিফিকেশন পেতে চাও সেটি ঠিক নয় (১১ সংখ্যার নম্বর দাও)।");
    if (!/^[A-Za-z0-9]{6,30}$/.test(form.trx_id.trim())) return setOrderError("TrxID ঠিকমতো দাও (পেমেন্টের মেসেজে থাকে)।");

    const fd = new FormData();
    fd.set("student_name", form.student_name.trim());
    fd.set("roll", form.roll.trim());
    fd.set("registration", form.registration.trim());
    fd.set("phone", contactNumber.trim());
    fd.set("contact_number", contactNumber.trim());
    fd.set("institute_name", name);
    fd.set("department", dept);
    fd.set("semester", form.semester);
    fd.set("shift", form.shift);
    fd.set("group_name", form.group_name);
    fd.set("fee_type", form.fee_type);
    fd.set("fee_amount", String(feeAmountNum));
    fd.set("directory_entry_id", directoryEntryId);
    fd.set("payment_method", form.payment_method);
    fd.set("sender_number", form.sender_number.trim());
    fd.set("trx_id", form.trx_id.trim());
    fd.set("note", form.note.trim());
    if (screenshot) fd.set("screenshot", screenshot);

    setOrderBusy(true);
    try {
      const res = await fetch("/api/fee/order", { method: "POST", body: fd });
      const j = await res.json();
      if (!res.ok) return setOrderError(j.error ?? "অর্ডার করা গেল না। আবার চেষ্টা করো।");
      setConfirmed(j.order as MyOrder);
      setScreenshot(null);
      setForm((f) => ({ ...f, trx_id: "", sender_number: "", note: "" }));
      load();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setOrderError("ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করো।");
    } finally {
      setOrderBusy(false);
    }
  };

  const copyNumber = async (n: string) => {
    try { await navigator.clipboard.writeText(n); toast("নম্বর কপি হয়েছে"); }
    catch { toast(n); }
  };

  if (!data && !loadError) return <Loading text="ফি সার্ভিস লোড হচ্ছে…" />;

  return (
    <div className="fadein">
      {/* Hero */}
      <div className="hero">
        <div className="row" style={{ gap: 14 }}>
          <span className="glass" style={{ width: 56, height: 56, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
            <Icon name="wallet" size={30} />
          </span>
          <div>
            <h1 className="h-title" style={{ color: "#fff" }}>ফি সার্ভিস</h1>
            <div className="small" style={{ opacity: 0.92 }}>
              বাসা থেকে বিকাশ/নগদে টাকা পাঠাও, আমরা তোমার প্রতিষ্ঠানের ফি পরিশোধ করে রসিদ পাঠিয়ে দেব।
            </div>
          </div>
        </div>
        <div className="row" style={{ marginTop: 16, flexWrap: "wrap" }}>
          <span className="chip" style={{ background: "rgba(255,255,255,.18)", color: "#fff", borderColor: "transparent" }}>
            সার্ভিস চার্জ মাত্র {bnMoney(charge)}
          </span>
          <span className="chip" style={{ background: "rgba(255,255,255,.18)", color: "#fff", borderColor: "transparent" }}>
            {active ? "সার্ভিস চালু আছে" : "সার্ভিস শীঘ্রই চালু হচ্ছে"}
          </span>
        </div>
      </div>

      {loadError && (
        <div className="card" style={{ marginTop: 14, borderColor: "#fecaca" }}>
          <div className="small">{loadError}</div>
          <button className="btn btn-ghost btn-sm" style={{ marginTop: 10 }} onClick={load}>আবার চেষ্টা করো</button>
        </div>
      )}

      {confirmed && (
        <div className="card" style={{ marginTop: 14, borderColor: "#a7f3d0", textAlign: "center" }}>
          <div style={{ color: "var(--ok)", display: "flex", justifyContent: "center" }}><Icon name="check" size={44} /></div>
          <div style={{ fontWeight: 800, fontSize: 19, marginTop: 6 }}>অর্ডার পেয়েছি!</div>
          <div className="small muted" style={{ marginTop: 4 }}>
            তোমার অর্ডার কোড — এটি যত্নে রাখো। পেমেন্ট যাচাই শেষে ফি পরিশোধ করে রসিদ এখানেই দেওয়া হবে।
          </div>
          <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: 1, marginTop: 10 }}>{confirmed.order_code}</div>
          <div className="small" style={{ marginTop: 6 }}>
            {feeTypeLabel(confirmed.fee_type)} · মোট {bnMoney(confirmed.total)} (ফি {bnMoney(confirmed.fee_amount)} + চার্জ {bnMoney(confirmed.service_charge)})
          </div>
          <button className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} onClick={() => setConfirmed(null)}>ঠিক আছে</button>
        </div>
      )}

      {!active && (
        <div className="card" style={{ marginTop: 14, textAlign: "center", padding: 24 }}>
          <div style={{ color: "var(--amber)", display: "flex", justifyContent: "center" }}><Icon name="clock" size={44} /></div>
          <div style={{ fontWeight: 800, fontSize: 19, marginTop: 8 }}>সার্ভিস শীঘ্রই চালু হচ্ছে</div>
          <div className="small muted" style={{ marginTop: 6 }}>
            এখনো অর্ডার নেওয়া শুরু হয়নি। চালু হলেই এখানে পেমেন্টের নম্বরসহ অর্ডার করার ব্যবস্থা পেয়ে যাবে।
            ততদিন নিচে প্রতিষ্ঠানগুলোর যাচাই করা ফি দেখতে পারো।
          </div>
        </div>
      )}

      {/* How it works */}
      <h2 className="section-title">কীভাবে কাজ করে</h2>
      <div className="grid3">
        {[
          { icon: "form", title: "১. ফর্ম পূরণ করো", sub: "নাম, রোল, প্রতিষ্ঠান আর কোন ফি — ঠিকমতো দাও" },
          { icon: "wallet", title: "২. টাকা পাঠাও", sub: `ফি + ${bnMoney(charge)} চার্জ বিকাশ/নগদে পাঠিয়ে TrxID ও স্ক্রিনশট দাও` },
          { icon: "result", title: "৩. রসিদ নাও", sub: "আমরা ফি পরিশোধ করে রসিদ অ্যাপেই পাঠিয়ে দেব" },
        ].map((s, i) => (
          <div key={s.title} className="card" style={{ textAlign: "center", padding: 14 }}>
            <IconBadge name={s.icon} i={i + 1} size={48} />
            <div style={{ fontWeight: 700, fontSize: 14.5 }}>{s.title}</div>
            <div className="small muted" style={{ marginTop: 4 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Terms */}
      <div className="card" style={{ marginTop: 14 }}>
        <div style={{ fontWeight: 800, marginBottom: 8 }}>শর্তাবলি — অর্ডারের আগে পড়ে নাও</div>
        <ul className="small" style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 6 }}>
          <li>সার্ভিস চার্জ <b>{bnMoney(charge)}</b> — ফির টাকার সঙ্গে যোগ হবে। এর বাইরে আর কোনো লুকানো খরচ নেই।</li>
          <li>পেমেন্ট যাচাইয়ের পর সাধারণত <b>এক কর্মদিবসের মধ্যে</b> ফি পরিশোধ করা হয়। প্রতিষ্ঠানের সিস্টেম বন্ধ থাকলে কিছুটা দেরি হতে পারে — অবস্থা অ্যাপেই জানানো হবে।</li>
          <li>নাম, রোল, রেজিস্ট্রেশন, প্রতিষ্ঠান ও সেমিস্টার <b>সঠিকভাবে দেওয়ার দায়িত্ব তোমার</b>। ভুল তথ্যের কারণে ফি ভুল জায়গায় গেলে আমরা দায়ী থাকব না।</li>
          <li>কোনো কারণে ফি পরিশোধ করা <b>সম্ভব না হলে পুরো টাকা ফেরত</b> দেওয়া হবে (সার্ভিস চার্জসহ)।</li>
          <li>ফি পরিশোধের পর <b>রসিদ অ্যাপে ডাউনলোড</b> করতে পারবে। রসিদ পাওয়ার আগ পর্যন্ত অর্ডার কোডটি যত্নে রাখো।</li>
        </ul>
      </div>

      {/* My institute fees */}
      {profile?.institute_name && (
        <>
          <h2 className="section-title">আমার প্রতিষ্ঠানের ফি</h2>
          <div className="small muted" style={{ marginBottom: 10 }}>{profile.institute_name}</div>
          {myInstituteFees.length === 0 ? (
            <Empty icon="wallet" title="এই প্রতিষ্ঠানের যাচাই করা ফি এখনো নেই"
              sub="তুমি ফির তথ্য জানলে নিচে যোগ করে দাও — যাচাইয়ের পর সবার জন্য দেখা যাবে।" />
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {myInstituteFees.map((e, i) => (
                <FeeCard key={e.id} entry={e} charge={charge} i={i} active={active} onOrder={() => prefillOrder(e)} />
              ))}
            </div>
          )}
        </>
      )}

      {/* All institutes fee board */}
      <h2 className="section-title">সব প্রতিষ্ঠানের ফি বোর্ড</h2>
      <div className="card" style={{ display: "grid", gap: 10 }}>
        <div style={{ position: "relative" }}>
          <input placeholder="প্রতিষ্ঠানের নাম খুঁজো…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="grid2">
          <select value={division} onChange={(e) => setDivision(e.target.value)} aria-label="বিভাগ">
            <option value="">সব বিভাগ</option>
            {DIVISIONS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={boardFeeType} onChange={(e) => setBoardFeeType(e.target.value)} aria-label="ফির ধরন">
            <option value="">সব ধরনের ফি</option>
            {FEE_TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
          </select>
        </div>
        <select value={boardSemester} onChange={(e) => setBoardSemester(e.target.value)} aria-label="সেমিস্টার">
          <option value="">সব সেমিস্টার</option>
          {SEMESTERS.map((s, i) => <option key={s} value={i + 1}>{s} সেমিস্টার</option>)}
        </select>
        {boardFeeType && boardRows.length > 1 && (
          <div className="small" style={{ background: "var(--surface2)", borderRadius: 12, padding: "10px 12px" }}>
            <b>{feeTypeLabel(boardFeeType)}</b> তুলনা: {bnNum(boardRows.length)}টি প্রতিষ্ঠান ·
            সবচেয়ে কম {bnMoney(Math.min(...boardRows.map((r) => r.amount)))} ·
            সবচেয়ে বেশি {bnMoney(Math.max(...boardRows.map((r) => r.amount)))}
            <span className="muted"> (কম থেকে বেশি সাজানো)</span>
          </div>
        )}
      </div>

      <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
        {boardRows.length === 0 ? (
          <Empty icon="search" title="কোনো যাচাই করা ফি পাওয়া গেল না"
            sub="ফি ডিরেক্টরি এখনো তৈরি হচ্ছে। তোমার প্রতিষ্ঠানের ফি জানলে যোগ করে দাও।" />
        ) : (
          boardRows.map((e, i) => (
            <FeeCard key={e.id} entry={e} charge={charge} i={i} active={active} showInstitute onOrder={() => prefillOrder(e)} />
          ))
        )}
      </div>

      <button className="btn btn-ghost" style={{ width: "100%", marginTop: 14 }}
        onClick={() => (userId ? setAddOpen(true) : toast("আগে লগইন করো"))}>
        <Icon name="plus" size={19} /> আমার প্রতিষ্ঠানের ফি যোগ করি
      </button>

      {/* Order form */}
      <div ref={orderRef} style={{ scrollMarginTop: 12 }}>
        <h2 className="section-title">অর্ডার করো</h2>
      </div>
      <div className="card" style={{ display: "grid", gap: 4, opacity: active ? 1 : 0.65 }}>
        {!active && (
          <div className="small" style={{ background: "#fef3c7", color: "#92400e", borderRadius: 12, padding: "10px 12px", marginBottom: 10 }}>
            সার্ভিস এখনো চালু হয়নি — অর্ডার ফর্মটি চালু হলে এখান থেকেই অর্ডার করতে পারবে।
          </div>
        )}
        {!authLoading && !userId && (
          <div className="small" style={{ background: "var(--surface2)", borderRadius: 12, padding: "10px 12px", marginBottom: 10 }}>
            অর্ডার করতে আগে <Link href="/login" style={{ fontWeight: 800, color: "var(--teal)" }}>লগইন করো</Link> — যাতে তোমার অর্ডার ও রসিদ তুমি নিজেই দেখতে পারো।
          </div>
        )}
        <fieldset disabled={!active || orderBusy} style={{ border: "none", margin: 0, padding: 0, minWidth: 0 }}>
          {/* Owner-specified core fields first: name, roll, semester, institute */}
          <div style={{ background: "var(--surface2)", border: "1.5px solid var(--teal2)", borderRadius: 14, padding: 14, marginBottom: 14 }}>
            <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 2 }}>১. তোমার তথ্য</div>
            <div className="small muted" style={{ marginBottom: 12 }}>
              টাকা পাঠানোর আগে এই চারটি তথ্য অবশ্যই দাও — এগুলো দেখেই তোমার ফি জমা দেওয়া হবে।
            </div>
            <Field label="তোমার নাম *">
              <input required autoComplete="name" value={form.student_name} onChange={(e) => setForm({ ...form, student_name: e.target.value })} placeholder="যেমন: মোঃ রাকিব হাসান" />
            </Field>
            <div className="grid2">
              <Field label="রোল নম্বর *">
                <input required value={form.roll} onChange={(e) => setForm({ ...form, roll: e.target.value })} inputMode="numeric" placeholder="তোমার রোল নম্বর" />
              </Field>
              <Field label="সেমিস্টার *">
                <select required value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} aria-label="সেমিস্টার">
                  <option value="">সেমিস্টার বেছে নাও</option>
                  {SEMESTERS.map((s, i) => <option key={s} value={i + 1}>{s} সেমিস্টার</option>)}
                </select>
              </Field>
            </div>
            <Field label="প্রতিষ্ঠান *">
              <select required value={form.institute} onChange={(e) => setForm({ ...form, institute: e.target.value })} aria-label="প্রতিষ্ঠান">
                <option value="">প্রতিষ্ঠান বেছে নাও</option>
                {INST_OPTS.map((i) => (
                  <option key={i.id} value={i.id}>{i.name}{i.district ? ` (${i.district})` : ""}</option>
                ))}
                <option value="__private">অন্য / বেসরকারি প্রতিষ্ঠান (নাম লেখো)</option>
              </select>
            </Field>
            {form.institute === "__private" && (
              <Field label="প্রতিষ্ঠানের নাম *">
                <input required value={form.instituteCustom} onChange={(e) => setForm({ ...form, instituteCustom: e.target.value })} placeholder="প্রতিষ্ঠানের পুরো নাম" />
              </Field>
            )}
          </div>

          <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 10 }}>২. ফি ও পেমেন্টের তথ্য</div>
          <Field label="রেজিস্ট্রেশন নম্বর (থাকলে)">
            <input value={form.registration} onChange={(e) => setForm({ ...form, registration: e.target.value })} placeholder="রেজিস্ট্রেশন" />
          </Field>
          <Field label="ডিপার্টমেন্ট *">
            <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
              <option value="">ডিপার্টমেন্ট বেছে নাও</option>
              {DEPT_OPTS.map((d) => <option key={d} value={d}>{d}</option>)}
              <option value="__other">অন্য (নাম লেখো)</option>
            </select>
          </Field>
          {form.department === "__other" && (
            <Field label="ডিপার্টমেন্টের নাম *">
              <input value={form.departmentCustom} onChange={(e) => setForm({ ...form, departmentCustom: e.target.value })} placeholder="ডিপার্টমেন্ট" />
            </Field>
          )}
          <div className="grid2">
            <Field label="শিফট">
              <select value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })}>
                <option value="">—</option>
                <option value="১ম শিফট">১ম শিফট</option>
                <option value="২য় শিফট">২য় শিফট</option>
              </select>
            </Field>
            <Field label="গ্রুপ">
              <select value={form.group_name} onChange={(e) => setForm({ ...form, group_name: e.target.value })}>
                <option value="">—</option>
                <option value="A">A গ্রুপ</option>
                <option value="B">B গ্রুপ</option>
                <option value="C">C গ্রুপ</option>
              </select>
            </Field>
          </div>
          <Field label="ফির ধরন *">
            <select value={form.fee_type} onChange={(e) => setForm({ ...form, fee_type: e.target.value })}>
              {FEE_TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
            </select>
          </Field>
          <Field label="ফির পরিমাণ (টাকা) *">
            <input value={form.fee_amount} inputMode="numeric" readOnly={Boolean(matchedEntry)}
              onChange={(e) => setForm({ ...form, fee_amount: e.target.value.replace(/[^0-9]/g, "") })}
              placeholder="যেমন: 1500" />
          </Field>
          {matchedEntry ? (
            <div className="small" style={{ color: "var(--ok)", marginTop: -8, marginBottom: 12 }}>
              ✓ যাচাই করা ডিরেক্টরি থেকে পরিমাণ বসানো হয়েছে
              {matchedEntry.verified_at ? ` (${bnDate(matchedEntry.verified_at)} যাচাই)` : ""}।
            </div>
          ) : (
            <div className="small" style={{ color: "#b45309", marginTop: -8, marginBottom: 12 }}>
              ⚠ এই প্রতিষ্ঠান/ফির যাচাই করা পরিমাণ ডিরেক্টরিতে নেই। নিজে পরিমাণ দিলে প্রতিষ্ঠানের নোটিশ দেখে নিশ্চিত হয়ে দাও — ভুল পরিমাণ পাঠালে ফি আটকে যেতে পারে।
            </div>
          )}

          <div style={{ background: "var(--surface2)", borderRadius: 14, padding: 14, marginBottom: 14 }}>
            <div className="spread small"><span>ফি</span><b>{feeAmountNum > 0 ? bnMoney(feeAmountNum) : "—"}</b></div>
            <div className="spread small" style={{ marginTop: 4 }}><span>সার্ভিস চার্জ</span><b>{bnMoney(charge)}</b></div>
            <div className="spread" style={{ marginTop: 8, paddingTop: 8, borderTop: "1px dashed var(--border)", fontWeight: 800, fontSize: 18 }}>
              <span>মোট পাঠাতে হবে</span><span>{total > 0 ? bnMoney(total) : "—"}</span>
            </div>
          </div>

          <Field label="পেমেন্ট মাধ্যম *">
            <div className="grid2">
              {([
                { key: "bkash", label: "বিকাশ", number: config?.bkash_number },
                { key: "nagad", label: "নগদ", number: config?.nagad_number },
              ] as const).map((m) => (
                <button key={m.key} type="button" disabled={active && !m.number}
                  onClick={() => setForm({ ...form, payment_method: m.key })}
                  className="card"
                  style={{
                    textAlign: "center", padding: 14, cursor: "pointer",
                    border: form.payment_method === m.key ? "2px solid var(--teal2)" : "1px solid var(--border)",
                    opacity: active && !m.number ? 0.45 : 1,
                  }}>
                  <div style={{ fontWeight: 800, fontSize: 17 }}>{m.label}</div>
                  {active ? (
                    m.number ? (
                      <div className="small" style={{ marginTop: 4, letterSpacing: 0.5 }}>{bnNum(m.number)}</div>
                    ) : (
                      <div className="small muted" style={{ marginTop: 4 }}>এখন পাওয়া যাচ্ছে না</div>
                    )
                  ) : (
                    <div className="small muted" style={{ marginTop: 4 }}>চালু হলে নম্বর দেখা যাবে</div>
                  )}
                </button>
              ))}
            </div>
          </Field>
          {active && payNumber && (
            <div style={{ marginTop: -6, marginBottom: 14, background: "var(--surface2)", border: "1.5px dashed var(--teal2)", borderRadius: 14, padding: 14 }}>
              <div className="small muted">এই {form.payment_method === "bkash" ? "বিকাশ" : "নগদ"} নম্বরে Send Money করো</div>
              <div className="spread" style={{ marginTop: 4 }}>
                <b style={{ fontSize: 22, letterSpacing: 1 }}>{bnNum(payNumber)}</b>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => copyNumber(payNumber)}>
                  নম্বর কপি করো
                </button>
              </div>
              <div className="small" style={{ marginTop: 6 }}>
                পাঠাতে হবে মোট <b>{total > 0 ? bnMoney(total) : "—"}</b>
                {total > 0 ? ` (ফি ${bnMoney(feeAmountNum)} + সার্ভিস চার্জ ${bnMoney(charge)})` : ""}।
                টাকা পাঠানোর পর নিচে তোমার নম্বর ও TrxID দাও — টাকা পেলে ও ফি দেওয়া হলে অ্যাপে নোটিফিকেশন পাবে।
              </div>
            </div>
          )}
          <Field label="যে নম্বর থেকে টাকা পাঠিয়েছো *">
            <input required value={form.sender_number} onChange={(e) => setForm({ ...form, sender_number: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="বিকাশ/নগদ নম্বর: 01XXXXXXXXX" />
          </Field>
          <label className="small" style={{ display: "flex", alignItems: "center", gap: 8, margin: "-4px 0 12px", cursor: "pointer" }}>
            <input type="checkbox" checked={sameNumber} onChange={(e) => setSameNumber(e.target.checked)} style={{ width: 18, height: 18 }} />
            মেসেজ পাওয়ার নম্বরও একই নম্বর
          </label>
          {!sameNumber && (
            <Field label="যে নম্বরে মেসেজ/নোটিফিকেশন পেতে চাও *">
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="তোমার মোবাইল নম্বর: 01XXXXXXXXX" />
            </Field>
          )}
          {sameNumber && (
            <div className="small muted" style={{ marginTop: -6, marginBottom: 12 }}>
              ফি দেওয়া হলে এই নম্বরেই মেসেজ/নোটিফিকেশন যাবে।
            </div>
          )}
          <Field label="TrxID *">
            <input required value={form.trx_id} onChange={(e) => setForm({ ...form, trx_id: e.target.value.toUpperCase() })} placeholder="যেমন: 9HX7K2LMNP" />
          </Field>
          <Field label="পেমেন্টের স্ক্রিনশট (থাকলে দাও)">
            <input type="file" accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setScreenshot(e.target.files?.[0] ?? null)} />
          </Field>
          <Field label="নোট (যদি কিছু বলার থাকে)">
            <textarea value={form.note} rows={2} onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder="যেমন: ফর্ম ফিলাপের শেষ তারিখ আগামীকাল" />
          </Field>
          {orderError && (
            <div className="small" style={{ background: "#fee2e2", color: "#991b1b", borderRadius: 12, padding: "10px 12px", marginBottom: 12 }}>
              {orderError}
            </div>
          )}
          <button className="btn" style={{ width: "100%" }} onClick={submitOrder} disabled={!active || orderBusy}>
            {orderBusy ? "অর্ডার হচ্ছে…" : active ? "অর্ডার নিশ্চিত করো" : "সার্ভিস শীঘ্রই চালু হচ্ছে"}
          </button>
        </fieldset>
      </div>

      {/* My orders */}
      {userId && (
        <>
          <h2 className="section-title">আমার অর্ডার</h2>
          {(data?.my_orders ?? []).length === 0 ? (
            <Empty icon="form" title="এখনো কোনো অর্ডার করোনি" sub="অর্ডার করলে অবস্থা ও রসিদ এখানেই পেয়ে যাবে।" />
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              {(data?.my_orders ?? []).map((o) => (
                <div key={o.id} className="card">
                  <div className="spread">
                    <div style={{ fontWeight: 800, letterSpacing: 0.5 }}>{o.order_code}</div>
                    <span className={`chip ${STATUS_META[o.status]?.chip ?? ""}`}>{STATUS_META[o.status]?.label ?? o.status}</span>
                  </div>
                  <div className="small muted" style={{ marginTop: 4 }}>
                    {feeTypeLabel(o.fee_type)} · {o.institute_name} · {SEMESTERS[o.semester - 1] ?? bnNum(o.semester)} সেমিস্টার
                  </div>
                  <div className="small" style={{ marginTop: 4 }}>
                    মোট {bnMoney(o.total)} (ফি {bnMoney(o.fee_amount)} + চার্জ {bnMoney(o.service_charge)}) ·
                    {" "}{o.payment_method === "bkash" ? "বিকাশ" : "নগদ"} · {bnDate(o.created_at)}
                  </div>
                  {/* Status timeline */}
                  <div className="row" style={{ marginTop: 14, gap: 0 }}>
                    {[
                      { label: "অর্ডার পেয়েছি", done: true, date: o.created_at },
                      { label: "টাকা পেয়েছি", done: o.status === "received" || o.status === "paid", date: o.payment_received_at },
                      {
                        label: o.status === "cancelled_refund" ? "বাতিল / রিফান্ড" : "ফি দেওয়া হয়েছে",
                        done: o.status === "paid" || o.status === "cancelled_refund",
                        date: o.status === "cancelled_refund" ? o.refunded_at : o.fee_paid_at,
                      },
                    ].map((step, i, arr) => (
                      <div key={step.label} style={{ flex: 1, textAlign: "center", position: "relative" }}>
                        {i > 0 && (
                          <div style={{
                            position: "absolute", top: 11, right: "50%", width: "100%", height: 3,
                            background: step.done ? "var(--teal2)" : "var(--border)", borderRadius: 2,
                          }} />
                        )}
                        <div style={{
                          position: "relative", width: 24, height: 24, margin: "0 auto", borderRadius: "50%",
                          background: step.done
                            ? (o.status === "cancelled_refund" && i === arr.length - 1 ? "var(--danger)" : "var(--teal2)")
                            : "var(--border)",
                          color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          {step.done && <Icon name={o.status === "cancelled_refund" && i === arr.length - 1 ? "x" : "check"} size={14} />}
                        </div>
                        <div className="small" style={{ marginTop: 5, fontWeight: step.done ? 700 : 400, color: step.done ? "var(--text)" : "var(--muted)" }}>
                          {step.label}
                          {step.done && step.date ? <div className="muted" style={{ fontSize: 11.5, fontWeight: 400 }}>{bnDate(step.date)}</div> : null}
                        </div>
                      </div>
                    ))}
                  </div>
                  {o.refund_reason && (
                    <div className="small" style={{ marginTop: 12, background: "#fee2e2", color: "#991b1b", borderRadius: 12, padding: "10px 12px" }}>
                      <b>বাতিল/রিফান্ডের কারণ:</b> {o.refund_reason}
                    </div>
                  )}
                  {o.admin_note && o.admin_note !== o.refund_reason && (
                    <div className="small" style={{ marginTop: 12, background: "var(--surface2)", borderRadius: 12, padding: "10px 12px" }}>
                      <b>নোট:</b> {o.admin_note}
                    </div>
                  )}
                  {o.status === "paid" && o.receipt_url && (
                    <a className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} href={o.receipt_url} target="_blank" rel="noreferrer">
                      <Icon name="download" size={17} /> রসিদ ডাউনলোড করো
                    </a>
                  )}
                  {o.status === "paid" && !o.receipt_url && (
                    <div className="small muted" style={{ marginTop: 10 }}>রসিদ শীঘ্রই এখানে দেওয়া হবে।</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Add-fee sheet */}
      {addOpen && (
        <Sheet title="প্রতিষ্ঠানের ফি যোগ করো" onClose={() => setAddOpen(false)}>
          <div className="small muted" style={{ marginBottom: 14 }}>
            তথ্যটি আগে যাচাই করা হবে। অ্যাডমিন অনুমোদন করলেই সবার ফি বোর্ডে দেখা যাবে — ভুল তথ্য দিও না।
          </div>
          <Field label="প্রতিষ্ঠান *">
            <select value={addForm.institute} onChange={(e) => setAddForm({ ...addForm, institute: e.target.value })}>
              <option value="">প্রতিষ্ঠান বেছে নাও</option>
              {INST_OPTS.map((i) => <option key={i.id} value={i.id}>{i.name}{i.district ? ` (${i.district})` : ""}</option>)}
              <option value="__private">অন্য / বেসরকারি প্রতিষ্ঠান (নাম লেখো)</option>
            </select>
          </Field>
          {addForm.institute === "__private" && (
            <Field label="প্রতিষ্ঠানের নাম *">
              <input value={addForm.instituteCustom} onChange={(e) => setAddForm({ ...addForm, instituteCustom: e.target.value })} />
            </Field>
          )}
          <div className="grid2">
            <Field label="ফির ধরন *">
              <select value={addForm.fee_type} onChange={(e) => setAddForm({ ...addForm, fee_type: e.target.value })}>
                {FEE_TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
              </select>
            </Field>
            <Field label="সেমিস্টার">
              <select value={addForm.semester} onChange={(e) => setAddForm({ ...addForm, semester: e.target.value })}>
                <option value="">সব / প্রযোজ্য নয়</option>
                {SEMESTERS.map((s, i) => <option key={s} value={i + 1}>{s} সেমিস্টার</option>)}
              </select>
            </Field>
          </div>
          <div className="grid2">
            <Field label="সেশন (যদি থাকে)">
              <input value={addForm.session} onChange={(e) => setAddForm({ ...addForm, session: e.target.value })} placeholder="যেমন: ২০২৪-২৫" />
            </Field>
            <Field label="ফির পরিমাণ (টাকা) *">
              <input value={addForm.amount} inputMode="numeric"
                onChange={(e) => setAddForm({ ...addForm, amount: e.target.value.replace(/[^0-9]/g, "") })}
                placeholder="যেমন: 1500" />
            </Field>
          </div>
          <Field label="সোর্স লিংক (নোটিশের লিংক থাকলে দাও)">
            <input value={addForm.source_url} onChange={(e) => setAddForm({ ...addForm, source_url: e.target.value })}
              placeholder="https://…" inputMode="url" />
          </Field>
          <div className="small muted" style={{ marginBottom: 14 }}>
            লিংক না থাকলে নোটিশ বোর্ডের ছবি তুলে রেখো — যাচাইয়ের সময় লাগতে পারে।
          </div>
          <button className="btn" style={{ width: "100%" }} onClick={submitAddFee} disabled={addBusy}>
            {addBusy ? "জমা হচ্ছে…" : "যাচাইয়ের জন্য জমা দাও"}
          </button>
        </Sheet>
      )}
    </div>
  );
}

function FeeCard({
  entry, charge, i, active, showInstitute, onOrder,
}: {
  entry: FeeDirectoryEntry; charge: number; i: number; active: boolean;
  showInstitute?: boolean; onOrder: () => void;
}) {
  return (
    <div className="card">
      <div className="row" style={{ alignItems: "flex-start" }}>
        <IconBadge name="wallet" i={i} size={46} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 800 }}>
            {feeTypeLabel(entry.fee_type)}
            {entry.semester ? ` · ${SEMESTERS[entry.semester - 1] ?? bnNum(entry.semester)} সেমিস্টার` : ""}
            {entry.session ? ` · সেশন ${entry.session}` : ""}
          </div>
          {showInstitute && <div className="small muted">{entry.institute_name}</div>}
          <div className="small muted" style={{ marginTop: 2 }}>
            {entry.verified_at ? `${bnDate(entry.verified_at)} যাচাই করা` : "যাচাই করা"}
            {entry.source_url && (
              <> · <a href={entry.source_url} target="_blank" rel="noreferrer" style={{ color: "var(--teal)", fontWeight: 700 }}>সোর্স দেখো</a></>
            )}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontWeight: 800, fontSize: 19 }}>{bnMoney(entry.amount)}</div>
          <div className="small muted">চার্জসহ {bnMoney(entry.amount + charge)}</div>
        </div>
      </div>
      <button className="btn btn-ghost btn-sm" style={{ width: "100%", marginTop: 12 }} onClick={onOrder} disabled={!active}>
        {active ? "এই ফি দিয়ে অর্ডার করো" : "সার্ভিস চালু হলে অর্ডার করা যাবে"}
      </button>
    </div>
  );
}
