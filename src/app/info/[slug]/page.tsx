"use client";
// তথ্য ভান্ডার — topic detail with source + verified date and bookmark.
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { INFO_TOPICS } from "@/lib/seed-data";
import { useAuth } from "@/lib/auth";
import { supabaseBrowser } from "@/lib/supabase/client";
import { bnDate } from "@/lib/bangla";
import { Icon, IconBadge } from "@/components/icons";
import { Empty, toast } from "@/components/ui";

const lsGet = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export default function InfoTopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { userId } = useAuth();
  const topic = INFO_TOPICS.find((t) => t.slug === slug);
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    setBookmarked(lsGet<string[]>("ps-info-bookmarks", []).includes(slug));
    const sb = supabaseBrowser();
    if (sb && userId) {
      sb.from("info_bookmarks")
        .select("topic_slug")
        .eq("user_id", userId)
        .eq("topic_slug", slug)
        .maybeSingle()
        .then(({ data }) => {
          if (data) setBookmarked(true);
        });
    }
  }, [slug, userId]);

  if (!topic) {
    return (
      <div>
        <Link href="/info" className="row" style={{ fontWeight: 700, marginBottom: 14 }}>
          <Icon name="back" size={20} /> তথ্য ভান্ডার
        </Link>
        <Empty icon="search" title="এই তথ্যটি পাওয়া গেল না" sub="তথ্য ভান্ডার থেকে আবার বেছে নাও।" />
      </div>
    );
  }

  const toggleBookmark = async () => {
    const next = !bookmarked;
    setBookmarked(next);
    const list = lsGet<string[]>("ps-info-bookmarks", []);
    const updated = next ? [...new Set([...list, slug])] : list.filter((s) => s !== slug);
    try {
      localStorage.setItem("ps-info-bookmarks", JSON.stringify(updated));
    } catch {
      /* ignore */
    }
    const sb = supabaseBrowser();
    if (sb && userId) {
      if (next)
        await sb.from("info_bookmarks").insert({ user_id: userId, topic_slug: slug });
      else
        await sb.from("info_bookmarks").delete().eq("user_id", userId).eq("topic_slug", slug);
    }
    toast(next ? "বুকমার্ক করা হয়েছে" : "বুকমার্ক সরানো হয়েছে");
  };

  const share = async () => {
    const text = `${topic.title_bn}\n${topic.body_bn[0] ?? ""}`;
    try {
      if (navigator.share) await navigator.share({ title: topic.title_bn, text });
      else throw new Error("no share");
    } catch {
      await navigator.clipboard.writeText(text).catch(() => undefined);
      toast("কপি হয়ে গেছে");
    }
  };

  const related = INFO_TOPICS.filter(
    (t) => t.category === topic.category && t.slug !== topic.slug,
  ).slice(0, 4);

  return (
    <article>
      <Link href="/info" className="row" style={{ fontWeight: 700, marginBottom: 14 }}>
        <Icon name="back" size={20} /> তথ্য ভান্ডার
      </Link>
      <header className="hero" style={{ marginBottom: 16 }}>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <IconBadge name={topic.icon} i={1} size={54} />
          <div>
            <span className="chip" style={{ background: "rgba(255,255,255,.18)", color: "#fff", borderColor: "transparent" }}>
              {topic.category}
            </span>
            <h1 className="h-title" style={{ fontSize: 24, marginTop: 8 }}>{topic.title_bn}</h1>
          </div>
        </div>
      </header>

      <div className="card fadein">
        {topic.body_bn.map((para, i) => (
          <p key={i} style={{ margin: i === 0 ? 0 : "14px 0 0", fontSize: 16.5, lineHeight: 1.75 }}>
            {para}
          </p>
        ))}
        <div
          className="small muted"
          style={{ marginTop: 18, paddingTop: 12, borderTop: "1px solid var(--border)" }}
        >
          সোর্স:{" "}
          <a
            href={topic.source_url}
            target="_blank"
            rel="noreferrer"
            style={{ color: "var(--teal)", fontWeight: 700 }}
          >
            {topic.source_label}
          </a>{" "}
          · যাচাই: {bnDate(topic.verified_at)}
        </div>
        <div className="row" style={{ marginTop: 14, gap: 8, flexWrap: "wrap" }}>
          <button
            className={`btn btn-sm ${bookmarked ? "" : "btn-ghost"}`}
            onClick={() => void toggleBookmark()}
          >
            <Icon name="bookmark" size={16} /> {bookmarked ? "বুকমার্ক করা আছে" : "বুকমার্ক করো"}
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => void share()}>
            <Icon name="share" size={16} /> শেয়ার
          </button>
          <a className="btn btn-ghost btn-sm" href={topic.source_url} target="_blank" rel="noreferrer">
            <Icon name="globe" size={16} /> অফিসিয়াল পেজ
          </a>
        </div>
      </div>

      {related.length > 0 && (
        <>
          <h2 className="section-title">আরও পড়ো</h2>
          <div className="grid2">
            {related.map((t, i) => (
              <Link key={t.slug} href={`/info/${t.slug}`} className="tile" style={{ textAlign: "left", padding: 14 }}>
                <IconBadge name={t.icon} i={i + 2} size={44} />
                <div style={{ fontWeight: 700, fontSize: 15 }}>{t.title_bn}</div>
                <div className="small muted">{t.category}</div>
              </Link>
            ))}
          </div>
        </>
      )}
    </article>
  );
}
