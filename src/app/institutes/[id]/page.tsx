"use client";
// প্রতিষ্ঠান বিস্তারিত — registry facts, verified fees only (honest empty
// otherwise), collected notices, follow, share, institute chat room.
import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { INSTITUTES } from "@/lib/seed-data";
import { useAuth } from "@/lib/auth";
import { supabaseBrowser } from "@/lib/supabase/client";
import type { FeeDirectoryEntry, Institute, OfficialNotice } from "@/lib/types";
import { feeTypeLabel } from "@/lib/types";
import { bnDate, bnDaysLeft, bnMoney, bnNum } from "@/lib/bangla";
import { Icon, IconBadge } from "@/components/icons";
import { Empty, Loading, toast } from "@/components/ui";

const lsGet = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export default function InstituteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { configured, userId } = useAuth();
  const seed = INSTITUTES.find((i) => i.id === id);
  const [inst, setInst] = useState<Institute | undefined>(seed);
  const [notices, setNotices] = useState<OfficialNotice[]>([]);
  const [fees, setFees] = useState<FeeDirectoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);

  useEffect(() => {
    setFollowing(lsGet<string[]>("ps-notice-follows", []).includes(`institute:${id}`));
    const sb = supabaseBrowser();
    if (!sb) {
      setLoading(false);
      return;
    }
    (async () => {
      const [instRes, noticeRes, feeRes] = await Promise.all([
        sb.from("institutes").select("*").eq("id", id).maybeSingle(),
        sb.from("official_notices").select("*").eq("hidden", false)
          .eq("source", "institute").eq("institute_id", id)
          .order("published_at", { ascending: false, nullsFirst: false })
          .order("created_at", { ascending: false }).limit(30),
        sb.from("fee_directory").select("*").eq("status", "verified")
          .eq("institute_id", id).order("created_at", { ascending: false }).limit(30),
      ]);
      if (instRes.data) setInst(instRes.data as Institute);
      setNotices((noticeRes.data ?? []) as OfficialNotice[]);
      setFees((feeRes.data ?? []) as FeeDirectoryEntry[]);
      if (userId) {
        const { data } = await sb
          .from("notice_follows")
          .select("follow_key")
          .eq("user_id", userId)
          .eq("follow_key", `institute:${id}`)
          .maybeSingle();
        if (data) setFollowing(true);
      }
      setLoading(false);
    })();
  }, [id, userId]);

  const mapUrl = useMemo(
    () =>
      inst
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${inst.name_en}, ${inst.district}, Bangladesh`,
          )}`
        : "#",
    [inst],
  );

  if (!inst) {
    return (
      <div>
        <Link href="/institutes" className="row" style={{ fontWeight: 700, marginBottom: 14 }}>
          <Icon name="back" size={20} /> প্রতিষ্ঠান
        </Link>
        <Empty icon="building" title="এই প্রতিষ্ঠানটি পাওয়া গেল না" />
      </div>
    );
  }

  const toggleFollow = async () => {
    const key = `institute:${id}`;
    const next = !following;
    setFollowing(next);
    const list = lsGet<string[]>("ps-notice-follows", []);
    const updated = next ? [...new Set([...list, key])] : list.filter((f) => f !== key);
    try {
      localStorage.setItem("ps-notice-follows", JSON.stringify(updated));
    } catch {
      /* ignore */
    }
    const sb = supabaseBrowser();
    if (sb && userId) {
      if (next)
        await sb.from("notice_follows").insert({
          user_id: userId,
          follow_key: key,
          institute_id: id,
        });
      else
        await sb.from("notice_follows").delete().eq("user_id", userId).eq("follow_key", key);
    }
    toast(next ? "ফলো করা হয়েছে — নতুন নোটিশে জানানো হবে" : "ফলো বন্ধ করা হয়েছে");
  };

  const share = async () => {
    const text = `${inst.name_bn} (${inst.district}) — পলি সাথীতে প্রতিষ্ঠানের নোটিশ ও তথ্য দেখো`;
    try {
      if (navigator.share)
        await navigator.share({ title: inst.name_bn, text, url: window.location.href });
      else throw new Error("no share");
    } catch {
      await navigator.clipboard
        .writeText(`${text}\n${window.location.href}`)
        .catch(() => undefined);
      toast("কপি হয়ে গেছে");
    }
  };

  const collectorLine =
    inst.collector_status === "ok"
      ? `ওয়েবসাইট থেকে নোটিশ সংগ্রহ চলছে${inst.last_checked_at ? ` · শেষ যাচাই: ${bnDate(inst.last_checked_at)}` : ""}`
      : inst.collector_status === "unreachable"
        ? `প্রতিষ্ঠানের ওয়েবসাইটে এখন পৌঁছানো যাচ্ছে না${inst.last_checked_at ? ` · শেষ চেষ্টা: ${bnDate(inst.last_checked_at)}` : ""}`
        : inst.collector_status === "no_website"
          ? "ওয়েবসাইটের তথ্য এখনো পাওয়া যায়নি, তাই অটো-নোটিশ আসছে না।"
          : "নোটিশ সংগ্রহ এখনো শুরু হয়নি — শীঘ্রই চালু হবে।";

  return (
    <div>
      <Link href="/institutes" className="row" style={{ fontWeight: 700, marginBottom: 14 }}>
        <Icon name="back" size={20} /> প্রতিষ্ঠান
      </Link>

      <header className="hero" style={{ marginBottom: 16 }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <IconBadge name="building" i={0} size={56} />
          <div style={{ minWidth: 0 }}>
            <h1 className="h-title" style={{ fontSize: 23, lineHeight: 1.35 }}>{inst.name_bn}</h1>
            <div style={{ opacity: 0.92, fontSize: 14.5 }}>{inst.name_en}</div>
            <div className="row" style={{ gap: 6, marginTop: 8, flexWrap: "wrap" }}>
              <span className="chip" style={{ background: "rgba(255,255,255,.18)", color: "#fff", borderColor: "transparent" }}>
                <Icon name="pin" size={13} /> {inst.district} · {inst.division} বিভাগ
              </span>
              <span className="chip" style={{ background: "rgba(255,255,255,.18)", color: "#fff", borderColor: "transparent" }}>
                {inst.type === "government" ? "সরকারি" : "বেসরকারি"}
              </span>
            </div>
          </div>
        </div>
        <div className="row" style={{ marginTop: 16, gap: 8, flexWrap: "wrap" }}>
          <button
            className="btn btn-sm"
            style={{ background: "#fff", color: "var(--teal)" }}
            onClick={() => void toggleFollow()}
          >
            <Icon name="bell" size={16} /> {following ? "ফলো করা আছে" : "নোটিশ ফলো করো"}
          </button>
          <Link
            className="btn btn-sm"
            style={{ background: "rgba(255,255,255,.16)", color: "#fff", boxShadow: "none" }}
            href={`/chat?room=${encodeURIComponent(`institute:${id}`)}`}
          >
            <Icon name="chat" size={16} /> প্রতিষ্ঠানের চ্যাট
          </Link>
          <button
            className="btn btn-sm"
            style={{ background: "rgba(255,255,255,.16)", color: "#fff", boxShadow: "none" }}
            onClick={() => void share()}
          >
            <Icon name="share" size={16} /> শেয়ার
          </button>
        </div>
      </header>

      <section className="card">
        <h2 style={{ margin: "0 0 10px", fontSize: 17.5 }}>যোগাযোগ ও তথ্য</h2>
        <InfoRow label="জেলা / বিভাগ" value={`${inst.district} · ${inst.division}`} />
        {inst.address && <InfoRow label="ঠিকানা" value={inst.address} />}
        {inst.phone && (
          <div className="spread" style={{ padding: "7px 0" }}>
            <span className="muted small">ফোন</span>
            <a href={`tel:${inst.phone}`} style={{ fontWeight: 700, color: "var(--teal)" }}>
              {bnNum(inst.phone)}
            </a>
          </div>
        )}
        {inst.email && <InfoRow label="ইমেইল" value={inst.email} />}
        <div className="row" style={{ marginTop: 12, gap: 8, flexWrap: "wrap" }}>
          {inst.website && (
            <a className="btn btn-ghost btn-sm" href={inst.website} target="_blank" rel="noreferrer">
              <Icon name="globe" size={15} /> অফিসিয়াল ওয়েবসাইট
            </a>
          )}
          <a className="btn btn-ghost btn-sm" href={mapUrl} target="_blank" rel="noreferrer">
            <Icon name="pin" size={15} /> ম্যাপে দেখো
          </a>
        </div>
        <div className="small muted" style={{ marginTop: 12 }}>
          {inst.source ? `সোর্স: ${inst.source}` : "সোর্স: কারিগরি শিক্ষা অধিদপ্তরের তালিকা"}
          {inst.verified_at ? ` · যাচাই: ${bnDate(inst.verified_at)}` : ""}
        </div>
      </section>

      <h2 className="section-title">ডিপার্টমেন্ট</h2>
      {inst.departments.length ? (
        <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
          {inst.departments.map((d) => (
            <span key={d} className="chip" style={{ padding: "8px 14px", fontSize: 14 }}>{d}</span>
          ))}
        </div>
      ) : (
        <div className="card">
          <div className="small muted">
            এই প্রতিষ্ঠানের ডিপার্টমেন্টের তালিকা এখনো যাচাই করা হয়নি — ভুল তথ্য দেখানোর চেয়ে
            প্রতিষ্ঠানের ওয়েবসাইট বা অফিস থেকে জেনে নেওয়াই ভালো।
          </div>
          {inst.website && (
            <a
              className="btn btn-ghost btn-sm"
              style={{ marginTop: 10 }}
              href={inst.website}
              target="_blank"
              rel="noreferrer"
            >
              ওয়েবসাইটে দেখো
            </a>
          )}
        </div>
      )}

      <h2 className="section-title">ফি</h2>
      {fees.length ? (
        fees.map((f) => (
          <div key={f.id} className="card" style={{ marginBottom: 10 }}>
            <div className="spread">
              <div>
                <div style={{ fontWeight: 700 }}>{feeTypeLabel(f.fee_type)}</div>
                <div className="small muted">
                  {f.semester ? `${bnNum(f.semester)}ম সেমিস্টার` : ""}
                  {f.session ? ` · সেশন ${bnNum(f.session)}` : ""}
                  {f.verified_at ? ` · যাচাই: ${bnDate(f.verified_at)}` : ""}
                </div>
              </div>
              <b style={{ fontSize: 19, color: "var(--teal)" }}>{bnMoney(Number(f.amount))}</b>
            </div>
            {f.source_url && (
              <a
                className="small"
                href={f.source_url}
                target="_blank"
                rel="noreferrer"
                style={{ color: "var(--teal)", fontWeight: 700 }}
              >
                সোর্স দেখো
              </a>
            )}
          </div>
        ))
      ) : (
        <div className="card">
          <div className="small muted">
            এই প্রতিষ্ঠানের যাচাই করা ফির তথ্য এখনো নেই। অনুমান করে ফি দেখানো হয় না — ফি জানলে
            যাচাইয়ের জন্য জমা দাও, সবার কাজে লাগবে।
          </div>
          <Link className="btn btn-sm" style={{ marginTop: 12 }} href="/fee">
            <Icon name="wallet" size={16} /> ফি পেজে যাও
          </Link>
        </div>
      )}

      <h2 className="section-title">প্রতিষ্ঠানের নোটিশ</h2>
      <div className="small muted" style={{ marginBottom: 10 }}>{collectorLine}</div>
      {loading ? (
        <Loading />
      ) : notices.length ? (
        notices.map((n) => (
          <article key={n.id} className="card" style={{ marginBottom: 10 }}>
            <div className="row" style={{ gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
              {n.important_date && (
                <span className="chip chip-amber">
                  <Icon name="clock" size={13} /> {bnDate(n.important_date)} · {bnDaysLeft(n.important_date)}
                </span>
              )}
              {n.audience && <span className="chip">{n.audience}</span>}
            </div>
            <div style={{ fontWeight: 700 }}>{n.key_fact ?? n.title}</div>
            <div className="small muted" style={{ marginTop: 6 }}>
              সোর্স: {inst.name_bn}
              {n.published_at ? ` · প্রকাশ: ${bnDate(n.published_at)}` : ""}
            </div>
            <a
              className="btn btn-ghost btn-sm"
              style={{ marginTop: 10 }}
              href={n.pdf_url ?? n.url}
              target="_blank"
              rel="noreferrer"
            >
              অফিসিয়াল নোটিশ <Icon name="chev" size={15} />
            </a>
          </article>
        ))
      ) : (
        <Empty
          icon="notice"
          title={configured ? "এখনো কোনো নোটিশ সংগ্রহ হয়নি" : "সার্ভার সংযোগ চালু হলে নোটিশ আসবে"}
          sub={collectorLine}
        />
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="spread" style={{ padding: "7px 0", gap: 12 }}>
      <span className="muted small">{label}</span>
      <b style={{ textAlign: "right" }}>{value}</b>
    </div>
  );
}
