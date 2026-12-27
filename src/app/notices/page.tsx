"use client";
// নোটিশ — official notices (BTEB/DTE/admission), my institute's collected
// notices, and student-submitted info (clearly labelled non-official).
// Owner order: key fact + date visible in-app, small source line below.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { supabaseBrowser } from "@/lib/supabase/client";
import { INSTITUTES } from "@/lib/seed-data";
import type { Institute, OfficialNotice, StudentInfo } from "@/lib/types";
import { bnDate, bnDaysLeft, bnNum } from "@/lib/bangla";
import { Icon } from "@/components/icons";
import { Empty, Field, Loading, OfflineBanner, Sheet, toast } from "@/components/ui";

const CATEGORIES = [
  { key: "all", label: "সব" },
  { key: "form_fillup", label: "ফর্ম ফিলাপ" },
  { key: "registration", label: "রেজিস্ট্রেশন" },
  { key: "exam", label: "পরীক্ষা" },
  { key: "result", label: "রেজাল্ট" },
  { key: "admission", label: "ভর্তি" },
  { key: "scholarship", label: "উপবৃত্তি" },
  { key: "other", label: "অন্যান্য" },
];
const catLabel = (k: string) => CATEGORIES.find((c) => c.key === k)?.label ?? "অন্যান্য";

const SOURCE_LABEL: Record<string, string> = {
  bteb: "BTEB",
  dte: "কারিগরি শিক্ষা অধিদপ্তর",
  admission: "BTEB ভর্তি পোর্টাল",
  institute: "প্রতিষ্ঠান",
  moderator: "মডারেটর",
};

// Moderator notices live in official_notices with source='moderator'
// (migration 0006 adds these columns; lib/types is owned elsewhere).
type NoticeRow = OfficialNotice & {
  contributor_name?: string | null;
  institute_name?: string | null;
  details?: string | null;
};
const FOLLOW_SOURCES = [
  { key: "bteb", label: "BTEB" },
  { key: "dte", label: "অধিদপ্তর" },
  { key: "admission", label: "ভর্তি পোর্টাল" },
];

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

async function shareText(title: string, text: string, url?: string) {
  const payload = { title, text, url };
  try {
    if (navigator.share) {
      await navigator.share(payload);
      return;
    }
    throw new Error("no share");
  } catch {
    try {
      await navigator.clipboard.writeText(`${text}${url ? `\n${url}` : ""}`);
      toast("কপি হয়ে গেছে — যেখানে খুশি পেস্ট করো");
    } catch {
      toast("শেয়ার করা গেল না");
    }
  }
}

export default function NoticesPage() {
  const { configured, userId, profile } = useAuth();
  const [tab, setTab] = useState<"official" | "moderator" | "institute" | "student">("official");
  const [notices, setNotices] = useState<NoticeRow[]>([]);
  const [studentInfo, setStudentInfo] = useState<StudentInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [follows, setFollows] = useState<string[]>([]);
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [instSearch, setInstSearch] = useState("");
  const [pickedInstitute, setPickedInstitute] = useState<string>("");
  const [dbInstitutes, setDbInstitutes] = useState<Institute[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const refreshed = useRef(false);

  const myInstituteId = profile?.institute_id ?? "";
  const activeInstituteId = pickedInstitute || myInstituteId;

  const load = useCallback(async () => {
    const sb = supabaseBrowser();
    setBookmarks(lsGet<string[]>("ps-notice-bookmarks", []));
    setFollows(lsGet<string[]>("ps-notice-follows", []));
    if (!sb) {
      setStudentInfo(lsGet<StudentInfo[]>("ps-student-info-local", []));
      setLoading(false);
      return;
    }
    const [noticeRes, infoRes, instRes] = await Promise.all([
      sb.from("official_notices").select("*").eq("hidden", false)
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false }).limit(300),
      sb.from("student_info").select("*").eq("hidden", false)
        .order("created_at", { ascending: false }).limit(100),
      sb.from("institutes").select("*").eq("approved", true),
    ]);
    setNotices((noticeRes.data ?? []) as NoticeRow[]);
    setStudentInfo((infoRes.data ?? []) as StudentInfo[]);
    setDbInstitutes((instRes.data ?? []) as Institute[]);
    if (userId) {
      const [bm, fw] = await Promise.all([
        sb.from("notice_bookmarks").select("notice_id").eq("user_id", userId),
        sb.from("notice_follows").select("follow_key").eq("user_id", userId),
      ]);
      if (bm.data) setBookmarks(bm.data.map((r) => r.notice_id as string));
      if (fw.data) setFollows(fw.data.map((r) => r.follow_key as string));
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  // On-open stale check (server rate-limits to once per 30 minutes).
  useEffect(() => {
    if (!configured || refreshed.current) return;
    refreshed.current = true;
    fetch("/api/notices/refresh", { method: "POST" })
      .then((r) => r.json())
      .then((j) => {
        if (j && j.skipped === false) void load();
      })
      .catch(() => undefined);
  }, [configured, load]);

  const institutes = useMemo(() => {
    const byId = new Map(INSTITUTES.map((i) => [i.id, i]));
    for (const i of dbInstitutes) byId.set(i.id, i);
    return [...byId.values()].sort((a, b) => a.name_bn.localeCompare(b.name_bn, "bn"));
  }, [dbInstitutes]);

  const instituteName = useCallback(
    (id: string | null) => institutes.find((i) => i.id === id)?.name_bn ?? null,
    [institutes],
  );

  const toggleBookmark = async (notice: OfficialNotice) => {
    const on = bookmarks.includes(notice.id);
    const next = on ? bookmarks.filter((b) => b !== notice.id) : [...bookmarks, notice.id];
    setBookmarks(next);
    lsSet("ps-notice-bookmarks", next);
    const sb = supabaseBrowser();
    if (sb && userId) {
      if (on) await sb.from("notice_bookmarks").delete().eq("user_id", userId).eq("notice_id", notice.id);
      else await sb.from("notice_bookmarks").insert({ user_id: userId, notice_id: notice.id });
    }
    toast(on ? "বুকমার্ক সরানো হয়েছে" : "বুকমার্ক করা হয়েছে");
  };

  const toggleFollow = async (key: string, instituteId?: string) => {
    const on = follows.includes(key);
    const next = on ? follows.filter((f) => f !== key) : [...follows, key];
    setFollows(next);
    lsSet("ps-notice-follows", next);
    const sb = supabaseBrowser();
    if (sb && userId) {
      if (on) await sb.from("notice_follows").delete().eq("user_id", userId).eq("follow_key", key);
      else
        await sb.from("notice_follows").insert({
          user_id: userId,
          follow_key: key,
          institute_id: instituteId ?? null,
        });
    }
    toast(on ? "ফলো বন্ধ করা হয়েছে" : "ফলো করা হয়েছে — নতুন নোটিশে জানানো হবে");
  };

  const addReminder = async (notice: OfficialNotice) => {
    if (!notice.important_date) return;
    const title = (notice.key_fact ?? notice.title).slice(0, 180);
    const sb = supabaseBrowser();
    if (sb && userId) {
      const { error } = await sb.from("deadlines").insert({
        user_id: userId,
        title,
        category: notice.category === "form_fillup" ? "form_fillup" : "other",
        due_date: notice.important_date,
        note: notice.url,
      });
      if (!error) {
        toast("রিমাইন্ডারে যোগ হয়েছে");
        return;
      }
    }
    const local = lsGet<Record<string, unknown>[]>("ps-local-deadlines", []);
    local.push({
      id: `local-${Date.now()}`,
      title,
      category: "other",
      due_date: notice.important_date,
      note: notice.url,
      done: false,
      created_at: new Date().toISOString(),
    });
    lsSet("ps-local-deadlines", local);
    toast("এই ফোনে রিমাইন্ডারে যোগ হয়েছে");
  };

  const matches = (n: NoticeRow) => {
    if (category !== "all" && n.category !== category) return false;
    if (onlyBookmarked && !bookmarks.includes(n.id)) return false;
    if (
      search &&
      !`${n.title} ${n.key_fact ?? ""} ${n.details ?? ""} ${n.institute_name ?? ""} ${n.contributor_name ?? ""}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
      return false;
    return true;
  };
  // Auto-synced official notices only — moderator notices stay separate.
  const official = notices.filter(
    (n) => n.source !== "institute" && (n.source as string) !== "moderator" && matches(n),
  );
  const moderatorNotices = notices.filter((n) => (n.source as string) === "moderator" && matches(n));
  const instituteNotices = notices.filter(
    (n) =>
      (n.source === "institute" || (n.source as string) === "moderator") &&
      n.institute_id === activeInstituteId &&
      matches(n),
  );
  const activeInstitute = institutes.find((i) => i.id === activeInstituteId);
  const filteredInstitutes = institutes.filter(
    (i) =>
      !instSearch ||
      `${i.name_bn} ${i.name_en} ${i.district}`.toLowerCase().includes(instSearch.toLowerCase()),
  );

  const collectorLine = (inst?: Institute) => {
    if (!inst) return null;
    const when = inst.last_checked_at ? bnDate(inst.last_checked_at) : null;
    switch (inst.collector_status) {
      case "ok":
        return `প্রতিষ্ঠানের ওয়েবসাইট থেকে নোটিশ সংগ্রহ চলছে${when ? ` · শেষ যাচাই: ${when}` : ""}`;
      case "unreachable":
        return `প্রতিষ্ঠানের ওয়েবসাইটে এখন পৌঁছানো যাচ্ছে না${when ? ` · শেষ চেষ্টা: ${when}` : ""} — আবার চেষ্টা করা হবে।`;
      case "no_website":
        return "এই প্রতিষ্ঠানের ওয়েবসাইটের তথ্য এখনো পাওয়া যায়নি, তাই অটো-নোটিশ আসছে না।";
      default:
        return "এই প্রতিষ্ঠানের নোটিশ সংগ্রহ এখনো শুরু হয়নি — শীঘ্রই চালু হবে।";
    }
  };

  const NoticeCard = ({ n }: { n: NoticeRow }) => {
    const isModerator = (n.source as string) === "moderator";
    return (
    <article className="card fadein" style={{ marginBottom: 12 }}>
      <div className="row" style={{ flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
        {isModerator && <span className="chip chip-blue">মডারেটর</span>}
        <span className="chip chip-on">{catLabel(n.category)}</span>
        {n.important_date && (
          <span className="chip chip-amber">
            <Icon name="clock" size={14} /> {bnDate(n.important_date)} · {bnDaysLeft(n.important_date)}
          </span>
        )}
        {n.audience && <span className="chip">{n.audience}</span>}
      </div>
      <div style={{ fontWeight: 700, fontSize: 16.5, lineHeight: 1.45 }}>
        {n.key_fact ?? n.title}
      </div>
      {n.key_fact && n.key_fact !== n.title && (
        <div className="muted small" style={{ marginTop: 4 }}>{n.title}</div>
      )}
      {n.details && (
        <p className="muted" style={{ margin: "8px 0 0", whiteSpace: "pre-wrap" }}>{n.details}</p>
      )}
      <div className="small muted" style={{ marginTop: 8 }}>
        {isModerator ? (
          <>
            মডারেটর{n.contributor_name ? ` ${n.contributor_name}` : ""} প্রকাশ করেছেন
            {n.institute_name ? ` · ${n.institute_name}` : ""}
            {n.published_at && <> · {bnDate(n.published_at)}</>}
            {" · "}
            <a href={n.url} target="_blank" rel="noreferrer" style={{ color: "var(--teal)", fontWeight: 700 }}>
              সোর্স লিংক
            </a>
          </>
        ) : (
          <>
            সোর্স: {n.source === "institute" ? instituteName(n.institute_id) ?? "প্রতিষ্ঠান" : SOURCE_LABEL[n.source]}
            {n.published_at && <> · প্রকাশ: {bnDate(n.published_at)}</>}
          </>
        )}
      </div>
      <div className="row" style={{ marginTop: 12, flexWrap: "wrap", gap: 8 }}>
        {n.important_date && (
          <button className="btn btn-sm" onClick={() => void addReminder(n)}>
            <Icon name="bell" size={16} /> রিমাইন্ডারে যোগ করো
          </button>
        )}
        {isModerator ? (
          <>
            <a className="btn btn-ghost btn-sm" href={n.url} target="_blank" rel="noreferrer">
              সোর্স লিংক <Icon name="chev" size={15} />
            </a>
            {n.pdf_url && (
              <a className="btn btn-ghost btn-sm" href={n.pdf_url} target="_blank" rel="noreferrer">
                সংযুক্তি / PDF <Icon name="download" size={15} />
              </a>
            )}
          </>
        ) : (
          <a className="btn btn-ghost btn-sm" href={n.pdf_url ?? n.url} target="_blank" rel="noreferrer">
            অফিসিয়াল নোটিশ <Icon name="chev" size={15} />
          </a>
        )}
        <button
          className="btn btn-ghost btn-sm"
          aria-label="বুকমার্ক"
          onClick={() => void toggleBookmark(n)}
          style={bookmarks.includes(n.id) ? { color: "var(--teal)", borderColor: "var(--teal2)" } : undefined}
        >
          <Icon name="bookmark" size={16} />
        </button>
        <button
          className="btn btn-ghost btn-sm"
          aria-label="শেয়ার"
          onClick={() =>
            void shareText(
              isModerator ? "মডারেটরের নোটিশ" : "অফিসিয়াল নোটিশ",
              `${n.key_fact ?? n.title}${n.important_date ? `\nতারিখ: ${bnDate(n.important_date)}` : ""}`,
              n.pdf_url ?? n.url,
            )
          }
        >
          <Icon name="share" size={16} />
        </button>
      </div>
    </article>
    );
  };

  return (
    <div>
      <header className="hero" style={{ marginBottom: 16 }}>
        <h1 className="h-title" style={{ fontSize: 26 }}>নোটিশ বোর্ড</h1>
        <p style={{ margin: "6px 0 0", opacity: 0.92 }}>
          BTEB, অধিদপ্তর আর তোমার প্রতিষ্ঠানের অফিসিয়াল নোটিশ — মূল তথ্য আর তারিখ সরাসরি এখানেই।
        </p>
      </header>

      {!configured && <OfflineBanner />}

      <div className="scroll-x" role="tablist" aria-label="নোটিশের ধরন">
        {(
          [
            ["official", "অফিসিয়াল নোটিশ"],
            ["moderator", "মডারেটরদের নোটিশ"],
            ["institute", "আমার ইনস্টিটিউট"],
            ["student", "ছাত্রদের দেওয়া তথ্য"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            className={`chip ${tab === key ? "chip-on" : ""}`}
            style={{ padding: "9px 16px", fontSize: 14.5, cursor: "pointer" }}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab !== "student" && (
        <>
          <div style={{ margin: "10px 0" }}>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নোটিশ খুঁজো… (যেমন: ফরম পূরণ)"
              aria-label="নোটিশ খুঁজো"
            />
          </div>
          <div className="scroll-x">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                className={`chip ${category === c.key ? "chip-on" : ""}`}
                style={{ cursor: "pointer", padding: "7px 13px" }}
                onClick={() => setCategory(c.key)}
              >
                {c.label}
              </button>
            ))}
            <button
              className={`chip ${onlyBookmarked ? "chip-on" : ""}`}
              style={{ cursor: "pointer", padding: "7px 13px" }}
              onClick={() => setOnlyBookmarked(!onlyBookmarked)}
            >
              <Icon name="bookmark" size={14} /> বুকমার্ক
            </button>
          </div>
        </>
      )}

      {loading ? (
        <Loading />
      ) : tab === "official" ? (
        <>
          <div className="card" style={{ margin: "12px 0" }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>নতুন নোটিশের খবর পেতে ফলো করো</div>
            <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
              {FOLLOW_SOURCES.map((s) => (
                <button
                  key={s.key}
                  className={`chip ${follows.includes(s.key) ? "chip-on" : ""}`}
                  style={{ cursor: "pointer", padding: "8px 14px", fontSize: 14 }}
                  onClick={() => void toggleFollow(s.key)}
                >
                  {follows.includes(s.key) ? "✓ " : "+ "}{s.label}
                </button>
              ))}
            </div>
          </div>
          {official.length ? (
            official.map((n) => <NoticeCard key={n.id} n={n} />)
          ) : (
            <Empty
              icon="notice"
              title={configured ? "এখনো কোনো অফিসিয়াল নোটিশ সংগ্রহ হয়নি" : "সার্ভার সংযোগ চালু হলে নোটিশ আসবে"}
              sub="BTEB ও অধিদপ্তরের ওয়েবসাইট থেকে অটো-সংগ্রহ চালু হলেই এখানে মূল তথ্য ও তারিখসহ নোটিশ দেখা যাবে। ভুয়া নোটিশ আমরা দেখাই না।"
            />
          )}
        </>
      ) : tab === "moderator" ? (
        <>
          <div className="card" style={{ margin: "12px 0", borderColor: "#bfdbfe" }}>
            <div className="row">
              <span style={{ color: "#1d4ed8" }}><Icon name="shield" size={22} /></span>
              <div className="small">
                <b>মডারেটরদের প্রকাশ করা নোটিশ।</b> প্রতিটির সঙ্গে প্রকাশকারীর নাম ও
                সোর্স লিংক দেওয়া থাকে — অটো-সংগ্রহ করা অফিসিয়াল নোটিশ থেকে এগুলো আলাদা।
                সিদ্ধান্ত নেওয়ার আগে সোর্স লিংক যাচাই করো।
              </div>
            </div>
          </div>
          {moderatorNotices.length ? (
            moderatorNotices.map((n) => <NoticeCard key={n.id} n={n} />)
          ) : (
            <Empty
              icon="notice"
              title="মডারেটররা এখনো কোনো নোটিশ প্রকাশ করেননি"
              sub="মডারেটর নোটিশ প্রকাশ করলেই মূল তথ্য, তারিখ ও সোর্স লিংকসহ এখানে দেখা যাবে।"
            />
          )}
        </>
      ) : tab === "institute" ? (
        <>
          <div className="card" style={{ margin: "12px 0" }}>
            <Field label="প্রতিষ্ঠান বেছে নাও">
              <input
                value={instSearch}
                onChange={(e) => setInstSearch(e.target.value)}
                placeholder="প্রতিষ্ঠানের নাম বা জেলা লিখো…"
              />
            </Field>
            <select
              value={activeInstituteId}
              onChange={(e) => setPickedInstitute(e.target.value)}
              aria-label="প্রতিষ্ঠান"
            >
              <option value="">— প্রতিষ্ঠান বেছে নাও —</option>
              {filteredInstitutes.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name_bn} ({i.district})
                </option>
              ))}
            </select>
            {activeInstitute && (
              <>
                <div className="small muted" style={{ marginTop: 10 }}>
                  {collectorLine(activeInstitute)}
                </div>
                <div className="row" style={{ marginTop: 10, flexWrap: "wrap", gap: 8 }}>
                  <button
                    className={`chip ${follows.includes(`institute:${activeInstitute.id}`) ? "chip-on" : ""}`}
                    style={{ cursor: "pointer", padding: "8px 14px", fontSize: 14 }}
                    onClick={() =>
                      void toggleFollow(`institute:${activeInstitute.id}`, activeInstitute.id)
                    }
                  >
                    {follows.includes(`institute:${activeInstitute.id}`)
                      ? "✓ ফলো করা আছে"
                      : "+ এই প্রতিষ্ঠান ফলো করো"}
                  </button>
                  <Link className="chip" style={{ padding: "8px 14px", fontSize: 14 }} href={`/institutes/${activeInstitute.id}`}>
                    প্রতিষ্ঠানের পেজ
                  </Link>
                </div>
              </>
            )}
            {!myInstituteId && !pickedInstitute && (
              <div className="small muted" style={{ marginTop: 10 }}>
                প্রোফাইলে তোমার প্রতিষ্ঠান সেট করলে তার নোটিশ সরাসরি এখানে আসবে।
              </div>
            )}
          </div>
          {activeInstituteId ? (
            instituteNotices.length ? (
              instituteNotices.map((n) => <NoticeCard key={n.id} n={n} />)
            ) : (
              <Empty
                icon="building"
                title="এই প্রতিষ্ঠানের কোনো নোটিশ এখনো সংগ্রহ হয়নি"
                sub={collectorLine(activeInstitute) ?? undefined}
              />
            )
          ) : (
            <Empty icon="building" title="আগে প্রতিষ্ঠান বেছে নাও" sub="উপরে নাম লিখে খুঁজে বেছে নাও।" />
          )}
        </>
      ) : (
        <StudentInfoTab
          items={studentInfo}
          configured={configured}
          userId={userId}
          onAdd={() => setAddOpen(true)}
          reload={load}
          setLocal={setStudentInfo}
        />
      )}

      {addOpen && (
        <AddInfoSheet
          configured={configured}
          userId={userId}
          authorName={profile?.display_name ?? ""}
          authorInstitute={profile?.institute_name ?? ""}
          onClose={() => setAddOpen(false)}
          onDone={() => {
            setAddOpen(false);
            void load();
          }}
        />
      )}
    </div>
  );
}

function StudentInfoTab({
  items,
  configured,
  userId,
  onAdd,
  reload,
  setLocal,
}: {
  items: StudentInfo[];
  configured: boolean;
  userId: string | null;
  onAdd: () => void;
  reload: () => Promise<void>;
  setLocal: (items: StudentInfo[]) => void;
}) {
  const report = async (item: StudentInfo) => {
    const sb = supabaseBrowser();
    if (!sb || !userId) {
      toast("রিপোর্ট করতে লগইন লাগবে");
      return;
    }
    const { error } = await sb.from("info_reports").insert({
      user_id: userId,
      student_info_id: item.id,
      reason: "ভুল/বিভ্রান্তিকর তথ্য বলে মনে হচ্ছে",
    });
    toast(error ? "আগেই রিপোর্ট করা হয়েছে" : "রিপোর্ট পাঠানো হয়েছে, ধন্যবাদ");
  };
  const remove = async (item: StudentInfo) => {
    const sb = supabaseBrowser();
    if (sb && userId) {
      const { error } = await sb.from("student_info").delete().eq("id", item.id).eq("user_id", userId);
      if (error) {
        toast("মুছতে পারলাম না");
        return;
      }
      toast("মুছে ফেলা হয়েছে");
      await reload();
    } else {
      const next = items.filter((i) => i.id !== item.id);
      lsSet("ps-student-info-local", next);
      setLocal(next);
      toast("মুছে ফেলা হয়েছে");
    }
  };

  return (
    <div style={{ marginTop: 12 }}>
      <div className="card" style={{ marginBottom: 12, borderColor: "#fde68a" }}>
        <div className="row">
          <span style={{ color: "#b45309" }}><Icon name="users" size={22} /></span>
          <div className="small">
            <b>ছাত্রদের দেওয়া তথ্য — অফিসিয়াল নয়।</b> প্রতিটি তথ্যের সঙ্গে সোর্স লিংক দেওয়া থাকে;
            সিদ্ধান্ত নেওয়ার আগে সোর্স যাচাই করো।
            {!configured && " সার্ভার সংযোগ না থাকায় তথ্য শুধু এই ফোনেই থাকবে।"}
          </div>
        </div>
        <button className="btn" style={{ marginTop: 12, width: "100%" }} onClick={onAdd}>
          <Icon name="plus" size={18} /> তথ্য যোগ করো
        </button>
      </div>
      {items.length ? (
        items.map((item) => (
          <article key={item.id} className="card fadein" style={{ marginBottom: 12 }}>
            <div className="row" style={{ flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
              <span className="chip chip-amber">ছাত্রদের দেওয়া তথ্য — অফিসিয়াল নয়</span>
              <span className="chip">{catLabel(item.category)}</span>
              {item.relevant_date && (
                <span className="chip">
                  <Icon name="clock" size={14} /> {bnDate(item.relevant_date)} · {bnDaysLeft(item.relevant_date)}
                </span>
              )}
            </div>
            <div style={{ fontWeight: 700, fontSize: 16.5 }}>{item.title}</div>
            <p className="muted" style={{ margin: "6px 0 0", whiteSpace: "pre-wrap" }}>{item.details}</p>
            <div className="small muted" style={{ marginTop: 8 }}>
              দিয়েছেন: {item.author_name || "একজন ছাত্র"}
              {item.author_institute ? ` · ${item.author_institute}` : ""} · {bnDate(item.created_at)}
            </div>
            <div className="row" style={{ marginTop: 12, flexWrap: "wrap", gap: 8 }}>
              <a className="btn btn-ghost btn-sm" href={item.source_url} target="_blank" rel="noreferrer">
                সোর্স লিংক <Icon name="chev" size={15} />
              </a>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => void shareText(item.title, item.title, item.source_url)}
              >
                <Icon name="share" size={16} /> শেয়ার
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => void report(item)}>
                <Icon name="flag" size={16} /> রিপোর্ট
              </button>
              {(!configured || item.user_id === userId) && (
                <button className="btn btn-ghost btn-sm" onClick={() => void remove(item)}>
                  <Icon name="trash" size={16} /> মুছো
                </button>
              )}
            </div>
          </article>
        ))
      ) : (
        <Empty
          icon="users"
          title="এখনো কেউ তথ্য দেয়নি"
          sub="তোমার প্রতিষ্ঠানের কোনো খবর জানলে সোর্স লিংকসহ যোগ করো — সবার কাজে লাগবে।"
        />
      )}
      <div className="small muted" style={{ textAlign: "center" }}>
        মোট {bnNum(items.length)}টি তথ্য
      </div>
    </div>
  );
}

function AddInfoSheet({
  configured,
  userId,
  authorName,
  authorInstitute,
  onClose,
  onDone,
}: {
  configured: boolean;
  userId: string | null;
  authorName: string;
  authorInstitute: string;
  onClose: () => void;
  onDone: () => void;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("other");
  const [details, setDetails] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [date, setDate] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (title.trim().length < 5) return toast("শিরোনাম আরেকটু বড় করে লিখো");
    if (details.trim().length < 10) return toast("বিস্তারিত লিখো");
    if (!/^https?:\/\/.+\..+/.test(sourceUrl.trim()))
      return toast("সোর্স লিংক আবশ্যক — অফিসিয়াল নোটিশ/পেজের লিংক দাও");
    setBusy(true);
    const row = {
      title: title.trim(),
      category,
      details: details.trim(),
      source_url: sourceUrl.trim(),
      relevant_date: date || null,
    };
    const sb = supabaseBrowser();
    if (sb && userId) {
      const { error } = await sb.from("student_info").insert({
        ...row,
        user_id: userId,
        author_name: authorName,
        author_institute: authorInstitute,
      });
      setBusy(false);
      if (error) return toast("সেভ করা গেল না, আবার চেষ্টা করো");
      toast("তথ্য যোগ হয়েছে, ধন্যবাদ!");
      onDone();
    } else if (sb && !userId) {
      setBusy(false);
      toast("তথ্য দিতে আগে লগইন করো");
    } else {
      const local = lsGet<StudentInfo[]>("ps-student-info-local", []);
      local.unshift({
        id: `local-${Date.now()}`,
        user_id: "local",
        author_name: authorName || "আমি",
        author_institute: authorInstitute,
        created_at: new Date().toISOString(),
        ...row,
      });
      lsSet("ps-student-info-local", local);
      setBusy(false);
      toast("শুধু এই ফোনে সেভ হয়েছে (সার্ভার সংযোগ নেই)");
      onDone();
    }
  };

  return (
    <Sheet title="তথ্য যোগ করো" onClose={onClose}>
      <p className="small muted" style={{ marginTop: 0 }}>
        ছাত্রদের দেওয়া তথ্য হিসেবে দেখানো হবে — অফিসিয়াল নয়। সোর্স লিংক ছাড়া তথ্য নেওয়া হয় না।
        {!configured && " এখন সার্ভার সংযোগ নেই, তাই তথ্য শুধু এই ফোনে থাকবে।"}
      </p>
      <Field label="শিরোনাম">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="যেমন: ৩য় সেমিস্টারের ফরম পূরণ শুরু" />
      </Field>
      <Field label="ধরন">
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.filter((c) => c.key !== "all").map((c) => (
            <option key={c.key} value={c.key}>{c.label}</option>
          ))}
        </select>
      </Field>
      <Field label="বিস্তারিত">
        <textarea rows={4} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="কী, কাদের জন্য, কোথায় — সংক্ষেপে লিখো" />
      </Field>
      <Field label="সোর্স লিংক (আবশ্যক)">
        <input value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://…" inputMode="url" />
      </Field>
      <Field label="গুরুত্বপূর্ণ তারিখ (থাকলে)">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <button className="btn" style={{ width: "100%" }} disabled={busy} onClick={() => void submit()}>
        {busy ? "সেভ হচ্ছে…" : "তথ্য প্রকাশ করো"}
      </button>
    </Sheet>
  );
}
