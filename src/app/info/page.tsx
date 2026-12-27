"use client";
// তথ্য ভান্ডার — verified topics, FAQ, glossary, checklists, emergency
// numbers and official links. Counts come from the seed data itself.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CHECKLISTS,
  DEPARTMENTS,
  EMERGENCY,
  FAQS,
  GLOSSARY,
  INFO_TOPICS,
  INSTITUTES,
  OFFICIAL_LINKS,
} from "@/lib/seed-data";
import { useAuth } from "@/lib/auth";
import { supabaseBrowser } from "@/lib/supabase/client";
import { bnDate, bnNum } from "@/lib/bangla";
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
const lsSet = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
};

// Moderator-added info (migration 0006, table moderator_info).
type ModeratorInfo = {
  id: string; title: string; category: string; body: string; source_url: string;
  contributor_name: string | null; created_at: string;
};

export default function InfoPage() {
  const { userId } = useAuth();
  const [search, setSearch] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [modInfo, setModInfo] = useState<ModeratorInfo[]>([]);

  useEffect(() => {
    setBookmarks(lsGet<string[]>("ps-info-bookmarks", []));
    setChecked(lsGet<Record<string, boolean>>("ps-checklists", {}));
    const sb = supabaseBrowser();
    if (sb) {
      sb.from("moderator_info").select("*").eq("hidden", false)
        .order("created_at", { ascending: false }).limit(100)
        .then(({ data }) => setModInfo((data ?? []) as ModeratorInfo[]));
    }
    if (sb && userId) {
      sb.from("info_bookmarks").select("topic_slug").eq("user_id", userId).then(({ data }) => {
        if (data?.length) setBookmarks(data.map((r) => r.topic_slug as string));
      });
      sb.from("checklist_progress").select("*").eq("user_id", userId).then(({ data }) => {
        if (data?.length) {
          const map: Record<string, boolean> = {};
          for (const r of data) map[`${r.checklist_key}:${r.item_key}`] = Boolean(r.done);
          setChecked((prev) => ({ ...prev, ...map }));
        }
      });
    }
  }, [userId]);

  const q = search.trim().toLowerCase();
  const topics = useMemo(
    () =>
      INFO_TOPICS.filter(
        (t) =>
          !q ||
          `${t.title_bn} ${t.category} ${t.body_bn.join(" ")}`.toLowerCase().includes(q),
      ),
    [q],
  );
  const categories = useMemo(() => {
    const map = new Map<string, typeof topics>();
    for (const t of topics) {
      const list = map.get(t.category) ?? [];
      list.push(t);
      map.set(t.category, list);
    }
    return [...map.entries()];
  }, [topics]);
  const faqs = FAQS.filter(
    (f) => !q || `${f.question_bn} ${f.answer_bn}`.toLowerCase().includes(q),
  );
  const glossary = GLOSSARY.filter(
    (g) => !q || `${g.term_bn} ${g.meaning_bn}`.toLowerCase().includes(q),
  );
  const bookmarkedTopics = INFO_TOPICS.filter((t) => bookmarks.includes(t.slug));
  const moderatorInfo = modInfo.filter(
    (m) =>
      !q ||
      `${m.title} ${m.category} ${m.body} ${m.contributor_name ?? ""}`.toLowerCase().includes(q),
  );

  const toggleCheck = async (checklistKey: string, itemKey: string) => {
    const key = `${checklistKey}:${itemKey}`;
    const next = { ...checked, [key]: !checked[key] };
    setChecked(next);
    lsSet("ps-checklists", next);
    const sb = supabaseBrowser();
    if (sb && userId) {
      await sb.from("checklist_progress").upsert(
        {
          user_id: userId,
          checklist_key: checklistKey,
          item_key: itemKey,
          done: next[key],
        },
        { onConflict: "user_id,checklist_key,item_key" },
      );
    }
  };

  const stats = [
    { n: INFO_TOPICS.length, label: "তথ্যের বিষয়", icon: "book" },
    { n: INSTITUTES.length, label: "সরকারি প্রতিষ্ঠান", icon: "building" },
    { n: DEPARTMENTS.length, label: "ডিপার্টমেন্ট", icon: "chip" },
    { n: FAQS.length, label: "সাধারণ প্রশ্ন", icon: "chat" },
  ];

  return (
    <div>
      <header className="hero" style={{ marginBottom: 16 }}>
        <h1 className="h-title" style={{ fontSize: 26 }}>তথ্য ভান্ডার</h1>
        <p style={{ margin: "6px 0 14px", opacity: 0.92 }}>
          ভর্তি, ফি, পরীক্ষা, রেজাল্ট — দরকারি সব তথ্য বাংলায়, যাচাই করা সোর্সসহ।
        </p>
        <div className="grid2" style={{ gap: 10 }}>
          {stats.map((s) => (
            <div key={s.label} className="glass" style={{ padding: "12px 14px" }}>
              <div className="row" style={{ gap: 8 }}>
                <Icon name={s.icon} size={20} />
                <b style={{ fontSize: 22 }}>{bnNum(s.n)}</b>
              </div>
              <div style={{ fontSize: 13.5, opacity: 0.92 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </header>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="খুঁজো… (যেমন: উপবৃত্তি, ফরম পূরণ, DUET)"
        aria-label="তথ্য খুঁজো"
      />

      {bookmarkedTopics.length > 0 && !q && (
        <>
          <h2 className="section-title">আমার বুকমার্ক</h2>
          <div className="grid2">
            {bookmarkedTopics.map((t, i) => (
              <Link key={t.slug} href={`/info/${t.slug}`} className="tile" style={{ textAlign: "left", padding: 14 }}>
                <IconBadge name={t.icon} i={i} size={44} />
                <div style={{ fontWeight: 700, fontSize: 15 }}>{t.title_bn}</div>
                <div className="small muted">{t.category}</div>
              </Link>
            ))}
          </div>
        </>
      )}

      {categories.length ? (
        categories.map(([category, list]) => (
          <section key={category}>
            <h2 className="section-title">
              {category} <span className="chip">{bnNum(list.length)}টি</span>
            </h2>
            <div className="grid2">
              {list.map((t, i) => (
                <Link key={t.slug} href={`/info/${t.slug}`} className="tile" style={{ textAlign: "left", padding: 14 }}>
                  <IconBadge name={t.icon} i={i} size={44} />
                  <div style={{ fontWeight: 700, fontSize: 15, lineHeight: 1.4 }}>{t.title_bn}</div>
                  <div className="small muted" style={{ marginTop: 4 }}>
                    {t.body_bn[0]?.slice(0, 70)}…
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))
      ) : (
        <div style={{ marginTop: 16 }}>
          <Empty icon="search" title="কিছু পাওয়া গেল না" sub="অন্য শব্দ দিয়ে খুঁজে দেখো।" />
        </div>
      )}

      {moderatorInfo.length > 0 && (
        <section>
          <h2 className="section-title">
            মডারেটরদের তথ্য <span className="chip">{bnNum(moderatorInfo.length)}টি</span>
          </h2>
          <div className="small muted" style={{ marginBottom: 10 }}>
            মডারেটরদের প্রকাশ করা তথ্য — প্রতিটির সঙ্গে প্রকাশকারীর নাম ও সোর্স লিংক
            দেওয়া থাকে। সিদ্ধান্ত নেওয়ার আগে সোর্স যাচাই করো।
          </div>
          {moderatorInfo.map((m) => (
            <article key={m.id} className="card fadein" style={{ marginBottom: 12 }}>
              <div className="row" style={{ flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                <span className="chip chip-blue">মডারেটর</span>
                <span className="chip">{m.category}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 16.5 }}>{m.title}</div>
              <p className="muted" style={{ margin: "6px 0 0", whiteSpace: "pre-wrap" }}>{m.body}</p>
              <div className="small muted" style={{ marginTop: 8 }}>
                দিয়েছেন: {m.contributor_name || "মডারেটর"} · {bnDate(m.created_at)}
              </div>
              <div className="row" style={{ marginTop: 12, flexWrap: "wrap", gap: 8 }}>
                <a className="btn btn-ghost btn-sm" href={m.source_url} target="_blank" rel="noreferrer">
                  সোর্স লিংক <Icon name="chev" size={15} />
                </a>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    void navigator.clipboard
                      ?.writeText(`${m.title}
${m.source_url}`)
                      .then(() => toast("কপি হয়ে গেছে"))
                      .catch(() => toast("কপি করা গেল না"));
                  }}
                >
                  <Icon name="share" size={16} /> শেয়ার
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      <h2 className="section-title">ডিপার্টমেন্ট পরিচিতি</h2>
      <div className="scroll-x">
        {DEPARTMENTS.map((d, i) => (
          <div key={d.slug} className="card" style={{ minWidth: 210, maxWidth: 240 }}>
            <IconBadge name={d.icon} i={i} size={46} />
            <div style={{ fontWeight: 700, textAlign: "center" }}>{d.name_bn}</div>
            <div className="small muted" style={{ textAlign: "center" }}>{d.name_en}</div>
            <p className="small muted" style={{ margin: "8px 0 0" }}>{d.description_bn}</p>
            <p className="small" style={{ margin: "6px 0 0" }}>
              <b>কাজের ক্ষেত্র:</b> {d.job_fields_bn}
            </p>
          </div>
        ))}
      </div>

      <h2 className="section-title">চেকলিস্ট</h2>
      {CHECKLISTS.map((list) => {
        const doneCount = list.items.filter((it) => checked[`${list.key}:${it.key}`]).length;
        return (
          <div key={list.key} className="card" style={{ marginBottom: 12 }}>
            <div className="spread">
              <div className="row">
                <span style={{ color: "var(--teal)" }}><Icon name={list.icon} size={22} /></span>
                <b>{list.title_bn}</b>
              </div>
              <span className="chip chip-green">
                {bnNum(doneCount)}/{bnNum(list.items.length)}
              </span>
            </div>
            <div
              style={{
                height: 8, borderRadius: 99, background: "var(--surface2)",
                margin: "10px 0", overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${list.items.length ? (doneCount / list.items.length) * 100 : 0}%`,
                  background: "linear-gradient(90deg,var(--teal2),var(--indigo))",
                  transition: "width .3s",
                }}
              />
            </div>
            {list.items.map((item) => {
              const on = Boolean(checked[`${list.key}:${item.key}`]);
              return (
                <button
                  key={item.key}
                  onClick={() => void toggleCheck(list.key, item.key)}
                  className="row"
                  style={{
                    width: "100%", background: "none", border: "none", padding: "9px 2px",
                    textAlign: "left", color: "inherit", fontSize: 15.5,
                  }}
                  aria-pressed={on}
                >
                  <span
                    style={{
                      width: 26, height: 26, borderRadius: 8, flex: "none",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      border: "2px solid var(--teal2)",
                      background: on ? "var(--teal2)" : "transparent",
                      color: "#fff",
                    }}
                  >
                    {on && <Icon name="check" size={16} />}
                  </span>
                  <span style={on ? { textDecoration: "line-through", opacity: 0.6 } : undefined}>
                    {item.label_bn}
                  </span>
                </button>
              );
            })}
          </div>
        );
      })}

      <h2 className="section-title">সাধারণ প্রশ্নোত্তর</h2>
      {faqs.length ? (
        faqs.map((f, i) => (
          <div key={i} className="card" style={{ marginBottom: 10, padding: 0, overflow: "hidden" }}>
            <button
              className="spread"
              style={{
                width: "100%", background: "none", border: "none", padding: 16,
                textAlign: "left", color: "inherit", fontWeight: 700, fontSize: 15.5,
              }}
              onClick={() => setOpenFaq(openFaq === i ? null : i)}
              aria-expanded={openFaq === i}
            >
              {f.question_bn}
              <Icon name={openFaq === i ? "x" : "chev"} size={18} />
            </button>
            {openFaq === i && (
              <p className="muted" style={{ margin: 0, padding: "0 16px 16px" }}>{f.answer_bn}</p>
            )}
          </div>
        ))
      ) : (
        <Empty icon="chat" title="এই খোঁজে কোনো প্রশ্ন মিলল না" />
      )}

      <h2 className="section-title">শব্দকোষ</h2>
      <div className="card">
        {glossary.length ? (
          glossary.map((g, i) => (
            <div
              key={g.term_bn}
              style={{
                padding: "10px 0",
                borderBottom: i < glossary.length - 1 ? "1px solid var(--border)" : "none",
              }}
            >
              <b>{g.term_bn}</b>
              <div className="muted small" style={{ marginTop: 2 }}>{g.meaning_bn}</div>
            </div>
          ))
        ) : (
          <div className="muted small">এই খোঁজে কোনো শব্দ মিলল না।</div>
        )}
      </div>

      <h2 className="section-title">জরুরি নম্বর</h2>
      <div className="grid2">
        {EMERGENCY.map((e, i) => (
          <a key={e.number} href={`tel:${e.number}`} className="tile" style={{ textAlign: "left", padding: 14 }}>
            <IconBadge name={e.icon} i={i} size={44} />
            <div style={{ fontWeight: 800, fontSize: 20 }}>{bnNum(e.number)}</div>
            <div style={{ fontWeight: 600, fontSize: 14.5 }}>{e.label_bn}</div>
            <div className="small muted">{e.note_bn}</div>
            <div className="small" style={{ color: "var(--teal)", fontWeight: 700, marginTop: 6 }}>
              <Icon name="phone" size={14} /> কল করো
            </div>
          </a>
        ))}
      </div>

      <h2 className="section-title">অফিসিয়াল লিংক</h2>
      <div className="grid2">
        {OFFICIAL_LINKS.map((l, i) => (
          <a
            key={l.url}
            href={l.url}
            target="_blank"
            rel="noreferrer"
            className="tile"
            style={{ textAlign: "left", padding: 14 }}
          >
            <IconBadge name={l.icon} i={i} size={44} />
            <div style={{ fontWeight: 700, fontSize: 15 }}>{l.label_bn}</div>
            <div className="small muted" style={{ wordBreak: "break-all" }}>
              {l.url.replace("https://", "")}
            </div>
          </a>
        ))}
        <Link href="/institutes" className="tile" style={{ textAlign: "left", padding: 14 }}>
          <IconBadge name="building" i={3} size={44} />
          <div style={{ fontWeight: 700, fontSize: 15 }}>সব সরকারি প্রতিষ্ঠান</div>
          <div className="small muted">{bnNum(INSTITUTES.length)}টি প্রতিষ্ঠানের তথ্য</div>
        </Link>
      </div>

      <button
        className="btn btn-ghost"
        style={{ width: "100%", marginTop: 18 }}
        onClick={() => {
          void navigator.clipboard
            ?.writeText("পলি সাথী — পলিটেকনিক ছাত্রদের তথ্য ভান্ডার")
            .then(() => toast("কপি হয়ে গেছে"))
            .catch(() => toast("কপি করা গেল না"));
        }}
      >
        <Icon name="share" size={17} /> বন্ধুদের জানাও
      </button>
    </div>
  );
}
