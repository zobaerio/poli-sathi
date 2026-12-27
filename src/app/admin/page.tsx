"use client";
// Admin panel. Tabs appear by role/permissions, but every API call is also
// checked server-side — hiding a tab here is UX, not security.
// Moderators never see payment numbers, service config, other moderators,
// invites, activity or income (those APIs require the main admin).
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { bnDate, bnMoney, bnNum, SEMESTERS } from "@/lib/bangla";
import { FEE_TYPES, feeTypeLabel, type FeeDirectoryEntry, type FeeOrder, type FeeServiceConfig } from "@/lib/types";
import { INSTITUTES } from "@/lib/seed-data";
import { Icon, IconBadge } from "@/components/icons";
import { Empty, Field, Loading, Sheet, Toggle, toast } from "@/components/ui";

type Permissions = { fee_orders: boolean; fee_directory: boolean; moderation: boolean; add_notices: boolean; add_info: boolean };
type Admin = { id: string; username: string; display_name: string | null; role: "main" | "moderator"; permissions: Permissions };

/* Seed shapes are owned by another agent; normalize defensively. */
type InstOpt = { id: string; name: string; district: string };
const INST_OPTS: InstOpt[] = (INSTITUTES as unknown as Array<Record<string, unknown>>).map((r) => ({
  id: String(r.id ?? r.name_bn ?? r.name ?? ""),
  name: String(r.name_bn ?? r.name ?? ""),
  district: String(r.district ?? ""),
})).filter((r) => r.name);

async function api<T = Record<string, unknown>>(path: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(`/api/admin/${path}`, {
    ...opts,
    headers: opts?.body instanceof FormData ? opts.headers : { "Content-Type": "application/json", ...(opts?.headers ?? {}) },
    cache: "no-store",
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((j as { error?: string }).error ?? "কিছু একটা ভুল হয়েছে");
  return j as T;
}

const PERM_LABELS: { key: keyof Permissions; label: string; sub: string }[] = [
  { key: "fee_orders", label: "ফি অর্ডার", sub: "অর্ডার দেখা, যাচাই, রসিদ আপলোড" },
  { key: "fee_directory", label: "ফি ডিরেক্টরি", sub: "ফি অনুমোদন, যোগ, সম্পাদনা" },
  { key: "moderation", label: "মডারেশন", sub: "ছাত্র তথ্য, রিপোর্ট, নোটিশ, প্রতিষ্ঠান" },
  { key: "add_notices", label: "নোটিশ যোগ", sub: "মডারেটর হিসেবে নোটিশ প্রকাশ (সোর্স লিংক আবশ্যক)" },
  { key: "add_info", label: "তথ্য যোগ", sub: "তথ্য ভান্ডারে তথ্য প্রকাশ (সোর্স লিংক আবশ্যক)" },
];

export default function AdminPage() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [state, setState] = useState<"loading" | "login" | "ready">("loading");
  const [tab, setTab] = useState("dashboard");
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadMe = useCallback(async () => {
    try {
      const j = await api<{ admin: Admin }>("me");
      setAdmin(j.admin);
      setState("ready");
    } catch {
      // Owner signed in to the app with Google/email gets Main Admin directly.
      try {
        const j = await api<{ admin: Admin }>("owner-login", { method: "POST" });
        setAdmin(j.admin);
        setState("ready");
        toast("মেইন অ্যাডমিন হিসেবে লগইন হয়েছে");
      } catch {
        setState("login");
      }
    }
  }, []);
  useEffect(() => { loadMe(); }, [loadMe]);

  const login = async () => {
    setLoginError("");
    setBusy(true);
    try {
      const j = await api<{ admin: Admin }>("login", {
        method: "POST",
        body: JSON.stringify({ username: loginForm.username.trim().toLowerCase(), password: loginForm.password }),
      });
      setAdmin(j.admin);
      setState("ready");
      toast("লগইন হয়েছে");
    } catch (e) {
      setLoginError(e instanceof Error ? e.message : "লগইন করা গেল না");
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    await api("logout", { method: "POST" }).catch(() => {});
    setAdmin(null);
    setState("login");
    toast("লগআউট হয়েছে");
  };

  if (state === "loading") return <Loading text="অ্যাডমিন প্যানেল লোড হচ্ছে…" />;

  if (state === "login" || !admin) {
    return (
      <div className="fadein" style={{ maxWidth: 420, margin: "40px auto 0" }}>
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "center", color: "var(--teal2)" }}>
            <Icon name="shield" size={48} />
          </div>
          <h1 className="h-title" style={{ textAlign: "center", marginTop: 10 }}>অ্যাডমিন লগইন</h1>
          <div className="small muted" style={{ textAlign: "center", margin: "6px 0 18px" }}>
            শুধু মেইন অ্যাডমিন ও মডারেটরদের জন্য।
          </div>
          <Field label="ইউজারনেম">
            <input value={loginForm.username} autoCapitalize="none" autoCorrect="off"
              onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })} />
          </Field>
          <Field label="পাসওয়ার্ড">
            <input type="password" value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              onKeyDown={(e) => { if (e.key === "Enter") login(); }} />
          </Field>
          {loginError && (
            <div className="small" style={{ background: "#fee2e2", color: "#991b1b", borderRadius: 12, padding: "10px 12px", marginBottom: 12 }}>
              {loginError}
            </div>
          )}
          <button className="btn" style={{ width: "100%" }} onClick={login} disabled={busy}>
            {busy ? "অপেক্ষা করো…" : "লগইন করো"}
          </button>
          <Link href="/login?next=/admin" className="btn" style={{ width: "100%", marginTop: 10, background: "linear-gradient(135deg,var(--teal2),var(--indigo))", textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
            Google দিয়ে মেইন অ্যাডমিন লগইন
          </Link>
          <div className="small muted" style={{ textAlign: "center", marginTop: 8 }}>
            মালিকের Google অ্যাকাউন্ট দিয়ে অ্যাপে লগইন করলেই সরাসরি মেইন অ্যাডমিন অ্যাক্সেস পাওয়া যাবে।
          </div>
          <div className="small muted" style={{ textAlign: "center", marginTop: 14 }}>
            প্রথমবার সেটআপ বা ইনভাইট কোডের জন্য রেজাল্ট পেজের লুকানো বার থেকে ঢোকো।{" "}
            <Link href="/" style={{ color: "var(--teal)", fontWeight: 700 }}>হোমে ফিরো</Link>
          </div>
        </div>
      </div>
    );
  }

  const isMain = admin.role === "main";
  const tabs = [
    { key: "dashboard", label: "ড্যাশবোর্ড", icon: "grid", show: true },
    { key: "orders", label: "ফি অর্ডার", icon: "wallet", show: admin.permissions.fee_orders },
    { key: "directory", label: "ফি ডিরেক্টরি", icon: "book", show: admin.permissions.fee_directory },
    { key: "moderation", label: "মডারেশন", icon: "flag", show: admin.permissions.moderation },
    { key: "add-notices", label: "নোটিশ যোগ", icon: "notice", show: admin.permissions.add_notices },
    { key: "add-info", label: "তথ্য যোগ", icon: "book", show: admin.permissions.add_info },
    { key: "config", label: "সার্ভিস সেটিং", icon: "gear", show: isMain },
    { key: "moderators", label: "মডারেটর", icon: "users", show: isMain },
    { key: "activity", label: "অ্যাক্টিভিটি লগ", icon: "clock", show: isMain },
  ].filter((t) => t.show);
  const activeTab = tabs.some((t) => t.key === tab) ? tab : "dashboard";

  return (
    <div className="fadein">
      <div className="hero">
        <div className="spread">
          <div>
            <h1 className="h-title" style={{ color: "#fff" }}>অ্যাডমিন প্যানেল</h1>
            <div className="small" style={{ opacity: 0.92, marginTop: 2 }}>
              {admin.display_name ?? admin.username} · {isMain ? "মেইন অ্যাডমিন" : "মডারেটর"} ({admin.username})
            </div>
          </div>
          <button className="glass" onClick={async () => {
            const pw = window.prompt("নতুন অ্যাডমিন পাসওয়ার্ড দাও (কমপক্ষে ৮ অক্ষর)। এরপর ইউজারনেম + এই পাসওয়ার্ড দিয়েও ঢুকতে পারবে।");
            if (!pw) return;
            try { await api("password/set", { method: "POST", body: JSON.stringify({ password: pw }) }); toast("পাসওয়ার্ড সেট হয়েছে"); }
            catch (e) { toast(e instanceof Error ? e.message : "পাসওয়ার্ড সেট করা গেল না"); }
          }}
            style={{ color: "#fff", padding: "10px 16px", fontWeight: 700, cursor: "pointer", marginRight: 8 }}>
            পাসওয়ার্ড সেট
          </button>
          <button className="glass" onClick={logout}
            style={{ color: "#fff", padding: "10px 16px", fontWeight: 700, cursor: "pointer" }}>
            লগআউট
          </button>
        </div>
      </div>

      <div className="scroll-x" style={{ marginTop: 16 }}>
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`chip ${activeTab === t.key ? "chip-on" : ""}`}
            style={{ padding: "9px 16px", fontSize: 14.5, cursor: "pointer" }}>
            <Icon name={t.icon} size={17} /> {t.label}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 16 }}>
        {activeTab === "dashboard" && <Dashboard admin={admin} go={setTab} />}
        {activeTab === "orders" && <Orders />}
        {activeTab === "directory" && <Directory />}
        {activeTab === "moderation" && <Moderation />}
        {activeTab === "add-notices" && <ModeratorNotices admin={admin} />}
        {activeTab === "add-info" && <ModeratorInfo admin={admin} />}
        {activeTab === "config" && isMain && <ServiceConfig />}
        {activeTab === "moderators" && isMain && <Moderators />}
        {activeTab === "activity" && isMain && <ActivityLog />}
      </div>
    </div>
  );
}

// --------------------------------------------------------------- Dashboard
function Dashboard({ admin, go }: { admin: Admin; go: (t: string) => void }) {
  const [d, setD] = useState<Record<string, any> | null>(null);
  useEffect(() => { api("dashboard").then(setD).catch((e) => toast(e.message)); }, []);
  if (!d) return <Loading />;
  const cards = [
    admin.permissions.fee_orders && { label: "যাচাইয়ের অপেক্ষায় অর্ডার", value: d.orders_verifying ?? 0, icon: "clock", tab: "orders" },
    admin.permissions.fee_orders && { label: "টাকা পেয়েছি (ফি বাকি)", value: d.orders_received ?? 0, icon: "wallet", tab: "orders" },
    admin.permissions.fee_orders && { label: "ফি দেওয়া হয়েছে", value: d.orders_paid ?? 0, icon: "check", tab: "orders" },
    admin.permissions.fee_orders && { label: "বাতিল / রিফান্ড", value: d.orders_cancelled ?? 0, icon: "x", tab: "orders" },
    admin.permissions.fee_directory && { label: "অনুমোদনের অপেক্ষায় ফি", value: d.directory_pending ?? 0, icon: "book", tab: "directory" },
    admin.permissions.fee_directory && { label: "যাচাই করা ফি এন্ট্রি", value: d.directory_verified ?? 0, icon: "shield", tab: "directory" },
    admin.permissions.moderation && { label: "ছাত্রদের দেওয়া তথ্য", value: d.student_info ?? 0, icon: "users", tab: "moderation" },
    admin.permissions.moderation && { label: "অনুমোদনের অপেক্ষায় বেসরকারি প্রতিষ্ঠান", value: d.private_institutes_pending ?? 0, icon: "building", tab: "moderation" },
    admin.permissions.add_notices && { label: admin.role === "main" ? "মডারেটরদের নোটিশ" : "আমার প্রকাশ করা নোটিশ", value: d.moderator_notices ?? 0, icon: "notice", tab: "add-notices" },
    admin.permissions.add_info && { label: admin.role === "main" ? "মডারেটরদের তথ্য" : "আমার প্রকাশ করা তথ্য", value: d.moderator_info ?? 0, icon: "book", tab: "add-info" },
  ].filter(Boolean) as { label: string; value: number; icon: string; tab: string }[];

  return (
    <div>
      {admin.role === "main" && d.income && (
        <div className="card" style={{ marginBottom: 14, background: "linear-gradient(135deg,#064e3b,#155e75)", color: "#fff", border: "none" }}>
          <div className="small" style={{ opacity: 0.9 }}>সার্ভিস চার্জ থেকে মোট আয় (শুধু তুমি দেখতে পাও)</div>
          <div style={{ fontSize: 32, fontWeight: 800, marginTop: 4 }}>{bnMoney(d.income.service_income ?? 0)}</div>
          <div className="small" style={{ opacity: 0.92, marginTop: 6 }}>
            পরিশোধ সম্পন্ন অর্ডার {bnNum(d.income.paid_count ?? 0)}টি · মোট সংগ্রহ {bnMoney(d.income.total_collected ?? 0)}
            <br />এই মাসে: {bnNum(d.income.month_paid_count ?? 0)}টি অর্ডার · আয় {bnMoney(d.income.month_service_income ?? 0)}
          </div>
        </div>
      )}
      <div className="grid2">
        {cards.map((c, i) => (
          <button key={c.label} className="card" onClick={() => go(c.tab)}
            style={{ textAlign: "left", cursor: "pointer", padding: 16 }}>
            <IconBadge name={c.icon} i={i} size={44} />
            <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>{bnNum(c.value)}</div>
            <div className="small muted">{c.label}</div>
          </button>
        ))}
      </div>
      {cards.length === 0 && (
        <Empty icon="shield" title="এখনো কোনো অনুমতি দেওয়া হয়নি"
          sub="মেইন অ্যাডমিন অনুমতি দিলে এখানে কাজের অপশন দেখা যাবে।" />
      )}
    </div>
  );
}

// --------------------------------------------------------------- Orders
const ORDER_STATUS: Record<string, { label: string; chip: string }> = {
  verifying: { label: "যাচাই চলছে", chip: "chip-amber" },
  received: { label: "টাকা পেয়েছি", chip: "chip-blue" },
  paid: { label: "ফি দেওয়া হয়েছে", chip: "chip-green" },
  cancelled_refund: { label: "বাতিল / রিফান্ড", chip: "chip-red" },
};
type OrderSummary = {
  total_orders: number; verifying: number; received: number; paid: number;
  cancelled_refund: number; amount_received?: number; service_income?: number;
};

function Orders() {
  const [orders, setOrders] = useState<FeeOrder[]>([]);
  const [summary, setSummary] = useState<OrderSummary | null>(null);
  const [status, setStatus] = useState("");
  const [method, setMethod] = useState("");
  const [institute, setInstitute] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<{ order: FeeOrder; screenshot_url: string | null; receipt_url: string | null } | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (method) params.set("method", method);
      if (institute.trim()) params.set("institute", institute.trim());
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      if (q.trim()) params.set("q", q.trim());
      const j = await api<{ orders: FeeOrder[]; summary: OrderSummary }>(`orders?${params}`);
      setOrders(j.orders);
      setSummary(j.summary);
    } catch (e) {
      toast(e instanceof Error ? e.message : "লোড করা গেল না");
    } finally {
      setLoading(false);
    }
  }, [status, method, institute, from, to, q]);
  useEffect(() => { const t = setTimeout(load, 350); return () => clearTimeout(t); }, [load]);

  const openDetail = async (id: string) => {
    try {
      const j = await api<{ order: FeeOrder; screenshot_url: string | null; receipt_url: string | null }>(`orders/${id}`);
      setDetail(j);
      setNote(j.order.admin_note ?? "");
    } catch (e) {
      toast(e instanceof Error ? e.message : "লোড করা গেল না");
    }
  };

  const setOrderStatus = async (s: string) => {
    if (!detail) return;
    setBusy(true);
    try {
      const j = await api<{ order: FeeOrder }>(`orders/${detail.order.id}/status`, {
        method: "POST",
        body: JSON.stringify({ status: s, admin_note: note, refund_reason: s === "cancelled_refund" ? note : undefined }),
      });
      setDetail({ ...detail, order: j.order });
      toast("স্ট্যাটাস আপডেট হয়েছে, ছাত্রকে জানানো হয়েছে");
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : "হলো না");
    } finally {
      setBusy(false);
    }
  };

  const uploadReceipt = async (file: File) => {
    if (!detail) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.set("file", file);
      const j = await api<{ order: FeeOrder; receipt_url: string | null }>(`orders/${detail.order.id}/receipt`, {
        method: "POST", body: fd,
      });
      setDetail({ ...detail, order: j.order, receipt_url: j.receipt_url });
      toast("রসিদ আপলোড হয়েছে — অর্ডার পরিশোধ সম্পন্ন");
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : "আপলোড হলো না");
    } finally {
      setBusy(false);
    }
  };

  const exportCsv = () => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (method) params.set("method", method);
    if (institute.trim()) params.set("institute", institute.trim());
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (q.trim()) params.set("q", q.trim());
    window.open(`/api/admin/orders/export?${params}`, "_blank");
  };

  return (
    <div>
      {summary && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(100px,1fr))", gap: 8, marginBottom: 14 }}>
          {[
            { label: "মোট অর্ডার", value: bnNum(summary.total_orders) },
            { label: "যাচাই চলছে", value: bnNum(summary.verifying) },
            { label: "টাকা পেয়েছি", value: bnNum(summary.received) },
            { label: "ফি দেওয়া হয়েছে", value: bnNum(summary.paid) },
            ...(summary.amount_received !== undefined
              ? [{ label: "মোট টাকা এসেছে", value: bnMoney(summary.amount_received) },
                 { label: "সার্ভিস আয়", value: bnMoney(summary.service_income ?? 0) }]
              : []),
          ].map((c) => (
            <div key={c.label} className="card" style={{ padding: "10px 12px", textAlign: "center" }}>
              <div style={{ fontWeight: 800, fontSize: 17 }}>{c.value}</div>
              <div className="small muted">{c.label}</div>
            </div>
          ))}
        </div>
      )}
      <div className="scroll-x">
        {[
          { key: "", label: "সব অর্ডার" },
          { key: "verifying", label: "যাচাই চলছে" },
          { key: "received", label: "টাকা পেয়েছি" },
          { key: "paid", label: "ফি দেওয়া হয়েছে" },
          { key: "cancelled_refund", label: "বাতিল / রিফান্ড" },
        ].map((s) => (
          <button key={s.key} onClick={() => setStatus(s.key)}
            className={`chip ${status === s.key ? "chip-on" : ""}`}
            style={{ padding: "8px 15px", cursor: "pointer" }}>{s.label}</button>
        ))}
      </div>
      <input placeholder="অর্ডার কোড / নাম / মোবাইল / TrxID / রোল দিয়ে খুঁজো…"
        value={q} onChange={(e) => setQ(e.target.value)} style={{ margin: "10px 0" }} />
      <div className="grid2" style={{ marginBottom: 10 }}>
        <select value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="">সব মাধ্যম</option>
          <option value="bkash">বিকাশ</option>
          <option value="nagad">নগদ</option>
        </select>
        <input placeholder="প্রতিষ্ঠান দিয়ে ছাঁকো…" value={institute}
          onChange={(e) => setInstitute(e.target.value)} />
      </div>
      <div className="grid2" style={{ marginBottom: 10 }}>
        <Field label="তারিখ থেকে"><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
        <Field label="তারিখ পর্যন্ত"><input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></Field>
      </div>
      <button className="btn btn-ghost btn-sm" style={{ marginBottom: 14 }} onClick={exportCsv}>
        <Icon name="download" size={16} /> CSV ডাউনলোড (তালিকা)
      </button>
      {loading ? <Loading /> : orders.length === 0 ? (
        <Empty icon="wallet" title="কোনো অর্ডার নেই" sub="ছাত্ররা অর্ডার করলে এখানে দেখা যাবে।" />
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {orders.map((o) => (
            <button key={o.id} className="card" onClick={() => openDetail(o.id)}
              style={{ textAlign: "left", cursor: "pointer", width: "100%" }}>
              <div className="spread">
                <b style={{ letterSpacing: 0.4 }}>{o.order_code}</b>
                <span className={`chip ${ORDER_STATUS[o.status]?.chip ?? ""}`}>{ORDER_STATUS[o.status]?.label ?? o.status}</span>
              </div>
              <div className="small" style={{ marginTop: 5 }}>
                {o.student_name} · রোল {bnNum(o.roll)} · {SEMESTERS[o.semester - 1] ?? bnNum(o.semester)} সেমিস্টার · {o.institute_name}
              </div>
              <div className="small muted">
                {feeTypeLabel(o.fee_type)} · মোট {bnMoney(o.total)} · {o.payment_method === "bkash" ? "বিকাশ" : "নগদ"} · TrxID {o.trx_id} · {bnDate(o.created_at)}
              </div>
              <div className="small muted">
                পাঠিয়েছে {bnNum(o.sender_number)} · মেসেজের নম্বর {bnNum(o.contact_number || o.phone)}
              </div>
            </button>
          ))}
        </div>
      )}

      {detail && (
        <Sheet title={`অর্ডার ${detail.order.order_code}`} onClose={() => setDetail(null)}>
          <div style={{ display: "grid", gap: 7 }} className="small">
            {([
              ["ছাত্রের নাম", detail.order.student_name],
              ["রোল", bnNum(detail.order.roll)],
              ["প্রতিষ্ঠান", detail.order.institute_name],
              ["ডিপার্টমেন্ট", detail.order.department],
              ["সেমিস্টার", `${SEMESTERS[detail.order.semester - 1] ?? bnNum(detail.order.semester)} সেমিস্টার`],
              ["শিফট / গ্রুপ", [detail.order.shift, detail.order.group_name].filter(Boolean).join(" · ") || "—"],
              ["ফির ধরন", feeTypeLabel(detail.order.fee_type)],
              ["ফি + চার্জ = মোট", `${bnMoney(detail.order.fee_amount)} + ${bnMoney(detail.order.service_charge)} = ${bnMoney(detail.order.total)}`],
              ["পেমেন্ট মাধ্যম", detail.order.payment_method === "bkash" ? "বিকাশ" : "নগদ"],
              ["যে নম্বর থেকে টাকা পাঠিয়েছে", bnNum(detail.order.sender_number)],
              ["মেসেজ/নোটিফিকেশনের নম্বর", bnNum(detail.order.contact_number || detail.order.phone)],
              ["TrxID", detail.order.trx_id],
              ["অর্ডারের তারিখ", bnDate(detail.order.created_at)],
              ["টাকা পাওয়ার তারিখ", detail.order.payment_received_at ? bnDate(detail.order.payment_received_at) : "—"],
              ["ফি দেওয়ার তারিখ", detail.order.fee_paid_at ? bnDate(detail.order.fee_paid_at) : "—"],
              ...(detail.order.refund_reason ? [["রিফান্ডের কারণ", detail.order.refund_reason] as [string, string]] : []),
              ["ছাত্রের নোট", detail.order.note || "—"],
            ] as [string, string][]).map(([k, v]) => (
              <div key={k} className="spread" style={{ gap: 16, alignItems: "flex-start" }}>
                <span className="muted" style={{ flex: "none" }}>{k}</span>
                <b style={{ textAlign: "right", wordBreak: "break-word" }}>{v}</b>
              </div>
            ))}
          </div>
          <div className="grid2" style={{ marginTop: 14 }}>
            <a className="btn btn-ghost btn-sm" href={`tel:${detail.order.contact_number || detail.order.phone}`}>
              ছাত্রকে কল করো
            </a>
            <a className="btn btn-ghost btn-sm" target="_blank" rel="noreferrer"
              href={`https://wa.me/88${(detail.order.contact_number || detail.order.phone).replace(/\D/g, "")}`}>
              WhatsApp-এ মেসেজ
            </a>
          </div>

          {detail.screenshot_url ? (
            <div style={{ marginTop: 16 }}>
              <div className="small muted" style={{ marginBottom: 6 }}>পেমেন্টের স্ক্রিনশট — TrxID ও টাকার পরিমাণ মিলিয়ে দেখো</div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={detail.screenshot_url} alt="পেমেন্ট স্ক্রিনশট"
                style={{ width: "100%", borderRadius: 14, border: "1px solid var(--border)" }} />
            </div>
          ) : (
            <div className="small muted" style={{ marginTop: 16 }}>স্ক্রিনশট পাওয়া যায়নি।</div>
          )}
          {detail.receipt_url && (
            <a className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} href={detail.receipt_url} target="_blank" rel="noreferrer">
              <Icon name="download" size={16} /> আপলোড করা রসিদ দেখো
            </a>
          )}

          <div style={{ marginTop: 18 }}>
            <Field label="ছাত্রের জন্য নোট (অ্যাপে দেখা যাবে)">
              <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)}
                placeholder="যেমন: রিফান্ড পাঠানো হয়েছে / তথ্য ঠিক করে আবার যোগাযোগ করো" />
            </Field>
          </div>
          <div className="grid2">
            <button className="btn btn-ghost" disabled={busy || detail.order.status !== "verifying"}
              onClick={() => setOrderStatus("received")}>
              <Icon name="wallet" size={18} /> টাকা পেয়েছি
            </button>
            <button className="btn" disabled={busy || detail.order.status === "paid"}
              onClick={() => setOrderStatus("paid")}>
              <Icon name="check" size={18} /> ফি দেওয়া হয়েছে
            </button>
          </div>
          <button className="btn btn-danger" style={{ width: "100%", marginTop: 10 }}
            disabled={busy || detail.order.status === "cancelled_refund"}
            onClick={() => {
              if (!note.trim()) { toast("আগে উপরে বাতিল/রিফান্ডের কারণ লেখো"); return; }
              setOrderStatus("cancelled_refund");
            }}>
            বাতিল / রিফান্ড (কারণসহ ছাত্রকে জানানো হবে)
          </button>
          <div className="small muted" style={{ marginTop: 8 }}>
            প্রতিটি অবস্থা বদলালেই ছাত্রের কাছে অ্যাপে নোটিফিকেশন যাবে।
          </div>
          <button className="btn btn-ghost" style={{ width: "100%", marginTop: 10 }} disabled={busy}
            onClick={() => setOrderStatus("verifying")}>
            আবার যাচাই চলছে অবস্থায় ফেরত নাও
          </button>
          <div style={{ marginTop: 18 }}>
            <Field label="রসিদ আপলোড করো (আপলোড হলেই অর্ডার পরিশোধ সম্পন্ন হবে)">
              <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" disabled={busy}
                onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadReceipt(f); }} />
            </Field>
          </div>
        </Sheet>
      )}
    </div>
  );
}

// --------------------------------------------------------------- Directory
function Directory() {
  const [pending, setPending] = useState<FeeDirectoryEntry[]>([]);
  const [verified, setVerified] = useState<FeeDirectoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState<FeeDirectoryEntry | null>(null);
  const [editAmount, setEditAmount] = useState("");
  const [bulkInst, setBulkInst] = useState("");
  const [bulkCustom, setBulkCustom] = useState("");
  const [bulkRows, setBulkRows] = useState(
    FEE_TYPES.map((t) => ({ fee_type: t.key as string, amount: "", semester: "", session: "", source_url: "" })),
  );
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, v] = await Promise.all([
        api<{ entries: FeeDirectoryEntry[] }>("directory?status=pending"),
        api<{ entries: FeeDirectoryEntry[] }>("directory?status=verified"),
      ]);
      setPending(p.entries);
      setVerified(v.entries);
    } catch (e) {
      toast(e instanceof Error ? e.message : "লোড করা গেল না");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const act = async (fn: () => Promise<unknown>, msg: string) => {
    setBusy(true);
    try { await fn(); toast(msg); load(); }
    catch (e) { toast(e instanceof Error ? e.message : "হলো না"); }
    finally { setBusy(false); }
  };

  const saveBulk = async () => {
    const name = bulkInst === "__private" ? bulkCustom.trim()
      : INST_OPTS.find((i) => i.id === bulkInst)?.name ?? "";
    if (!name) return toast("প্রতিষ্ঠান বেছে নাও");
    const entries = bulkRows
      .filter((r) => r.amount && Number(r.amount) > 0)
      .map((r) => ({
        institute_id: bulkInst !== "__private" ? bulkInst : null,
        institute_name: name,
        fee_type: r.fee_type,
        amount: Number(r.amount),
        semester: r.semester ? Number(r.semester) : null,
        session: r.session || null,
        source_url: r.source_url || null,
      }));
    if (entries.length === 0) return toast("অন্তত একটি ফির পরিমাণ দাও");
    await act(
      () => api("directory", { method: "POST", body: JSON.stringify({ entries }) }),
      `${bnNum(entries.length)}টি ফি সেভ হয়েছে (যাচাই করা হিসেবে)`,
    );
    setBulkRows(FEE_TYPES.map((t) => ({ fee_type: t.key as string, amount: "", semester: "", session: "", source_url: "" })));
  };

  if (loading) return <Loading />;

  const entryLine = (e: FeeDirectoryEntry) => (
    <div>
      <b>{e.institute_name}</b>
      <div className="small muted">
        {feeTypeLabel(e.fee_type)}
        {e.semester ? ` · ${SEMESTERS[e.semester - 1] ?? bnNum(e.semester)} সেমিস্টার` : ""}
        {e.session ? ` · সেশন ${e.session}` : ""}
        {e.source_url && <> · <a href={e.source_url} target="_blank" rel="noreferrer" style={{ color: "var(--teal)", fontWeight: 700 }}>সোর্স</a></>}
      </div>
    </div>
  );

  return (
    <div>
      <h2 className="section-title" style={{ marginTop: 0 }}>অনুমোদনের অপেক্ষায় ({bnNum(pending.length)})</h2>
      {pending.length === 0 ? (
        <Empty icon="check" title="অপেক্ষায় কিছু নেই" sub="ছাত্ররা ফির তথ্য জমা দিলে এখানে যাচাইয়ের জন্য আসবে।" />
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {pending.map((e) => (
            <div key={e.id} className="card">
              <div className="spread" style={{ alignItems: "flex-start" }}>
                {entryLine(e)}
                <b style={{ fontSize: 18 }}>{bnMoney(e.amount)}</b>
              </div>
              <div className="small muted" style={{ marginTop: 4 }}>জমা: {bnDate(e.created_at)} — অনুমোদনের আগে সোর্স/নোটিশ মিলিয়ে দেখো।</div>
              <div className="grid2" style={{ marginTop: 12 }}>
                <button className="btn btn-sm" disabled={busy}
                  onClick={() => act(() => api(`directory/${e.id}/approve`, { method: "POST" }), "অনুমোদন হয়েছে")}>
                  অনুমোদন করো
                </button>
                <button className="btn btn-ghost btn-sm" disabled={busy}
                  onClick={() => act(() => api(`directory/${e.id}/reject`, { method: "POST" }), "বাতিল করা হয়েছে")}>
                  বাতিল করো
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <h2 className="section-title">একসঙ্গে ফি যোগ করো (প্রতিষ্ঠান অনুযায়ী)</h2>
      <div className="card">
        <Field label="প্রতিষ্ঠান">
          <select value={bulkInst} onChange={(e) => setBulkInst(e.target.value)}>
            <option value="">প্রতিষ্ঠান বেছে নাও</option>
            {INST_OPTS.map((i) => <option key={i.id} value={i.id}>{i.name}{i.district ? ` (${i.district})` : ""}</option>)}
            <option value="__private">অন্য / বেসরকারি (নাম লেখো)</option>
          </select>
        </Field>
        {bulkInst === "__private" && (
          <Field label="প্রতিষ্ঠানের নাম">
            <input value={bulkCustom} onChange={(e) => setBulkCustom(e.target.value)} />
          </Field>
        )}
        {bulkRows.map((r, idx) => (
          <div key={r.fee_type} style={{ borderTop: "1px dashed var(--border)", paddingTop: 12, marginTop: 4 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>{feeTypeLabel(r.fee_type)}</div>
            <div className="grid2">
              <Field label="পরিমাণ (টাকা)">
                <input value={r.amount} inputMode="numeric" placeholder="খালি রাখলে বাদ"
                  onChange={(e) => setBulkRows(bulkRows.map((x, i) => i === idx ? { ...x, amount: e.target.value.replace(/[^0-9]/g, "") } : x))} />
              </Field>
              <Field label="সেমিস্টার">
                <select value={r.semester}
                  onChange={(e) => setBulkRows(bulkRows.map((x, i) => i === idx ? { ...x, semester: e.target.value } : x))}>
                  <option value="">সব / প্রযোজ্য নয়</option>
                  {SEMESTERS.map((s, i) => <option key={s} value={i + 1}>{s} সেমিস্টার</option>)}
                </select>
              </Field>
            </div>
            <div className="grid2">
              <Field label="সেশন">
                <input value={r.session} placeholder="যেমন: ২০২৪-২৫"
                  onChange={(e) => setBulkRows(bulkRows.map((x, i) => i === idx ? { ...x, session: e.target.value } : x))} />
              </Field>
              <Field label="সোর্স লিংক">
                <input value={r.source_url} placeholder="https://…"
                  onChange={(e) => setBulkRows(bulkRows.map((x, i) => i === idx ? { ...x, source_url: e.target.value } : x))} />
              </Field>
            </div>
          </div>
        ))}
        <button className="btn" style={{ width: "100%", marginTop: 8 }} onClick={saveBulk} disabled={busy}>
          যাচাই করা হিসেবে সেভ করো
        </button>
        <div className="small muted" style={{ marginTop: 8 }}>
          একই প্রতিষ্ঠান/ফি/সেমিস্টারের আগের এন্ট্রি থাকলে পরিমাণ আপডেট হয়ে যাবে।
        </div>
      </div>

      <h2 className="section-title">যাচাই করা ফি ({bnNum(verified.length)})</h2>
      {verified.length === 0 ? (
        <Empty icon="book" title="এখনো কোনো যাচাই করা ফি নেই" sub="ডিরেক্টরি খালি থেকে শুরু হয় — অনুমান করে ফি বসানো যাবে না।" />
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {verified.map((e) => (
            <div key={e.id} className="card">
              <div className="spread" style={{ alignItems: "flex-start" }}>
                {entryLine(e)}
                <b style={{ fontSize: 18 }}>{bnMoney(e.amount)}</b>
              </div>
              <div className="small muted" style={{ marginTop: 4 }}>
                {e.verified_at ? `${bnDate(e.verified_at)} যাচাই করা` : ""}
              </div>
              <div className="grid2" style={{ marginTop: 12 }}>
                <button className="btn btn-ghost btn-sm" disabled={busy}
                  onClick={() => { setEdit(e); setEditAmount(String(e.amount)); }}>
                  <Icon name="edit" size={15} /> পরিমাণ বদলাও
                </button>
                <button className="btn btn-ghost btn-sm" disabled={busy}
                  onClick={() => { if (confirm("এই ফি এন্ট্রিটি মুছে ফেলবে?")) act(() => api(`directory/${e.id}`, { method: "DELETE" }), "মুছে ফেলা হয়েছে"); }}>
                  <Icon name="trash" size={15} /> মুছে ফেলো
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {edit && (
        <Sheet title="ফির পরিমাণ বদলাও" onClose={() => setEdit(null)}>
          <div className="small" style={{ marginBottom: 14 }}>
            <b>{edit.institute_name}</b> · {feeTypeLabel(edit.fee_type)}
            {edit.semester ? ` · ${SEMESTERS[edit.semester - 1]} সেমিস্টার` : ""}
          </div>
          <Field label="নতুন পরিমাণ (টাকা)">
            <input value={editAmount} inputMode="numeric"
              onChange={(e) => setEditAmount(e.target.value.replace(/[^0-9]/g, ""))} />
          </Field>
          <button className="btn" style={{ width: "100%" }} disabled={busy}
            onClick={async () => {
              await act(
                () => api(`directory/${edit.id}`, { method: "PATCH", body: JSON.stringify({ amount: Number(editAmount) }) }),
                "পরিমাণ আপডেট হয়েছে",
              );
              setEdit(null);
            }}>
            সেভ করো
          </button>
        </Sheet>
      )}
    </div>
  );
}

// --------------------------------------------------------------- Moderation
function Moderation() {
  const [sub, setSub] = useState("student-info");
  const [items, setItems] = useState<Record<string, any>[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const j = await api<{ items: Record<string, any>[] }>(`moderation/${sub}`);
      setItems(j.items);
    } catch (e) {
      toast(e instanceof Error ? e.message : "লোড করা গেল না");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [sub]);
  useEffect(() => { load(); }, [load]);

  const act = async (fn: () => Promise<unknown>, msg: string) => {
    setBusy(true);
    try { await fn(); toast(msg); load(); }
    catch (e) { toast(e instanceof Error ? e.message : "হলো না"); }
    finally { setBusy(false); }
  };

  const subs = [
    { key: "student-info", label: "ছাত্রদের তথ্য" },
    { key: "reports", label: "চ্যাট রিপোর্ট" },
    { key: "notices", label: "অফিসিয়াল নোটিশ" },
    { key: "institutes", label: "বেসরকারি প্রতিষ্ঠান" },
  ];

  return (
    <div>
      <div className="scroll-x" style={{ marginBottom: 14 }}>
        {subs.map((s) => (
          <button key={s.key} onClick={() => setSub(s.key)}
            className={`chip ${sub === s.key ? "chip-on" : ""}`}
            style={{ padding: "8px 15px", cursor: "pointer" }}>{s.label}</button>
        ))}
      </div>
      {loading ? <Loading /> : items.length === 0 ? (
        <Empty icon="flag" title="এখানে কিছু নেই" />
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {sub === "student-info" && items.map((it) => (
            <div key={it.id} className="card">
              <b>{it.title}</b>
              <div className="small muted">{it.author_name} · {it.author_institute} · {bnDate(it.created_at)}</div>
              <div className="small" style={{ marginTop: 6 }}>{it.details}</div>
              {it.source_url && (
                <div className="small" style={{ marginTop: 4 }}>
                  সোর্স: <a href={it.source_url} target="_blank" rel="noreferrer" style={{ color: "var(--teal)", fontWeight: 700 }}>{it.source_url}</a>
                </div>
              )}
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} disabled={busy}
                onClick={() => { if (confirm("এই তথ্যটি মুছে ফেলবে?")) act(() => api(`moderation/student-info/${it.id}`, { method: "DELETE" }), "মুছে ফেলা হয়েছে"); }}>
                <Icon name="trash" size={15} /> মুছে ফেলো
              </button>
            </div>
          ))}

          {sub === "reports" && items.map((it) => {
            const resolved = it.resolved === true || it.status === "resolved";
            return (
              <div key={it.id} className="card">
                <div className="spread">
                  <b>{it.reason ?? it.category ?? "রিপোর্ট"}</b>
                  <span className={`chip ${resolved ? "chip-green" : "chip-amber"}`}>
                    {resolved ? "সমাধান হয়েছে" : "অপেক্ষায়"}
                  </span>
                </div>
                <div className="small muted" style={{ marginTop: 4 }}>
                  {bnDate(it.created_at)}
                  {it.room_key ? ` · রুম: ${it.room_key}` : ""}
                  {it.reporter_name ? ` · রিপোর্ট করেছেন: ${it.reporter_name}` : ""}
                </div>
                {(it.details || it.message_body || it.note) && (
                  <div className="small" style={{ marginTop: 6 }}>{it.details ?? it.message_body ?? it.note}</div>
                )}
                {!resolved && (
                  <button className="btn btn-sm" style={{ marginTop: 12 }} disabled={busy}
                    onClick={() => act(() => api(`moderation/reports/${it.id}/resolve`, { method: "POST" }), "সমাধান হিসেবে চিহ্নিত হয়েছে")}>
                    সমাধান হয়েছে
                  </button>
                )}
              </div>
            );
          })}

          {sub === "notices" && items.map((it) => (
            <div key={it.id} className="card">
              <div className="spread" style={{ alignItems: "flex-start", gap: 12 }}>
                <div style={{ minWidth: 0 }}>
                  <b>{it.title}</b>
                  <div className="small muted">
                    {String(it.source ?? "").toUpperCase()} · {bnDate(it.created_at)}
                    {it.hidden ? " · লুকানো আছে" : ""}
                  </div>
                  {it.key_fact && <div className="small" style={{ marginTop: 4 }}>{it.key_fact}</div>}
                </div>
                <Toggle on={!it.hidden} label="নোটিশ দেখাও/লুকাও"
                  onChange={(v) => act(
                    () => api(`moderation/notices/${it.id}/hide`, { method: "POST", body: JSON.stringify({ hidden: !v }) }),
                    v ? "নোটিশ দেখানো হচ্ছে" : "নোটিশ লুকানো হয়েছে",
                  )} />
              </div>
            </div>
          ))}

          {sub === "institutes" && items.map((it) => (
            <div key={it.id} className="card">
              <div className="spread" style={{ alignItems: "flex-start", gap: 12 }}>
                <div style={{ minWidth: 0 }}>
                  <b>{it.name_bn ?? it.name_en}</b>
                  <div className="small muted">
                    {[it.district, it.division].filter(Boolean).join(", ")}
                    {it.approved ? " · অনুমোদিত" : " · অনুমোদনের অপেক্ষায়"}
                  </div>
                </div>
                <Toggle on={Boolean(it.approved)} label="প্রতিষ্ঠান অনুমোদন"
                  onChange={(v) => act(
                    () => api(`moderation/institutes/${it.id}/approve`, { method: "POST", body: JSON.stringify({ approved: v }) }),
                    v ? "প্রতিষ্ঠান অনুমোদিত হয়েছে" : "অনুমোদন তুলে নেওয়া হয়েছে",
                  )} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------------------- Config (main only)
function ServiceConfig() {
  const [cfg, setCfg] = useState<FeeServiceConfig | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api<{ config: FeeServiceConfig }>("config").then((j) => setCfg(j.config))
      .catch((e) => toast(e.message));
  }, []);
  if (!cfg) return <Loading />;

  const save = async () => {
    setBusy(true);
    try {
      const j = await api<{ config: FeeServiceConfig }>("config", {
        method: "POST",
        body: JSON.stringify({
          active: cfg.active,
          service_charge: Number(cfg.service_charge),
          bkash_number: cfg.bkash_number ?? "",
          nagad_number: cfg.nagad_number ?? "",
        }),
      });
      setCfg(j.config);
      toast(j.config.active ? "সেভ হয়েছে — সার্ভিস চালু আছে" : "সেভ হয়েছে — সার্ভিস বন্ধ আছে");
    } catch (e) {
      toast(e instanceof Error ? e.message : "সেভ হলো না");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card">
      <div className="spread" style={{ marginBottom: 6 }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 17 }}>ফি সার্ভিস {cfg.active ? "চালু" : "বন্ধ"}</div>
          <div className="small muted">চালু করলেই ছাত্ররা পেমেন্ট নম্বর দেখে অর্ডার করতে পারবে।</div>
        </div>
        <Toggle on={cfg.active} label="সার্ভিস চালু/বন্ধ" onChange={(v) => setCfg({ ...cfg, active: v })} />
      </div>
      <div className="small" style={{ background: "var(--surface2)", borderRadius: 12, padding: "10px 12px", margin: "12px 0 16px" }}>
        এই নম্বরগুলো <b>শুধু তুমি (মেইন অ্যাডমিন)</b> দেখতে পাও। মডারেটররা কখনোই পেমেন্ট নম্বর দেখতে পায় না।
        সার্ভিস বন্ধ থাকলে ছাত্রদের কাছেও কোনো নম্বর দেখা যায় না।
      </div>
      <Field label="বিকাশ নম্বর (Send Money)">
        <input value={cfg.bkash_number ?? ""} inputMode="tel" placeholder="01XXXXXXXXX"
          onChange={(e) => setCfg({ ...cfg, bkash_number: e.target.value })} />
      </Field>
      <Field label="নগদ নম্বর (Send Money)">
        <input value={cfg.nagad_number ?? ""} inputMode="tel" placeholder="01XXXXXXXXX"
          onChange={(e) => setCfg({ ...cfg, nagad_number: e.target.value })} />
      </Field>
      <Field label="সার্ভিস চার্জ (টাকা)">
        <input value={String(cfg.service_charge)} inputMode="numeric"
          onChange={(e) => setCfg({ ...cfg, service_charge: Number(e.target.value.replace(/[^0-9]/g, "")) || 0 })} />
      </Field>
      <button className="btn" style={{ width: "100%" }} onClick={save} disabled={busy}>
        {busy ? "সেভ হচ্ছে…" : "সেটিং সেভ করো"}
      </button>
    </div>
  );
}

// --------------------------------------------------------------- Moderators (main only)
function Moderators() {
  const [mods, setMods] = useState<Admin[]>([]);
  const [invites, setInvites] = useState<{ id: string; expires_at: string; permissions: Permissions }[]>([]);
  const [loading, setLoading] = useState(true);
  const [invitePerms, setInvitePerms] = useState<Permissions>({ fee_orders: false, fee_directory: false, moderation: false, add_notices: false, add_info: false });
  const [inviteHours, setInviteHours] = useState("48");
  const [newCode, setNewCode] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const j = await api<{ moderators: Admin[]; pending_invites: typeof invites }>("moderators");
      setMods(j.moderators);
      setInvites(j.pending_invites);
    } catch (e) {
      toast(e instanceof Error ? e.message : "লোড করা গেল না");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const createInvite = async () => {
    setBusy(true);
    try {
      const j = await api<{ code: string }>("moderators/invite", {
        method: "POST",
        body: JSON.stringify({ permissions: invitePerms, expires_hours: Number(inviteHours) }),
      });
      setNewCode(j.code);
      toast("ইনভাইট কোড তৈরি হয়েছে");
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : "হলো না");
    } finally {
      setBusy(false);
    }
  };

  const setPerm = async (mod: Admin, key: keyof Permissions, value: boolean) => {
    const permissions = { ...mod.permissions, [key]: value };
    setMods(mods.map((m) => (m.id === mod.id ? { ...m, permissions } : m)));
    try {
      await api(`moderators/${mod.id}/permissions`, { method: "PATCH", body: JSON.stringify({ permissions }) });
      toast("অনুমতি আপডেট হয়েছে");
    } catch (e) {
      toast(e instanceof Error ? e.message : "হলো না");
      load();
    }
  };

  const remove = async (mod: Admin) => {
    if (!confirm(`${mod.display_name ?? mod.username} কে মডারেটর থেকে মুছে ফেলবে? তার লগইন সঙ্গে সঙ্গে বন্ধ হয়ে যাবে।`)) return;
    setBusy(true);
    try {
      await api(`moderators/${mod.id}`, { method: "DELETE" });
      toast("মডারেটর মুছে ফেলা হয়েছে — সেশন বন্ধ");
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : "হলো না");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div>
      <div className="card">
        <div style={{ fontWeight: 800, fontSize: 17 }}>নতুন মডারেটর ইনভাইট</div>
        <div className="small muted" style={{ margin: "4px 0 14px" }}>
          একবার-ব্যবহারযোগ্য কোড তৈরি হবে। কোড দিয়ে মডারেটর নিজের নাম ও পাসওয়ার্ড ঠিক করে যোগ দেবে।
          মডারেটররা পেমেন্ট নম্বর, সার্ভিস সেটিং, অন্য মডারেটর, ইনভাইট, অ্যাক্টিভিটি লগ বা আয় — কিছুই দেখতে পায় না।
        </div>
        {PERM_LABELS.map((p) => (
          <div key={p.key} className="spread" style={{ padding: "10px 0", borderTop: "1px dashed var(--border)" }}>
            <div>
              <div style={{ fontWeight: 700 }}>{p.label}</div>
              <div className="small muted">{p.sub}</div>
            </div>
            <Toggle on={invitePerms[p.key]} label={p.label}
              onChange={(v) => setInvitePerms({ ...invitePerms, [p.key]: v })} />
          </div>
        ))}
        <Field label="কোডের মেয়াদ">
          <select value={inviteHours} onChange={(e) => setInviteHours(e.target.value)}>
            <option value="24">২৪ ঘণ্টা</option>
            <option value="48">২ দিন</option>
            <option value="168">৭ দিন</option>
          </select>
        </Field>
        <button className="btn" style={{ width: "100%" }} onClick={createInvite} disabled={busy}>
          ইনভাইট কোড তৈরি করো
        </button>
        {newCode && (
          <div style={{ marginTop: 16, textAlign: "center", background: "var(--surface2)", borderRadius: 14, padding: 16 }}>
            <div className="small muted">এই কোডটি মডারেটরকে পাঠাও — এটি আর দেখা যাবে না</div>
            <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: 2, margin: "8px 0" }}>{newCode}</div>
            <button className="btn btn-ghost btn-sm"
              onClick={async () => {
                try { await navigator.clipboard.writeText(newCode); toast("কোড কপি হয়েছে"); }
                catch { toast(newCode); }
              }}>
              কোড কপি করো
            </button>
          </div>
        )}
        {invites.length > 0 && (
          <div className="small muted" style={{ marginTop: 14 }}>
            অপেক্ষায় থাকা ইনভাইট: {bnNum(invites.length)}টি
            {invites.map((i) => (
              <div key={i.id}>· মেয়াদ শেষ {bnDate(i.expires_at)} — অনুমতি: {PERM_LABELS.filter((p) => i.permissions[p.key]).map((p) => p.label).join(", ") || "কোনোটিই নয়"}</div>
            ))}
          </div>
        )}
      </div>

      <h2 className="section-title">মডারেটররা ({bnNum(mods.length)})</h2>
      {mods.length === 0 ? (
        <Empty icon="users" title="এখনো কোনো মডারেটর নেই" sub="উপরে ইনভাইট কোড তৈরি করে কাউকে যোগ দিতে বলো।" />
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {mods.map((m) => (
            <div key={m.id} className="card">
              <div className="spread">
                <div>
                  <b>{m.display_name ?? m.username}</b>
                  <div className="small muted">@{m.username} · মডারেটর</div>
                </div>
                <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => remove(m)}>
                  <Icon name="trash" size={15} /> মুছে ফেলো
                </button>
              </div>
              {PERM_LABELS.map((p) => (
                <div key={p.key} className="spread" style={{ padding: "9px 0", borderTop: "1px dashed var(--border)", marginTop: 6 }}>
                  <span style={{ fontWeight: 600 }}>{p.label}</span>
                  <Toggle on={m.permissions[p.key]} label={p.label} onChange={(v) => setPerm(m, p.key, v)} />
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------------------- Activity (main only)
const ACTION_LABELS: Record<string, string> = {
  setup_main_admin: "মেইন অ্যাডমিন সেটআপ",
  login: "লগইন",
  login_failed: "ভুল পাসওয়ার্ডে লগইন চেষ্টা",
  logout: "লগআউট",
  login_owner_google: "Google দিয়ে মেইন অ্যাডমিন লগইন",
  setup_main_admin_google: "Google দিয়ে মেইন অ্যাডমিন তৈরি",
  password_set: "পাসওয়ার্ড সেট",
  invite_create: "ইনভাইট কোড তৈরি",
  invite_accepted: "ইনভাইট গ্রহণ (নতুন মডারেটর)",
  moderator_delete: "মডারেটর মুছে ফেলা",
  moderator_permissions: "মডারেটরের অনুমতি বদল",
  config_update: "সার্ভিস সেটিং বদল",
  order_status: "অর্ডারের স্ট্যাটাস বদল",
  order_receipt_upload: "রসিদ আপলোড",
  directory_approve: "ফি অনুমোদন",
  directory_reject: "ফি বাতিল",
  directory_edit: "ফি সম্পাদনা",
  directory_delete: "ফি মুছে ফেলা",
  directory_bulk_upsert: "একসঙ্গে ফি যোগ",
  moderation_student_info_delete: "ছাত্র তথ্য মুছে ফেলা",
  moderation_report_resolve: "রিপোর্ট সমাধান",
  moderation_notice_hide: "নোটিশ লুকানো",
  moderation_notice_show: "নোটিশ দেখানো",
  moderation_institute_approve: "প্রতিষ্ঠান অনুমোদন",
  moderation_institute_unapprove: "প্রতিষ্ঠানের অনুমোদন তোলা",
  moderator_notice_publish: "মডারেটর নোটিশ প্রকাশ",
  moderator_notice_edit: "মডারেটর নোটিশ সম্পাদনা",
  moderator_notice_hide: "মডারেটর নোটিশ লুকানো",
  moderator_notice_show: "মডারেটর নোটিশ দেখানো",
  moderator_notice_delete: "মডারেটর নোটিশ মুছে ফেলা",
  moderator_info_publish: "মডারেটর তথ্য প্রকাশ",
  moderator_info_edit: "মডারেটর তথ্য সম্পাদনা",
  moderator_info_hide: "মডারেটর তথ্য লুকানো",
  moderator_info_show: "মডারেটর তথ্য দেখানো",
  moderator_info_delete: "মডারেটর তথ্য মুছে ফেলা",
};

function ActivityLog() {
  const [items, setItems] = useState<Record<string, any>[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api<{ items: Record<string, any>[] }>("activity")
      .then((j) => setItems(j.items))
      .catch((e) => toast(e.message))
      .finally(() => setLoading(false));
  }, []);
  if (loading) return <Loading />;
  if (items.length === 0) return <Empty icon="clock" title="এখনো কোনো অ্যাক্টিভিটি নেই" />;
  return (
    <div style={{ display: "grid", gap: 10 }}>
      {items.map((it) => (
        <div key={it.id} className="card" style={{ padding: 14 }}>
          <div className="spread" style={{ alignItems: "flex-start", gap: 12 }}>
            <b>{ACTION_LABELS[it.action as string] ?? it.action}</b>
            <span className="small muted" style={{ flex: "none" }}>{bnDate(it.created_at)}</span>
          </div>
          <div className="small muted" style={{ marginTop: 3 }}>{it.admin_label}</div>
          {it.details && Object.keys(it.details).length > 0 && (
            <div className="small" style={{ marginTop: 5, wordBreak: "break-word" }}>
              {Object.entries(it.details as Record<string, unknown>)
                .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`)
                .join(" · ")}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ------------------------------------------------- Moderator notices (add_notices)
const NOTICE_CATS = [
  { key: "form_fillup", label: "ফর্ম ফিলাপ" },
  { key: "registration", label: "রেজিস্ট্রেশন" },
  { key: "exam", label: "পরীক্ষা" },
  { key: "result", label: "রেজাল্ট" },
  { key: "admission", label: "ভর্তি" },
  { key: "scholarship", label: "উপবৃত্তি" },
  { key: "other", label: "অন্যান্য" },
];
type ModNotice = {
  id: string; title: string; key_fact: string | null; details: string | null;
  category: string; important_date: string | null; institute_id: string | null;
  institute_name: string | null; url: string; pdf_url: string | null;
  contributor_id: string | null; contributor_name: string | null;
  hidden: boolean; created_at: string;
};
const emptyNoticeForm = {
  title: "", key_fact: "", details: "", category: "other", important_date: "",
  institute_id: "", institute_name: "", source_url: "", attachment_url: "",
};

function ModeratorNotices({ admin }: { admin: Admin }) {
  const [items, setItems] = useState<ModNotice[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyNoticeForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isMain = admin.role === "main";

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const j = await api<{ items: ModNotice[] }>("content/notices");
      setItems(j.items);
    } catch (e) {
      toast(e instanceof Error ? e.message : "লোড করা গেল না");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const submit = async () => {
    if (form.title.trim().length < 5) return toast("নোটিশের শিরোনাম আরেকটু বড় করে লিখো");
    if (!form.key_fact.trim() && !form.details.trim()) return toast("মূল তথ্য বা বিস্তারিত — অন্তত একটি লিখো");
    if (!/^https?:\/\/.+\..+/.test(form.source_url.trim()))
      return toast("সোর্স লিংক আবশ্যক — অফিসিয়াল নোটিশ/পেজের লিংক দাও");
    setBusy(true);
    try {
      const payload = {
        ...form,
        institute_id: form.institute_id || null,
        important_date: form.important_date || null,
      };
      if (editing) {
        await api(`content/notices/${editing}`, { method: "PATCH", body: JSON.stringify(payload) });
        toast("নোটিশ আপডেট হয়েছে");
      } else {
        const j = await api<{ notified: number }>("content/notices", {
          method: "POST", body: JSON.stringify(payload),
        });
        toast(j.notified > 0
          ? `নোটিশ প্রকাশ হয়েছে — ${bnNum(j.notified)} জন ছাত্রকে জানানো হয়েছে`
          : "নোটিশ প্রকাশ হয়েছে");
      }
      setForm(emptyNoticeForm);
      setEditing(null);
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : "হলো না");
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (n: ModNotice) => {
    setEditing(n.id);
    setForm({
      title: n.title, key_fact: n.key_fact ?? "", details: n.details ?? "",
      category: n.category, important_date: n.important_date ?? "",
      institute_id: n.institute_id ?? "", institute_name: n.institute_name ?? "",
      source_url: n.url, attachment_url: n.pdf_url ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const act = async (fn: () => Promise<unknown>, msg: string) => {
    setBusy(true);
    try { await fn(); toast(msg); load(); }
    catch (e) { toast(e instanceof Error ? e.message : "হলো না"); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <div className="card">
        <div style={{ fontWeight: 800, fontSize: 17 }}>
          {editing ? "নোটিশ সম্পাদনা করো" : "নতুন নোটিশ প্রকাশ করো"}
        </div>
        <div className="small muted" style={{ margin: "4px 0 14px" }}>
          নোটিশটি ছাত্রদের কাছে <b>মডারেটর</b> ব্যাজ ও তোমার নামসহ আলাদা “মডারেটরদের নোটিশ”
          অংশে দেখা যাবে — অটো-সংগ্রহ করা অফিসিয়াল নোটিশের সঙ্গে মেশানো হবে না।
          সোর্স লিংক ছাড়া নোটিশ প্রকাশ করা যাবে না।
        </div>
        <Field label="শিরোনাম">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="যেমন: ৩য় সেমিস্টারের ফরম পূরণের বিজ্ঞপ্তি" />
        </Field>
        <Field label="মূল তথ্য (ছাত্ররা সবার আগে এটাই দেখবে)">
          <textarea rows={2} value={form.key_fact}
            onChange={(e) => setForm({ ...form, key_fact: e.target.value })}
            placeholder="যেমন: ফরম পূরণের শেষ তারিখ ৩০ ডিসেম্বর, ফি ১,২০০ টাকা" />
        </Field>
        <Field label="বিস্তারিত (থাকলে)">
          <textarea rows={3} value={form.details}
            onChange={(e) => setForm({ ...form, details: e.target.value })}
            placeholder="কী, কাদের জন্য, কোথায় জমা দিতে হবে — সংক্ষেপে" />
        </Field>
        <div className="grid2">
          <Field label="ধরন">
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {NOTICE_CATS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
            </select>
          </Field>
          <Field label="গুরুত্বপূর্ণ তারিখ (থাকলে)">
            <input type="date" value={form.important_date}
              onChange={(e) => setForm({ ...form, important_date: e.target.value })} />
          </Field>
        </div>
        <Field label="প্রতিষ্ঠান (বেছে নিলে ওই প্রতিষ্ঠানের ছাত্রদের জানানো হবে)">
          <select value={form.institute_id}
            onChange={(e) => setForm({ ...form, institute_id: e.target.value })}>
            <option value="">সব প্রতিষ্ঠান / নির্দিষ্ট নয়</option>
            {INST_OPTS.map((i) => (
              <option key={i.id} value={i.id}>{i.name}{i.district ? ` (${i.district})` : ""}</option>
            ))}
          </select>
        </Field>
        {!form.institute_id && (
          <Field label="প্রতিষ্ঠানের নাম লিখে দাও (তালিকায় না থাকলে)">
            <input value={form.institute_name}
              onChange={(e) => setForm({ ...form, institute_name: e.target.value })}
              placeholder="খালি রাখলে সবার জন্য" />
          </Field>
        )}
        <Field label="সোর্স লিংক (আবশ্যক)">
          <input value={form.source_url} inputMode="url" placeholder="https://…"
            onChange={(e) => setForm({ ...form, source_url: e.target.value })} />
        </Field>
        <Field label="সংযুক্তি / PDF লিংক (থাকলে)">
          <input value={form.attachment_url} inputMode="url" placeholder="https://…"
            onChange={(e) => setForm({ ...form, attachment_url: e.target.value })} />
        </Field>
        <button className="btn" style={{ width: "100%" }} onClick={submit} disabled={busy}>
          {busy ? "অপেক্ষা করো…" : editing ? "আপডেট সেভ করো" : "নোটিশ প্রকাশ করো"}
        </button>
        {editing && (
          <button className="btn btn-ghost" style={{ width: "100%", marginTop: 8 }} disabled={busy}
            onClick={() => { setEditing(null); setForm(emptyNoticeForm); }}>
            সম্পাদনা বাতিল করো
          </button>
        )}
      </div>

      <h2 className="section-title">
        {isMain ? "সব মডারেটর নোটিশ" : "আমার নোটিশ"} ({bnNum(items.length)})
      </h2>
      {loading ? <Loading /> : items.length === 0 ? (
        <Empty icon="notice" title="এখনো কোনো নোটিশ প্রকাশ হয়নি"
          sub="উপরে ফর্ম পূরণ করে প্রথম নোটিশটি প্রকাশ করো।" />
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {items.map((n) => (
            <div key={n.id} className="card">
              <div className="row" style={{ flexWrap: "wrap", gap: 6, marginBottom: 6 }}>
                <span className="chip chip-blue">মডারেটর</span>
                <span className="chip">{NOTICE_CATS.find((c) => c.key === n.category)?.label ?? "অন্যান্য"}</span>
                {n.hidden && <span className="chip chip-red">লুকানো আছে</span>}
                {n.important_date && <span className="chip chip-amber">{bnDate(n.important_date)}</span>}
              </div>
              <b>{n.key_fact ?? n.title}</b>
              {n.key_fact && n.key_fact !== n.title && <div className="small muted">{n.title}</div>}
              <div className="small muted" style={{ marginTop: 4 }}>
                {n.institute_name ? `${n.institute_name} · ` : ""}
                প্রকাশ করেছেন: {n.contributor_name ?? "মডারেটর"} · {bnDate(n.created_at)} ·{" "}
                <a href={n.url} target="_blank" rel="noreferrer" style={{ color: "var(--teal)", fontWeight: 700 }}>সোর্স</a>
              </div>
              <div className="spread" style={{ marginTop: 12, gap: 8, flexWrap: "wrap" }}>
                <div className="row" style={{ gap: 8 }}>
                  <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => startEdit(n)}>
                    <Icon name="edit" size={15} /> সম্পাদনা
                  </button>
                  <button className="btn btn-ghost btn-sm" disabled={busy}
                    onClick={() => { if (confirm("এই নোটিশটি মুছে ফেলবে?")) act(() => api(`content/notices/${n.id}`, { method: "DELETE" }), "নোটিশ মুছে ফেলা হয়েছে"); }}>
                    <Icon name="trash" size={15} /> মুছো
                  </button>
                </div>
                <Toggle on={!n.hidden} label="নোটিশ দেখাও/লুকাও"
                  onChange={(v) => act(
                    () => api(`content/notices/${n.id}/hide`, { method: "POST", body: JSON.stringify({ hidden: !v }) }),
                    v ? "নোটিশ দেখানো হচ্ছে" : "নোটিশ লুকানো হয়েছে",
                  )} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------- Moderator info (add_info)
const INFO_CATS = ["ভর্তি", "ফি", "পরীক্ষা", "রেজাল্ট", "উপবৃত্তি", "সাধারণ"];
type ModInfo = {
  id: string; title: string; category: string; body: string; source_url: string;
  contributor_id: string | null; contributor_name: string | null;
  hidden: boolean; created_at: string;
};
const emptyInfoForm = { title: "", category: "সাধারণ", body: "", source_url: "" };

function ModeratorInfo({ admin }: { admin: Admin }) {
  const [items, setItems] = useState<ModInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyInfoForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isMain = admin.role === "main";

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const j = await api<{ items: ModInfo[] }>("content/info");
      setItems(j.items);
    } catch (e) {
      toast(e instanceof Error ? e.message : "লোড করা গেল না");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const submit = async () => {
    if (form.title.trim().length < 5) return toast("তথ্যের শিরোনাম আরেকটু বড় করে লিখো");
    if (form.body.trim().length < 10) return toast("বিস্তারিত লিখো");
    if (!/^https?:\/\/.+\..+/.test(form.source_url.trim()))
      return toast("সোর্স লিংক আবশ্যক — সঠিক লিংক দাও");
    setBusy(true);
    try {
      if (editing) {
        await api(`content/info/${editing}`, { method: "PATCH", body: JSON.stringify(form) });
        toast("তথ্য আপডেট হয়েছে");
      } else {
        await api("content/info", { method: "POST", body: JSON.stringify(form) });
        toast("তথ্য প্রকাশ হয়েছে — তথ্য ভান্ডারে দেখা যাবে");
      }
      setForm(emptyInfoForm);
      setEditing(null);
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : "হলো না");
    } finally {
      setBusy(false);
    }
  };

  const act = async (fn: () => Promise<unknown>, msg: string) => {
    setBusy(true);
    try { await fn(); toast(msg); load(); }
    catch (e) { toast(e instanceof Error ? e.message : "হলো না"); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <div className="card">
        <div style={{ fontWeight: 800, fontSize: 17 }}>
          {editing ? "তথ্য সম্পাদনা করো" : "নতুন তথ্য প্রকাশ করো"}
        </div>
        <div className="small muted" style={{ margin: "4px 0 14px" }}>
          তথ্যটি তথ্য ভান্ডারের <b>মডারেটরদের তথ্য</b> অংশে তোমার নাম ও সোর্স লিংকসহ
          দেখা যাবে। সোর্স লিংক ছাড়া তথ্য প্রকাশ করা যাবে না।
        </div>
        <Field label="শিরোনাম">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="যেমন: উপবৃত্তির আবেদনের নিয়ম" />
        </Field>
        <Field label="ধরন">
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {INFO_CATS.map((c) => <option key={c} value={c}>{c}</option>)}
            {!INFO_CATS.includes(form.category) && <option value={form.category}>{form.category}</option>}
          </select>
        </Field>
        <Field label="বিস্তারিত">
          <textarea rows={5} value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            placeholder="ছাত্রদের কাজে লাগবে এমনভাবে সহজ বাংলায় লিখো" />
        </Field>
        <Field label="সোর্স লিংক (আবশ্যক)">
          <input value={form.source_url} inputMode="url" placeholder="https://…"
            onChange={(e) => setForm({ ...form, source_url: e.target.value })} />
        </Field>
        <button className="btn" style={{ width: "100%" }} onClick={submit} disabled={busy}>
          {busy ? "অপেক্ষা করো…" : editing ? "আপডেট সেভ করো" : "তথ্য প্রকাশ করো"}
        </button>
        {editing && (
          <button className="btn btn-ghost" style={{ width: "100%", marginTop: 8 }} disabled={busy}
            onClick={() => { setEditing(null); setForm(emptyInfoForm); }}>
            সম্পাদনা বাতিল করো
          </button>
        )}
      </div>

      <h2 className="section-title">
        {isMain ? "সব মডারেটর তথ্য" : "আমার তথ্য"} ({bnNum(items.length)})
      </h2>
      {loading ? <Loading /> : items.length === 0 ? (
        <Empty icon="book" title="এখনো কোনো তথ্য প্রকাশ হয়নি"
          sub="উপরে ফর্ম পূরণ করে প্রথম তথ্যটি প্রকাশ করো।" />
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {items.map((it) => (
            <div key={it.id} className="card">
              <div className="row" style={{ flexWrap: "wrap", gap: 6, marginBottom: 6 }}>
                <span className="chip chip-blue">মডারেটর</span>
                <span className="chip">{it.category}</span>
                {it.hidden && <span className="chip chip-red">লুকানো আছে</span>}
              </div>
              <b>{it.title}</b>
              <p className="small muted" style={{ margin: "6px 0 0", whiteSpace: "pre-wrap" }}>{it.body}</p>
              <div className="small muted" style={{ marginTop: 6 }}>
                দিয়েছেন: {it.contributor_name ?? "মডারেটর"} · {bnDate(it.created_at)} ·{" "}
                <a href={it.source_url} target="_blank" rel="noreferrer" style={{ color: "var(--teal)", fontWeight: 700 }}>সোর্স</a>
              </div>
              <div className="spread" style={{ marginTop: 12, gap: 8, flexWrap: "wrap" }}>
                <div className="row" style={{ gap: 8 }}>
                  <button className="btn btn-ghost btn-sm" disabled={busy}
                    onClick={() => {
                      setEditing(it.id);
                      setForm({ title: it.title, category: it.category, body: it.body, source_url: it.source_url });
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}>
                    <Icon name="edit" size={15} /> সম্পাদনা
                  </button>
                  <button className="btn btn-ghost btn-sm" disabled={busy}
                    onClick={() => { if (confirm("এই তথ্যটি মুছে ফেলবে?")) act(() => api(`content/info/${it.id}`, { method: "DELETE" }), "তথ্য মুছে ফেলা হয়েছে"); }}>
                    <Icon name="trash" size={15} /> মুছো
                  </button>
                </div>
                <Toggle on={!it.hidden} label="তথ্য দেখাও/লুকাও"
                  onChange={(v) => act(
                    () => api(`content/info/${it.id}/hide`, { method: "POST", body: JSON.stringify({ hidden: !v }) }),
                    v ? "তথ্য দেখানো হচ্ছে" : "তথ্য লুকানো হয়েছে",
                  )} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
