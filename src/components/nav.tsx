"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./icons";

const ITEMS = [
  { href: "/", label: "হোম", icon: "home" },
  { href: "/chat", label: "চ্যাট", icon: "chat" },
  { href: "/deadlines", label: "ডেডলাইন", icon: "calendar" },
  { href: "/notices", label: "নোটিশ", icon: "notice" },
  { href: "/info", label: "তথ্য", icon: "book" },
  { href: "/more", label: "আরও", icon: "grid" },
];
export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="bottom-nav" aria-label="প্রধান মেনু">
      {ITEMS.map((it) => {
        const on = it.href === "/" ? path === "/" : path.startsWith(it.href);
        return (
          <Link key={it.href} href={it.href} className={`nav-item ${on ? "on" : ""}`}
            aria-current={on ? "page" : undefined}>
            <span className="nav-ico"><Icon name={it.icon} size={22} /></span>
            <span>{it.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.dataset.theme === "dark"); }, []);
  const toggle = () => {
    const el = document.documentElement;
    const next = el.dataset.theme === "dark" ? "light" : "dark";
    el.dataset.theme = next;
    setDark(next === "dark");
    try { localStorage.setItem("ps-theme", next); } catch { /* ignore */ }
  };
  return (
    <button onClick={toggle} aria-label={dark ? "লাইট মোড" : "ডার্ক মোড"} aria-pressed={dark}
      className="glass theme-toggle"
      style={{ width: 44, height: 44, borderRadius: 15, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flex: "none" }}>
      <Icon name={dark ? "sun" : "moon"} size={21} />
    </button>
  );
}
