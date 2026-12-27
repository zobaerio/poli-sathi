"use client";
// Hidden admin entry: a slim coloured bar (no visible "admin" text) placed by
// the result page next to "আমার সেভ করা রেজাল্ট". Tapping it opens the login
// sheet; on first run (no main admin yet) it offers the one-time setup form
// where the owner sets his own name/username/password.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./icons";
import { Field, Sheet, toast } from "./ui";

type Mode = "checking" | "setup" | "login" | "invite" | "unconfigured";

export function AdminEntryBar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("checking");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    display_name: "",
    username: "zobaerio",
    password: "",
    confirm: "",
    code: "",
  });

  const openSheet = async () => {
    setOpen(true);
    setError("");
    setMode("checking");
    try {
      const res = await fetch("/api/admin/status", { cache: "no-store" });
      const j = await res.json();
      if (!j.configured) setMode("unconfigured");
      else setMode(j.needs_setup ? "setup" : "login");
    } catch {
      setMode("unconfigured");
    }
  };

  const submit = async () => {
    setError("");
    if (mode === "setup" || mode === "invite") {
      if (!form.display_name.trim()) return setError("নাম দাও।");
      if (form.password.length < 8) return setError("পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।");
      if (form.password !== form.confirm) return setError("দুইবার দেওয়া পাসওয়ার্ড মিলছে না।");
    }
    if (!form.username.trim()) return setError("ইউজারনেম দাও।");
    if (!form.password) return setError("পাসওয়ার্ড দাও।");
    if (mode === "invite" && !form.code.trim()) return setError("ইনভাইট কোড দাও।");

    const path =
      mode === "setup" ? "/api/admin/setup"
      : mode === "invite" ? "/api/admin/invite/accept"
      : "/api/admin/login";
    setBusy(true);
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          display_name: form.display_name.trim(),
          username: form.username.trim().toLowerCase(),
          password: form.password,
          code: form.code.trim(),
        }),
      });
      const j = await res.json();
      if (!res.ok) return setError(j.error ?? "কিছু একটা ভুল হয়েছে। আবার চেষ্টা করো।");
      toast(mode === "setup" ? "মেইন অ্যাডমিন তৈরি হয়েছে — স্বাগতম!" : "লগইন হয়েছে");
      setOpen(false);
      setForm({ display_name: "", username: "zobaerio", password: "", confirm: "", code: "" });
      router.push("/admin");
    } catch {
      setError("ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করো।");
    } finally {
      setBusy(false);
    }
  };

  const title =
    mode === "setup" ? "মেইন অ্যাডমিন সেটআপ"
    : mode === "invite" ? "ইনভাইট কোড দিয়ে যোগ দাও"
    : "অ্যাডমিন লগইন";

  return (
    <>
      <button className="hidden-bar" aria-label="" onClick={openSheet} />
      {open && (
        <Sheet title={title} onClose={() => setOpen(false)}>
          {mode === "checking" && <div className="empty muted">একটু অপেক্ষা করো…</div>}

          {mode === "unconfigured" && (
            <div className="small muted" style={{ textAlign: "center", padding: "18px 6px" }}>
              সার্ভার এখনো সেটআপ হয়নি। সেটআপ সম্পন্ন হলে এখান থেকে লগইন করা যাবে।
            </div>
          )}

          {(mode === "setup" || mode === "login" || mode === "invite") && (
            <div>
              <div style={{ display: "flex", justifyContent: "center", color: "var(--teal2)", marginBottom: 12 }}>
                <Icon name="shield" size={44} />
              </div>
              {mode === "setup" && (
                <div className="small" style={{ background: "var(--surface2)", borderRadius: 12, padding: "10px 12px", marginBottom: 14 }}>
                  প্রথমবারের সেটআপ: নিজের নাম, ইউজারনেম ও পাসওয়ার্ড নিজেই ঠিক করে দাও।
                  এই অ্যাকাউন্টটিই হবে একমাত্র <b>মেইন অ্যাডমিন</b>। পাসওয়ার্ডটি কোথাও লিখে রাখো —
                  এটি আর কেউ জানবে না, ফেরত পাওয়ারও ব্যবস্থা নেই।
                </div>
              )}
              {mode === "invite" && (
                <div className="small" style={{ background: "var(--surface2)", borderRadius: 12, padding: "10px 12px", marginBottom: 14 }}>
                  মেইন অ্যাডমিনের দেওয়া একবার-ব্যবহারযোগ্য ইনভাইট কোডটি দাও, সঙ্গে নিজের নাম,
                  ইউজারনেম ও পাসওয়ার্ড ঠিক করে নাও।
                </div>
              )}

              {mode === "invite" && (
                <Field label="ইনভাইট কোড *">
                  <input value={form.code} autoCapitalize="characters"
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    placeholder="XXXX-XXXX-XXXX-XXXX" style={{ letterSpacing: 1 }} />
                </Field>
              )}
              {(mode === "setup" || mode === "invite") && (
                <Field label="তোমার নাম *">
                  <input value={form.display_name}
                    onChange={(e) => setForm({ ...form, display_name: e.target.value })}
                    placeholder="যেমন: যোবায়ের হাসান" />
                </Field>
              )}
              <Field label="ইউজারনেম *">
                <input value={form.username} autoCapitalize="none" autoCorrect="off"
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="zobaerio" />
              </Field>
              <Field label="পাসওয়ার্ড *">
                <input type="password" value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={mode === "login" ? "পাসওয়ার্ড" : "কমপক্ষে ৮ অক্ষর"}
                  onKeyDown={(e) => { if (e.key === "Enter" && mode === "login") submit(); }} />
              </Field>
              {(mode === "setup" || mode === "invite") && (
                <Field label="পাসওয়ার্ড আবার দাও *">
                  <input type="password" value={form.confirm}
                    onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                    placeholder="একই পাসওয়ার্ড আবার" />
                </Field>
              )}

              {error && (
                <div className="small" style={{ background: "#fee2e2", color: "#991b1b", borderRadius: 12, padding: "10px 12px", marginBottom: 12 }}>
                  {error}
                </div>
              )}
              <button className="btn" style={{ width: "100%" }} onClick={submit} disabled={busy}>
                {busy ? "অপেক্ষা করো…"
                  : mode === "setup" ? "মেইন অ্যাডমিন তৈরি করো"
                  : mode === "invite" ? "যোগ দাও"
                  : "লগইন করো"}
              </button>

              {mode === "login" && (
                <button type="button" onClick={() => { setMode("invite"); setError(""); }}
                  style={{ background: "none", border: "none", color: "var(--teal)", fontWeight: 700, width: "100%", marginTop: 14, padding: 6 }}>
                  ইনভাইট কোড আছে? মডারেটর হিসেবে যোগ দাও
                </button>
              )}
              {mode === "invite" && (
                <button type="button" onClick={() => { setMode("login"); setError(""); }}
                  style={{ background: "none", border: "none", color: "var(--teal)", fontWeight: 700, width: "100%", marginTop: 14, padding: 6 }}>
                  ফিরে যাও লগইনে
                </button>
              )}
            </div>
          )}
        </Sheet>
      )}
    </>
  );
}
