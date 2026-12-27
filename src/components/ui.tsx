"use client";
import { useEffect, useState } from "react";
import { Icon } from "./icons";

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="spread" style={{ marginBottom: 14 }}>
          <h3 style={{ margin: 0, fontSize: 19 }}>{title}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="বন্ধ করো"><Icon name="x" size={18} /></button>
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
  useEffect(() => {
    toastFn = (m) => { setMsg(m); setTimeout(() => setMsg(""), 3200); };
    return () => { toastFn = null; };
  }, []);
  return msg ? <div className="toast">{msg}</div> : null;
}

export function Empty({ icon = "spark", title, sub }: { icon?: string; title: string; sub?: string }) {
  return (
    <div className="empty card">
      <div style={{ color: "var(--teal2)", display: "flex", justifyContent: "center" }}><Icon name={icon} size={46} /></div>
      <div style={{ fontWeight: 700, color: "var(--text)", marginTop: 8 }}>{title}</div>
      {sub && <div className="small" style={{ marginTop: 4 }}>{sub}</div>}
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
  return <div style={{ marginBottom: 14 }}><label>{label}</label>{children}</div>;
}

export function Loading({ text = "লোড হচ্ছে…" }: { text?: string }) {
  return <div className="empty"><div className="muted">{text}</div></div>;
}

/** Honest banner shown when Supabase env is not wired yet. */
export function OfflineBanner() {
  return (
    <div className="card" style={{ borderColor: "#fde68a", background: "color-mix(in srgb,#fef3c7 55%,var(--surface))", marginBottom: 14 }}>
      <div className="row"><span style={{ color: "#b45309" }}><Icon name="bell" size={22} /></span>
        <div className="small"><b>সার্ভার সংযোগ এখনো চালু হয়নি।</b> তথ্য ভান্ডার ও গাইডলাইন দেখা যাবে; লগইন, চ্যাট ও সেভ করা তথ্য সংযোগ চালু হলেই কাজ করবে।</div>
      </div>
    </div>
  );
}
