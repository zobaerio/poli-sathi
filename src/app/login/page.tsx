"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Icon } from "@/components/icons";
import { Field, toast } from "@/components/ui";

export default function LoginPage() {
  const { configured } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const submit = async () => {
    const sb = supabaseBrowser();
    if (!sb) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { toast("সঠিক ইমেইল লেখো"); return; }
    if (password.length < 6) { toast("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে"); return; }
    setBusy(true);
    setNotice("");
    try {
      if (mode === "login") {
        const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
        if (error) {
          setNotice("লগইন হয়নি — ইমেইল বা পাসওয়ার্ড মেলেনি। আবার চেষ্টা করো।");
        } else {
          toast("লগইন হয়েছে ✓ স্বাগতম!");
          router.push("/");
          router.refresh();
        }
      } else {
        const { data, error } = await sb.auth.signUp({
          email: email.trim(), password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (error) {
          setNotice("অ্যাকাউন্ট খোলা যায়নি — এই ইমেইলে হয়তো আগেই অ্যাকাউন্ট আছে। লগইন করে দেখো।");
        } else if (data.session) {
          toast("অ্যাকাউন্ট তৈরি হয়েছে ✓ স্বাগতম!");
          router.push("/");
          router.refresh();
        } else {
          setNotice("অ্যাকাউন্ট তৈরি হয়েছে! ইমেইলে পাঠানো লিংকে ক্লিক করে যাচাই শেষ করো, তারপর লগইন করো।");
          setMode("login");
        }
      }
    } finally {
      setPassword("");
      setBusy(false);
    }
  };

  const google = async () => {
    const sb = supabaseBrowser();
    if (!sb) return;
    setBusy(true);
    const { error } = await sb.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback${(() => { const n = new URLSearchParams(window.location.search).get("next"); return n && n.startsWith("/") && !n.startsWith("//") ? `?next=${encodeURIComponent(n)}` : ""; })()}` },
    });
    if (error) { setBusy(false); setNotice("Google লগইন শুরু করা যায়নি — আবার চেষ্টা করো।"); }
  };

  return (
    <div className="fadein">
      <section className="hero" style={{ textAlign: "center", marginBottom: 16 }}>
        <span className="glass" style={{ width: 68, height: 68, borderRadius: 22, display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
          <Icon name="cap" size={36} />
        </span>
        <h1 style={{ margin: "12px 0 4px", fontSize: 26 }}>পলি সাথীতে স্বাগতম</h1>
        <div className="small" style={{ opacity: 0.92 }}>
          লগইন করলে তোমার ডেডলাইন, রুটিন আর ডকুমেন্ট সব ডিভাইসে পাবে, চ্যাটেও যোগ দিতে পারবে।
        </div>
      </section>

      {!configured ? (
        <div className="card" style={{ textAlign: "center", padding: "28px 18px" }}>
          <div style={{ color: "#b45309", display: "flex", justifyContent: "center" }}>
            <Icon name="bell" size={42} />
          </div>
          <div style={{ fontWeight: 800, fontSize: 18, marginTop: 8 }}>লগইন এখনো চালু হয়নি</div>
          <p className="muted small">
            সার্ভার সংযোগ চালু হলেই ইমেইল বা Google দিয়ে লগইন করা যাবে।
            ততদিন অ্যাপের বাকি সবকিছু এই ডিভাইসেই ব্যবহার করতে পারবে — তথ্য এই ফোনেই সেভ থাকবে।
          </p>
          <Link href="/" className="btn" style={{ width: "100%" }}>হোমে ফিরে যাও</Link>
        </div>
      ) : (
        <div className="card">
          <div className="grid2" style={{ marginBottom: 18 }}>
            <button className={`btn ${mode === "login" ? "" : "btn-ghost"}`}
              onClick={() => { setMode("login"); setNotice(""); }}>লগইন</button>
            <button className={`btn ${mode === "signup" ? "" : "btn-ghost"}`}
              onClick={() => { setMode("signup"); setNotice(""); }}>নতুন অ্যাকাউন্ট</button>
          </div>

          <Field label="ইমেইল">
            <input type="email" autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </Field>
          <Field label="পাসওয়ার্ড">
            <input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="কমপক্ষে ৬ অক্ষর"
              onKeyDown={(e) => { if (e.key === "Enter") submit(); }} />
          </Field>

          {notice && (
            <div className="card small" style={{
              marginBottom: 14, borderColor: "#fde68a",
              background: "color-mix(in srgb,#fef3c7 55%,var(--surface))",
            }}>{notice}</div>
          )}

          <button className="btn" style={{ width: "100%" }} disabled={busy} onClick={submit}>
            {busy ? "অপেক্ষা করো…" : mode === "login" ? "লগইন করো" : "অ্যাকাউন্ট খোলো"}
          </button>

          <div className="row" style={{ margin: "18px 0", gap: 12 }}>
            <span style={{ flex: 1, height: 1, background: "var(--border)" }} />
            <span className="small muted">অথবা</span>
            <span style={{ flex: 1, height: 1, background: "var(--border)" }} />
          </div>

          <button className="btn btn-ghost" style={{ width: "100%" }} disabled={busy} onClick={google}>
            <Icon name="globe" size={19} /> Google দিয়ে চালিয়ে যাও
          </button>

          <p className="small muted" style={{ textAlign: "center", marginBottom: 0 }}>
            লগইন ছাড়াও অ্যাপ ব্যবহার করা যায় — তখন তথ্য শুধু এই ডিভাইসে থাকে।{" "}
            <Link href="/" style={{ color: "var(--teal)", fontWeight: 700 }}>হোমে যাও</Link>
          </p>
        </div>
      )}
    </div>
  );
}
