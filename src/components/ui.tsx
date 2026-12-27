"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [onClose]);
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="spread sheet-head">
          <h3>{title}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="বন্ধ করো"><Icon name="x" size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

let toastFn: ((msg: string) => void) | null = null;
export function toast(msg: string) { toastFn?.(msg); }
export function ToastHost() {
  const [msg, setMsg] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    toastFn = (m) => {
      setMsg(m);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setMsg(""), 3200);
    };
    return () => { toastFn = null; if (timer.current) clearTimeout(timer.current); };
  }, []);
  return msg ? (
    <div className="toast" role="status" aria-live="polite">
      <span style={{ flex: "none", display: "flex", width: 26, height: 26, borderRadius: 9, alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,.2)", border: "1px solid rgba(255,255,255,.3)" }}>
        <Icon name="check" size={15} />
      </span>
      <span>{msg}</span>
    </div>
  ) : null;
}

export function Empty({ icon = "spark", title, sub }: { icon?: string; title: string; sub?: string }) {
  return (
    <div className="empty card fadein">
      <div className="empty-halo"><Icon name={icon} size={42} /></div>
      <div style={{ fontWeight: 700, fontSize: 16.5, color: "var(--text)", marginTop: 14 }}>{title}</div>
      {sub && <div className="small" style={{ marginTop: 4, maxWidth: 340, marginInline: "auto" }}>{sub}</div>}
    </div>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" className={`toggle ${on ? "on" : ""}`} aria-label={label ?? "টগল"} aria-pressed={on}
      onClick={() => onChange(!on)} />
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="field"><label>{label}</label>{children}</div>;
}

export function Loading({ text = "লোড হচ্ছে…" }: { text?: string }) {
  return (
    <div aria-busy="true" aria-label={text}>
      <div className="skeleton-card" style={{ marginBottom: 12 }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <div className="skeleton" style={{ width: 52, height: 52, borderRadius: 16, flex: "none" }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="skeleton skeleton-line" style={{ width: "72%" }} />
            <div className="skeleton skeleton-line" style={{ width: "48%" }} />
          </div>
        </div>
        <div className="skeleton skeleton-line" style={{ width: "92%", marginTop: 14 }} />
        <div className="skeleton skeleton-line" style={{ width: "64%" }} />
      </div>
      <div className="muted small" style={{ textAlign: "center" }}>{text}</div>
    </div>
  );
}

/** Honest banner shown when Supabase env is not wired yet. */
export function OfflineBanner() {
  return (
    <div className="card fadein" style={{
      borderColor: "#f5d67b", marginBottom: 14,
      background: "linear-gradient(140deg,color-mix(in srgb,#fef3c7 72%,var(--surface)),color-mix(in srgb,#fde68a 42%,var(--surface)))",
      boxShadow: "0 14px 30px -16px rgba(217,119,6,.55)",
    }}>
      <div className="row" style={{ alignItems: "flex-start" }}>
        <span style={{ flex: "none", display: "flex", width: 38, height: 38, borderRadius: 13, alignItems: "center", justifyContent: "center", color: "#fff", background: "linear-gradient(140deg,#fbbf24,#ea580c)", boxShadow: "0 10px 20px -8px rgba(234,88,12,.65),inset 0 1px 0 rgba(255,255,255,.45)" }}>
          <Icon name="bell" size={20} />
        </span>
        <div className="small" style={{ minWidth: 0 }}><b>সার্ভার সংযোগ এখনো চালু হয়নি।</b> তথ্য ভান্ডার ও গাইডলাইন দেখা যাবে; লগইন, চ্যাট ও সেভ করা তথ্য সংযোগ চালু হলেই কাজ করবে।</div>
      </div>
    </div>
  );
}
