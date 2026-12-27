"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth, localProfile } from "@/lib/auth";
import { supabaseBrowser } from "@/lib/supabase/client";
import { SEMESTERS } from "@/lib/bangla";
import type { Profile } from "@/lib/types";
import { Icon, IconBadge } from "@/components/icons";
import { toast } from "@/components/ui";
import { ThemeToggle } from "@/components/nav";

const MENU = [
  { href: "/fee", label: "ফি সার্ভিস", sub: "প্রতিষ্ঠানের ফি দেখো ও জমা দাও", icon: "wallet" },
  { href: "/result", label: "রেজাল্ট", sub: "বোর্ডের অফিসিয়াল রেজাল্ট দেখো", icon: "result" },
  { href: "/gpa", label: "GPA / CGPA হিসাব", sub: "বিষয়ভিত্তিক হিসাব", icon: "calc" },
  { href: "/exam", label: "পরীক্ষার রুটিন", sub: "নিজের রুটিন ও কাউন্টডাউন", icon: "exam" },
  { href: "/deadlines", label: "ডেডলাইন", sub: "ফি, ফর্ম ফিলাপের রিমাইন্ডার", icon: "calendar" },
  { href: "/documents", label: "ডকুমেন্ট", sub: "জরুরি কাগজপত্রের চেকলিস্ট", icon: "folder" },
  { href: "/contacts", label: "যোগাযোগ", sub: "শিক্ষক ও অফিসের নম্বর", icon: "phone" },
  { href: "/info", label: "গাইডলাইন ও তথ্য ভান্ডার", sub: "ভর্তি, উপবৃত্তি, নিয়মকানুন", icon: "book" },
  { href: "/notifications", label: "নোটিফিকেশন", sub: "নতুন নোটিশের খবর", icon: "bell" },
  { href: "/profile", label: "প্রোফাইল", sub: "নিজের তথ্য ও ডিরেক্টরি সেটিং", icon: "user" },
  { href: "/privacy", label: "প্রাইভেসি পলিসি", sub: "তোমার তথ্য কীভাবে থাকে", icon: "shield" },
];

export default function MorePage() {
  const { configured, loading, userId, email, profile, refreshProfile } = useAuth();
  const [localProf, setLocalProf] = useState<Profile | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const router = useRouter();
  const prof = profile ?? localProf;

  useEffect(() => { setLocalProf(localProfile()); }, []);
  useEffect(() => {
    if (!userId) { setIsOwner(false); return; }
    fetch("/api/admin/owner-status", { cache: "no-store" })
      .then((r) => r.json()).then((j) => setIsOwner(j.is_owner === true))
      .catch(() => setIsOwner(false));
  }, [userId]);

  const logout = async () => {
    const sb = supabaseBrowser();
    if (sb) await sb.auth.signOut();
    await refreshProfile();
    toast("লগআউট হয়েছে");
    router.push("/");
  };

  return (
    <div className="fadein">
      <div className="spread" style={{ margin: "6px 0 14px" }}>
        <h1 className="h-title">আরও</h1>
        <div style={{ background: "linear-gradient(135deg,var(--teal2),var(--indigo))", borderRadius: 15 }}>
          <ThemeToggle />
        </div>
      </div>

      {/* Profile / login summary */}
      <section className="hero" style={{ marginBottom: 16 }}>
        <div className="row" style={{ gap: 14 }}>
          <span className="glass" style={{ width: 58, height: 58, borderRadius: 19, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flex: "none" }}>
            <Icon name="cap" size={30} />
          </span>
          <div style={{ minWidth: 0 }}>
            {loading ? (
              <div style={{ fontWeight: 700 }}>লোড হচ্ছে…</div>
            ) : prof ? (
              <>
                <div style={{ fontWeight: 800, fontSize: 19 }}>{prof.display_name}</div>
                <div className="small" style={{ opacity: 0.92 }}>
                  {prof.institute_name}
                  {prof.department ? ` • ${prof.department}` : ""}
                  {prof.semester ? ` • ${SEMESTERS[prof.semester - 1] ?? ""} সেমিস্টার` : ""}
                </div>
                <div className="small" style={{ opacity: 0.85 }}>
                  {userId ? `লগইন করা আছে${email ? ` (${email})` : ""}` : "শুধু এই ডিভাইসে সেভ আছে"}
                </div>
              </>
            ) : (
              <>
                <div style={{ fontWeight: 800, fontSize: 19 }}>প্রোফাইল সেট করা নেই</div>
                <div className="small" style={{ opacity: 0.92 }}>
                  প্রোফাইল সেট করলে প্রতিষ্ঠানের ফি আর নোটিশ সাজিয়ে দেখাব।
                </div>
              </>
            )}
          </div>
        </div>
        <div className="row" style={{ marginTop: 14, gap: 10 }}>
          <Link href="/profile" className="btn btn-sm" style={{ background: "#fff", color: "#0b6e5d", boxShadow: "none", flex: 1 }}>
            <Icon name="user" size={16} /> প্রোফাইল
          </Link>
          {configured && (userId ? (
            <button className="btn btn-sm glass" style={{ color: "#fff", boxShadow: "none", flex: 1 }} onClick={logout}>
              লগআউট
            </button>
          ) : (
            <Link href="/login" className="btn btn-sm glass" style={{ color: "#fff", boxShadow: "none", flex: 1 }}>
              লগইন করো
            </Link>
          ))}
        </div>
        {!configured && (
          <div className="small" style={{ marginTop: 10, opacity: 0.9 }}>
            সার্ভার সংযোগ চালু হলেই লগইন করা যাবে — ততদিন তথ্য এই ডিভাইসেই থাকবে।
          </div>
        )}
      </section>

      <div style={{ display: "grid", gap: 10 }}>
        {isOwner && (
          <Link href="/admin" className="card spread" style={{ padding: "12px 14px", border: "2px solid var(--teal2)" }}>
            <div className="row">
              <IconBadge name="shield" i={0} size={46} />
              <div>
                <div style={{ fontWeight: 800 }}>মেইন অ্যাডমিন প্যানেল</div>
                <div className="small muted">ফি অর্ডার, মডারেটর, নোটিশ — সব নিয়ন্ত্রণ</div>
              </div>
            </div>
            <span style={{ color: "var(--muted)" }}><Icon name="chev" size={19} /></span>
          </Link>
        )}
        {MENU.map((m, i) => (
          <Link key={m.href} href={m.href} className="card spread" style={{ padding: "12px 14px" }}>
            <div className="row" style={{ minWidth: 0 }}>
              <IconBadge name={m.icon} i={i} size={46} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700 }}>{m.label}</div>
                <div className="small muted">{m.sub}</div>
              </div>
            </div>
            <span style={{ color: "var(--muted)" }}><Icon name="chev" size={19} /></span>
          </Link>
        ))}

        <button className="card spread" style={{ padding: "12px 14px", textAlign: "left", width: "100%" }}
          onClick={() => setAboutOpen((v) => !v)}>
          <div className="row">
            <IconBadge name="spark" i={5} size={46} />
            <div>
              <div style={{ fontWeight: 700 }}>অ্যাপ সম্পর্কে</div>
              <div className="small muted">পলি সাথী কী ও কেন</div>
            </div>
          </div>
          <span style={{ color: "var(--muted)", transform: aboutOpen ? "rotate(90deg)" : "none", transition: "transform .2s" }}>
            <Icon name="chev" size={19} />
          </span>
        </button>
        {aboutOpen && (
          <div className="card fadein">
            <p style={{ marginTop: 0 }}>
              <b>পলি সাথী</b> বাংলাদেশের পলিটেকনিক ছাত্রদের জন্য বাংলায় তৈরি একটি সঙ্গী অ্যাপ —
              সরকারি নোটিশ, নিজের প্রতিষ্ঠানের ফি, ডেডলাইন রিমাইন্ডার, পরীক্ষার রুটিন, GPA হিসাব
              আর ছাত্রদের চ্যাট এক জায়গায়।
            </p>
            <p className="small muted" style={{ marginBottom: 0 }}>
              আমরা কোনো নোটিশ, ফি বা তারিখ বানিয়ে দেখাই না — যা দেখো তা হয় অফিসিয়াল সূত্র থেকে,
              নয়তো যাচাই করা তথ্য। কোনো তথ্য ভুল মনে হলে নোটিশের মূল লিংক থেকে যাচাই করে নাও।
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
