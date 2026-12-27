"use client";
// রেজাল্ট — easy roll-only lookup shown inside the app, the official
// roll+registration+security-code form below it, saved results, and the
// latest result-publication notices, all shown inside the app.
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabaseBrowser } from "@/lib/supabase/client";
import type { OfficialNotice } from "@/lib/types";
import { bnDate, bnNum, SEMESTERS } from "@/lib/bangla";
import { Icon } from "@/components/icons";
import { Empty, Field, Loading, Sheet, toast } from "@/components/ui";
import { AdminEntryBar } from "@/components/admin-entry";

const CURRICULUMS = [
  { id: "diploma_in_engineering", bn: "ডিপ্লোমা ইন ইঞ্জিনিয়ারিং", en: "Diploma in Engineering" },
  { id: "diploma_in_textile_engineering", bn: "ডিপ্লোমা ইন টেক্সটাইল ইঞ্জিনিয়ারিং", en: "Diploma in Textile Engineering" },
  { id: "diploma_in_agriculture", bn: "ডিপ্লোমা ইন এগ্রিকালচার", en: "Diploma in Agriculture" },
  { id: "diploma_in_fisheries", bn: "ডিপ্লোমা ইন ফিশারিজ", en: "Diploma in Fisheries" },
  { id: "diploma_in_forestry", bn: "ডিপ্লোমা ইন ফরেস্ট্রি", en: "Diploma in Forestry" },
  { id: "diploma_in_livestock", bn: "ডিপ্লোমা ইন লাইভস্টক", en: "Diploma in Livestock" },
  { id: "diploma_in_medical_technology", bn: "ডিপ্লোমা ইন মেডিকেল টেকনোলজি", en: "Diploma in Medical Technology" },
  { id: "diploma_in_commerce", bn: "ডিপ্লোমা ইন কমার্স", en: "Diploma in Commerce" },
  { id: "diploma_in_tourism_and_hospitality", bn: "ডিপ্লোমা ইন ট্যুরিজম অ্যান্ড হসপিটালিটি", en: "Diploma in Tourism and Hospitality" },
  { id: "diploma_in_engineering_army", bn: "ডিপ্লোমা ইন ইঞ্জিনিয়ারিং (আর্মি)", en: "Diploma in Engineering (Army)" },
  { id: "diploma_in_engineering_naval", bn: "ডিপ্লোমা ইন ইঞ্জিনিয়ারিং (নেভাল)", en: "Diploma in Engineering (Naval)" },
  { id: "ssc_vocational", bn: "এসএসসি (ভোকেশনাল)", en: "SSC (Vocational)" },
  { id: "dakhil_vocational", bn: "দাখিল (ভোকেশনাল)", en: "Dakhil (Vocational)" },
  { id: "hsc_vocational", bn: "এইচএসসি (ভোকেশনাল)", en: "HSC (Vocational)" },
  { id: "hsc_bm", bn: "এইচএসসি (বিএমটি)", en: "HSC (BMT)" },
  { id: "certificate_in_marine_trade", bn: "সার্টিফিকেট ইন মেরিন ট্রেড", en: "Certificate in Marine Trade" },
  { id: "certificate_in_medical_ultrasound", bn: "সার্টিফিকেট ইন মেডিকেল আল্ট্রাসাউন্ড", en: "Certificate in Medical Ultrasound" },
  { id: "advanced_certificate_course", bn: "অ্যাডভান্সড সার্টিফিকেট কোর্স", en: "Advanced Certificate Course" },
  { id: "national_skill_standard_basic_certificate_course", bn: "জাতীয় দক্ষতামান বেসিক সার্টিফিকেট", en: "National Skill Standard Basic" },
  { id: "one_year_certificate_course", bn: "এক বছর মেয়াদি সার্টিফিকেট কোর্স", en: "One Year Certificate Course" },
];

// Session -> regulation mapping (2022 probidhan from 2022-23 session,
// 2016 before that, 2010 for the oldest batches).
const SESSIONS = (() => {
  const list: { label: string; regulation: string }[] = [];
  for (let y = 2026; y >= 2012; y--) {
    list.push({
      label: `${y}-${String(y + 1).slice(2)}`,
      regulation: y >= 2022 ? "2022" : y >= 2016 ? "2016" : "2010",
    });
  }
  return list;
})();

type SemesterResult = {
  semester: string | null;
  status?: string | null;
  gpa: string | null;
  cgpa: string | null;
  published_at: string | null;
  referred: {
    code: string | null;
    name: string | null;
    type: string | null;
    types?: string[];
  }[];
  subjects?: {
    code: string | null;
    name: string | null;
    grade: string | null;
    gradePoint: string | null;
    marks: string | null;
    credit: string | null;
  }[];
};
type EasyResult = {
  institute: string | null;
  curriculum: string | null;
  regulation: string | null;
  cgpa: string | null;
  semesters: SemesterResult[];
};
type SavedItem = {
  id: string;
  curriculum: string;
  session: string | null;
  payload: { roll?: string; result?: EasyResult; saved_at?: string };
  created_at: string;
};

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
const toEnDigits = (s: string) =>
  s.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));

const typeBn = (types?: string[], type?: string | null): string => {
  const parts = types?.length ? types : type ? type.split("+") : [];
  const bn = parts
    .map((t) => (t === "T" ? "তত্ত্বীয়" : t === "P" ? "ব্যবহারিক" : t))
    .filter(Boolean);
  return bn.length ? ` (${bn.join(" + ")})` : "";
};
const referredLabel = (r: {
  code: string | null;
  name: string | null;
  type: string | null;
  types?: string[];
}): string =>
  `${r.name ?? "বিষয়"}${r.code ? ` (${r.code})` : ""}${typeBn(r.types, r.type)}`;

function semesterLabel(raw: string | null, idx: number): string {
  if (raw) {
    const n = Number(toEnDigits(raw).match(/\d+/)?.[0]);
    if (n >= 1 && n <= 8) return `${SEMESTERS[n - 1]} সেমিস্টার`;
    return raw;
  }
  return `${SEMESTERS[idx] ?? bnNum(idx + 1)} সেমিস্টার`;
}

export default function ResultPage() {
  const { configured, userId } = useAuth();
  const [curriculumId, setCurriculumId] = useState(CURRICULUMS[0].id);
  const [session, setSession] = useState(SESSIONS[3].label); // 2023-24
  const [roll, setRoll] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EasyResult | null>(null);
  const [saved, setSaved] = useState<SavedItem[]>([]);
  const [viewSaved, setViewSaved] = useState<SavedItem | null>(null);
  const [resultNotices, setResultNotices] = useState<OfficialNotice[]>([]);
  const [noticesLoaded, setNoticesLoaded] = useState(false);

  const curriculum = CURRICULUMS.find((c) => c.id === curriculumId) ?? CURRICULUMS[0];
  const regulation = SESSIONS.find((s) => s.label === session)?.regulation;

  const loadSaved = useCallback(async () => {
    const sb = supabaseBrowser();
    if (sb && userId) {
      const { data } = await sb
        .from("saved_results")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(30);
      if (data) {
        setSaved(data as SavedItem[]);
        return;
      }
    }
    setSaved(lsGet<SavedItem[]>("ps-saved-results", []));
  }, [userId]);

  useEffect(() => {
    void loadSaved();
    const sb = supabaseBrowser();
    if (!sb) {
      setNoticesLoaded(true);
      return;
    }
    sb.from("official_notices")
      .select("*")
      .eq("hidden", false)
      .eq("category", "result")
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(10)
      .then(({ data }) => {
        setResultNotices((data ?? []) as OfficialNotice[]);
        setNoticesLoaded(true);
      });
  }, [loadSaved]);

  const search = async () => {
    const cleanRoll = toEnDigits(roll).replace(/\D/g, "");
    if (!/^\d{6}$|^\d{10}$/.test(cleanRoll)) {
      setError("রোল নম্বর ঠিকমতো দাও — অ্যাডমিট কার্ডের ৬ ডিজিটের রোল।");
      return;
    }
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/result", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ roll: cleanRoll, curriculumId, regulation }),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(
          json.error === "not_found"
            ? "এই রোলের রেজাল্ট পাওয়া গেল না। শিক্ষাক্রম, সেশন আর রোল মিলিয়ে আবার দেখো।"
            : json.error === "server_busy"
              ? "সার্ভার এখন ব্যস্ত। একটু পরে আবার চেষ্টা করো।"
              : "কিছু একটা ভুল হয়েছে। আবার চেষ্টা করো।",
        );
        return;
      }
      setResult(json.result as EasyResult);
    } catch {
      setError("ইন্টারনেট সংযোগ পাওয়া যাচ্ছে না। আবার চেষ্টা করো।");
    } finally {
      setBusy(false);
    }
  };

  const saveResult = async () => {
    if (!result) return;
    const payload = {
      roll: toEnDigits(roll).replace(/\D/g, ""),
      result,
      saved_at: new Date().toISOString(),
    };
    const sb = supabaseBrowser();
    if (sb && userId) {
      const { error: err } = await sb.from("saved_results").insert({
        user_id: userId,
        curriculum: curriculum.bn,
        session,
        payload,
      });
      if (!err) {
        toast("রেজাল্ট সেভ হয়েছে");
        void loadSaved();
        return;
      }
    }
    const local = lsGet<SavedItem[]>("ps-saved-results", []);
    local.unshift({
      id: `local-${Date.now()}`,
      curriculum: curriculum.bn,
      session,
      payload,
      created_at: new Date().toISOString(),
    });
    lsSet("ps-saved-results", local.slice(0, 30));
    toast("এই ফোনে রেজাল্ট সেভ হয়েছে");
    void loadSaved();
  };

  const deleteSaved = async (item: SavedItem) => {
    const sb = supabaseBrowser();
    if (sb && userId && !item.id.startsWith("local-")) {
      await sb.from("saved_results").delete().eq("id", item.id).eq("user_id", userId);
    } else {
      lsSet(
        "ps-saved-results",
        lsGet<SavedItem[]>("ps-saved-results", []).filter((s) => s.id !== item.id),
      );
    }
    toast("মুছে ফেলা হয়েছে");
    void loadSaved();
  };

  const referredAll = useMemo(
    () =>
      (result?.semesters ?? []).flatMap((s, i) =>
        s.referred.map((r) => ({ ...r, semester: semesterLabel(s.semester, i) })),
      ),
    [result],
  );

  const addReferredReminder = async () => {
    if (!referredAll.length) return;
    const title = `রেফার্ড বিষয় প্রস্তুতি: ${referredAll
      .map((r) => r.name ?? r.code ?? "")
      .filter(Boolean)
      .join(", ")}`.slice(0, 180);
    const due = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
    const sb = supabaseBrowser();
    if (sb && userId) {
      const { error: err } = await sb.from("deadlines").insert({
        user_id: userId,
        title,
        category: "final_exam",
        due_date: due,
        note: "রেজাল্ট পেজ থেকে যোগ করা",
      });
      if (!err) {
        toast("রিমাইন্ডারে যোগ হয়েছে — তারিখটা ডেডলাইন পেজে ঠিক করে নিও");
        return;
      }
    }
    const local = lsGet<Record<string, unknown>[]>("ps-local-deadlines", []);
    local.push({
      id: `local-${Date.now()}`, title, category: "final_exam", due_date: due,
      note: null, done: false, created_at: new Date().toISOString(),
    });
    lsSet("ps-local-deadlines", local);
    toast("এই ফোনে রিমাইন্ডারে যোগ হয়েছে — তারিখটা ঠিক করে নিও");
  };

  const shareResult = async (r: EasyResult, rollText: string) => {
    const lines = [
      `রেজাল্ট — রোল: ${rollText}`,
      r.curriculum ?? curriculum.bn,
      r.institute ?? "",
      ...r.semesters.flatMap((s, i) => [
        `${semesterLabel(s.semester, i)}: ${s.gpa ? `GPA ${s.gpa}` : s.referred.length ? `রেফার্ড ${bnNum(s.referred.length)}টি বিষয়` : "—"}`,
        ...s.referred.map((ref) => `  রেফার্ড: ${referredLabel(ref)}`),
        ...(s.subjects ?? []).map(
          (sub) =>
            `  ${sub.name ?? sub.code ?? "বিষয়"}: ${sub.marks ? `নম্বর ${sub.marks}` : sub.grade ? `গ্রেড ${sub.grade}` : sub.gradePoint ? `গ্রেড পয়েন্ট ${sub.gradePoint}` : ""}`,
        ),
      ]),
      r.cgpa ? `CGPA: ${r.cgpa}` : "",
      "পলি সাথী অ্যাপ থেকে",
    ].filter(Boolean);
    const text = lines.join("\n");
    try {
      if (navigator.share) await navigator.share({ title: "আমার রেজাল্ট", text });
      else throw new Error("no share");
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        toast("রেজাল্ট কপি হয়ে গেছে");
      } catch {
        toast("শেয়ার করা গেল না");
      }
    }
  };

  const downloadCard = (r: EasyResult, rollText: string) => {
    const W = 900;
    const referredCount = r.semesters.reduce((n, s) => n + s.referred.length, 0);
    const rows = r.semesters.length;
    const H = 420 + rows * 64 + referredCount * 44 + (r.cgpa ? 90 : 30);
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#064e3b");
    grad.addColorStop(0.55, "#0b6e5d");
    grad.addColorStop(1, "#3730a3");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.beginPath();
    ctx.arc(W - 60, 40, 190, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "700 52px 'Hind Siliguri', sans-serif";
    ctx.fillText("পলি সাথী — রেজাল্ট", 56, 96);
    ctx.font = "400 34px 'Hind Siliguri', sans-serif";
    ctx.fillText(r.curriculum ?? curriculum.bn, 56, 152);
    if (r.institute) {
      ctx.font = "400 30px 'Hind Siliguri', sans-serif";
      ctx.fillText(r.institute.slice(0, 52), 56, 198);
    }
    ctx.font = "600 34px 'Hind Siliguri', sans-serif";
    ctx.fillText(
      `রোল: ${rollText}${r.regulation ? `  ·  প্রবিধান: ${r.regulation}` : ""}`,
      56,
      252,
    );
    let y = 330;
    r.semesters.forEach((s, i) => {
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.beginPath();
      ctx.roundRect(48, y - 42, W - 96, 56, 16);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "600 32px 'Hind Siliguri', sans-serif";
      ctx.fillText(semesterLabel(s.semester, i), 72, y);
      ctx.textAlign = "right";
      ctx.fillText(
        s.gpa ? `GPA ${s.gpa}` : s.referred.length ? `রেফার্ড ${s.referred.length}টি` : "—",
        W - 72,
        y,
      );
      ctx.textAlign = "left";
      y += 64;
      s.referred.forEach((ref) => {
        ctx.fillStyle = "#fecaca";
        ctx.font = "500 28px 'Hind Siliguri', sans-serif";
        ctx.fillText(`রেফার্ড: ${referredLabel(ref)}`.slice(0, 58), 84, y - 18);
        y += 44;
      });
    });
    if (r.cgpa) {
      ctx.font = "800 46px 'Hind Siliguri', sans-serif";
      ctx.fillText(`CGPA: ${r.cgpa}`, 56, y + 52);
    }
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `poli-sathi-result-${rollText}.png`;
    a.click();
    toast("রেজাল্ট কার্ড ডাউনলোড হয়েছে");
  };

  const ResultView = ({ r, rollText }: { r: EasyResult; rollText: string }) => (
    <div className="card fadein" style={{ marginTop: 14, padding: 0, overflow: "hidden" }}>
      <div
        style={{
          background: "linear-gradient(135deg,#064e3b,#0b6e5d 55%,#3730a3)",
          color: "#fff",
          padding: "18px 18px 16px",
        }}
      >
        <div className="spread">
          <div>
            <div style={{ fontWeight: 800, fontSize: 19 }}>{r.curriculum ?? curriculum.bn}</div>
            {r.institute && <div style={{ opacity: 0.92, fontSize: 14.5 }}>{r.institute}</div>}
            <div style={{ opacity: 0.92, fontSize: 14.5, marginTop: 4 }}>
              রোল: {bnNum(rollText)}
              {r.regulation ? ` · প্রবিধান: ${bnNum(r.regulation)}` : ""}
              {session ? ` · সেশন: ${bnNum(session)}` : ""}
            </div>
          </div>
          {r.cgpa && (
            <div style={{ textAlign: "center", background: "rgba(255,255,255,.16)", borderRadius: 16, padding: "8px 14px" }}>
              <div style={{ fontSize: 12, opacity: 0.9 }}>CGPA</div>
              <div style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.1 }}>{r.cgpa}</div>
            </div>
          )}
        </div>
      </div>
      <div style={{ padding: 16 }}>
        {r.semesters.length ? (
          r.semesters.map((s, i) => (
            <div
              key={i}
              style={{
                border: "1px solid var(--border)",
                borderRadius: 16,
                padding: "12px 14px",
                marginBottom: 10,
                background: "var(--surface2)",
              }}
            >
              <div className="spread">
                <div style={{ fontWeight: 700 }}>{semesterLabel(s.semester, i)}</div>
                {s.gpa ? (
                  <span className="chip chip-green" style={{ fontSize: 15, padding: "5px 14px" }}>
                    GPA {s.gpa}
                  </span>
                ) : s.referred.length ? (
                  <span className="chip chip-red">রেফার্ড {bnNum(s.referred.length)}টি বিষয়</span>
                ) : s.status && /fail|refer/i.test(s.status) ? (
                  <span className="chip chip-red">রেফার্ড আছে</span>
                ) : (
                  <span className="chip">GPA প্রকাশ হয়নি</span>
                )}
              </div>
              {s.cgpa && <div className="small muted" style={{ marginTop: 4 }}>CGPA: {s.cgpa}</div>}
              {s.published_at && (
                <div className="small muted" style={{ marginTop: 2 }}>
                  প্রকাশ: {bnDate(s.published_at) || s.published_at}
                </div>
              )}
              {s.referred.length > 0 && (
                <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
                  {s.referred.map((ref, j) => (
                    <li key={j} style={{ color: "var(--danger)", fontSize: 14.5 }}>
                      {referredLabel(ref)}
                    </li>
                  ))}
                </ul>
              )}
              <details style={{ marginTop: 10 }}>
                <summary
                  style={{ cursor: "pointer", fontWeight: 700, fontSize: 14.5, color: "var(--accent)" }}
                >
                  বিস্তারিত দেখো
                </summary>
                <div style={{ marginTop: 8 }}>
                  {s.subjects && s.subjects.length > 0 ? (
                    <div style={{ overflowX: "auto" }}>
                      <table>
                        <thead>
                          <tr>
                            <th>বিষয়</th>
                            <th>কোড</th>
                            {s.subjects.some((x) => x.marks) && <th>নম্বর</th>}
                            {s.subjects.some((x) => x.grade) && <th>গ্রেড</th>}
                            {s.subjects.some((x) => x.gradePoint) && <th>গ্রেড পয়েন্ট</th>}
                            {s.subjects.some((x) => x.credit) && <th>ক্রেডিট</th>}
                          </tr>
                        </thead>
                        <tbody>
                          {s.subjects.map((sub, j) => (
                            <tr key={j}>
                              <td>{sub.name ?? "—"}</td>
                              <td>{sub.code ?? "—"}</td>
                              {s.subjects!.some((x) => x.marks) && <td>{sub.marks ?? "—"}</td>}
                              {s.subjects!.some((x) => x.grade) && <td>{sub.grade ?? "—"}</td>}
                              {s.subjects!.some((x) => x.gradePoint) && (
                                <td>{sub.gradePoint ?? "—"}</td>
                              )}
                              {s.subjects!.some((x) => x.credit) && <td>{sub.credit ?? "—"}</td>}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="small muted">
                      বোর্ড বিষয়ভিত্তিক নম্বর প্রকাশ করে না, গ্রেড প্রকাশ করে। এই সেমিস্টারের
                      বিষয়ভিত্তিক গ্রেড দেখতে নিচের মার্কশিট ফর্মে রোল ও রেজিস্ট্রেশন নম্বর দাও।
                      <div style={{ marginTop: 8 }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            document
                              .getElementById("official-result")
                              ?.scrollIntoView({ behavior: "smooth" });
                            window.dispatchEvent(new Event("ps-open-official"));
                          }}
                        >
                          বিষয়ভিত্তিক গ্রেড দেখো
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </details>
            </div>
          ))
        ) : (
          <div className="muted">সেমিস্টারের তথ্য পাওয়া যায়নি।</div>
        )}
        <div className="row" style={{ flexWrap: "wrap", gap: 8, marginTop: 6 }}>
          <button className="btn btn-sm" onClick={() => void saveResult()}>
            <Icon name="bookmark" size={16} /> সেভ করো
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => downloadCard(r, rollText)}>
            <Icon name="download" size={16} /> কার্ড ডাউনলোড
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => void shareResult(r, rollText)}>
            <Icon name="share" size={16} /> শেয়ার
          </button>
          {referredAll.length > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={() => void addReferredReminder()}>
              <Icon name="bell" size={16} /> রেফার্ড রিমাইন্ডার
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <header className="hero" style={{ marginBottom: 16 }}>
        <h1 className="h-title" style={{ fontSize: 26 }}>রেজাল্ট দেখো</h1>
        <p style={{ margin: "6px 0 0", opacity: 0.92 }}>
          শুধু রোল নম্বর দিলেই সব সেমিস্টারের GPA, CGPA আর রেফার্ড বিষয় এখানেই দেখা যাবে।
        </p>
      </header>

      <section className="card">
        <Field label="শিক্ষাক্রম">
          <select value={curriculumId} onChange={(e) => setCurriculumId(e.target.value)}>
            {CURRICULUMS.map((c) => (
              <option key={c.id} value={c.id}>{c.bn}</option>
            ))}
          </select>
        </Field>
        <div className="grid2">
          <Field label="সেশন">
            <select value={session} onChange={(e) => setSession(e.target.value)}>
              {SESSIONS.map((s) => (
                <option key={s.label} value={s.label}>
                  {bnNum(s.label)}
                </option>
              ))}
            </select>
            <div className="small muted" style={{ marginTop: 4 }}>
              প্রবিধান {bnNum(regulation ?? "")}
            </div>
          </Field>
          <Field label="রোল নম্বর">
            <input
              value={roll}
              onChange={(e) => setRoll(e.target.value)}
              placeholder="যেমন: ১২৩৪৫৬"
              inputMode="numeric"
              autoComplete="off"
            />
          </Field>
        </div>
        <button className="btn" style={{ width: "100%" }} disabled={busy} onClick={() => void search()}>
          <Icon name="result" size={19} /> {busy ? "খুঁজছি…" : "রেজাল্ট দেখাও"}
        </button>
        {error && (
          <div
            className="card"
            style={{ marginTop: 12, borderColor: "#fecaca", background: "color-mix(in srgb,#fee2e2 45%,var(--surface))" }}
          >
            <div className="small"><b>{error}</b></div>
          </div>
        )}
        {busy && <Loading text="রেজাল্ট আনা হচ্ছে…" />}
        {result && !busy && (
          <ResultView r={result} rollText={toEnDigits(roll).replace(/\D/g, "")} />
        )}
      </section>

      <OfficialForm />

      <section>
        <div className="row" style={{ margin: "22px 0 10px", alignItems: "stretch", gap: 10 }}>
          <div id="saved-result-bar" className="hidden-bar" style={{ display: "flex" }}>
            <AdminEntryBar />
          </div>
          <h2 style={{ fontSize: 19, fontWeight: 800, margin: 0, alignSelf: "center" }}>
            আমার সেভ করা রেজাল্ট
          </h2>
        </div>
        {saved.length ? (
          saved.map((item) => (
            <div key={item.id} className="card" style={{ marginBottom: 10 }}>
              <div className="spread">
                <div>
                  <div style={{ fontWeight: 700 }}>{item.curriculum}</div>
                  <div className="small muted">
                    {item.payload?.roll ? `রোল: ${bnNum(item.payload.roll)} · ` : ""}
                    {item.session ? `সেশন: ${bnNum(item.session)} · ` : ""}
                    সেভ: {bnDate(item.created_at)}
                    {item.payload?.result?.cgpa ? ` · CGPA: ${item.payload.result.cgpa}` : ""}
                  </div>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => setViewSaved(item)}>
                    দেখো
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    aria-label="মুছো"
                    onClick={() => void deleteSaved(item)}
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <Empty
            icon="bookmark"
            title="এখনো কোনো রেজাল্ট সেভ করা হয়নি"
            sub="রেজাল্ট দেখে “সেভ করো” চাপলেই এখানে থেকে যাবে।"
          />
        )}
      </section>

      <section>
        <h2 className="section-title">সর্বশেষ রেজাল্ট প্রকাশের নোটিশ</h2>
        {!noticesLoaded ? (
          <Loading />
        ) : resultNotices.length ? (
          resultNotices.map((n) => (
            <article key={n.id} className="card" style={{ marginBottom: 10 }}>
              <div style={{ fontWeight: 700 }}>{n.key_fact ?? n.title}</div>
              <div className="small muted" style={{ marginTop: 4 }}>
                {n.published_at ? `প্রকাশ: ${bnDate(n.published_at)}` : ""}
                {n.important_date ? ` · তারিখ: ${bnDate(n.important_date)}` : ""}
              </div>
              <div className="row" style={{ marginTop: 10, gap: 8, flexWrap: "wrap" }}>
                <a className="btn btn-ghost btn-sm" href={n.pdf_url ?? n.url} target="_blank" rel="noreferrer">
                  <Icon name="download" size={15} /> PDF দেখো
                </a>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={async () => {
                    const text = n.key_fact ?? n.title;
                    try {
                      if (navigator.share)
                        await navigator.share({ title: text, text, url: n.pdf_url ?? n.url });
                      else throw new Error("no share");
                    } catch {
                      await navigator.clipboard.writeText(`${text}\n${n.pdf_url ?? n.url}`).catch(() => undefined);
                      toast("কপি হয়ে গেছে");
                    }
                  }}
                >
                  <Icon name="share" size={15} /> শেয়ার
                </button>
              </div>
            </article>
          ))
        ) : (
          <Empty
            icon="notice"
            title={configured ? "রেজাল্ট প্রকাশের নোটিশ এখনো সংগ্রহ হয়নি" : "সার্ভার সংযোগ চালু হলে নোটিশ আসবে"}
            sub="নতুন রেজাল্ট প্রকাশের অফিসিয়াল নোটিশ এলেই এখানে দেখা যাবে।"
          />
        )}
      </section>

      {viewSaved?.payload?.result && (
        <Sheet title="সেভ করা রেজাল্ট" onClose={() => setViewSaved(null)}>
          <ResultView
            r={viewSaved.payload.result}
            rollText={viewSaved.payload.roll ?? ""}
          />
        </Sheet>
      )}
    </div>
  );
}

// ------------------------------------------------------------ official form
type OfficialCurriculum = { id: number | null; code: string; name: string; totalSemesters: number };

function OfficialForm() {
  const [open, setOpen] = useState(false);
  const [curriculums, setCurriculums] = useState<OfficialCurriculum[]>([]);
  const [captchaImage, setCaptchaImage] = useState<string | null>(null);
  const [captchaQuestion, setCaptchaQuestion] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loadingCaptcha, setLoadingCaptcha] = useState(false);
  const [examination, setExamination] = useState("All Diploma");
  const [code, setCode] = useState("");
  const [semester, setSemester] = useState(1);
  const [examYear, setExamYear] = useState(new Date().getFullYear());
  const [roll, setRoll] = useState("");
  const [registration, setRegistration] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<unknown>(null);

  const loadCaptcha = useCallback(async () => {
    setLoadingCaptcha(true);
    try {
      const res = await fetch("/api/result/official");
      const json = await res.json();
      if (Array.isArray(json.curriculums) && json.curriculums.length) {
        setCurriculums(json.curriculums as OfficialCurriculum[]);
        setCode((prev) => prev || (json.curriculums[0] as OfficialCurriculum).code);
      }
      setCaptchaImage(json.captchaImage ?? null);
      setCaptchaQuestion(json.captchaQuestion ?? null);
      setToken(json.token ?? null);
      if (!json.ok) setError("সার্ভার এখন ব্যস্ত। একটু পরে আবার চেষ্টা করো।");
    } catch {
      setError("সার্ভার এখন ব্যস্ত। একটু পরে আবার চেষ্টা করো।");
    } finally {
      setLoadingCaptcha(false);
    }
  }, []);

  useEffect(() => {
    if (open && !token && !loadingCaptcha) void loadCaptcha();
  }, [open, token, loadingCaptcha, loadCaptcha]);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("ps-open-official", onOpen);
    return () => window.removeEventListener("ps-open-official", onOpen);
  }, []);

  const selected = curriculums.find((c) => c.code === code);
  const maxSemester = selected?.totalSemesters ?? 8;
  const years = useMemo(() => {
    const now = new Date().getFullYear();
    return Array.from({ length: now - 2004 }, (_, i) => now - i);
  }, []);

  const submit = async () => {
    const cleanRoll = toEnDigits(roll).replace(/\D/g, "");
    const cleanReg = toEnDigits(registration).replace(/\D/g, "");
    if (!/^\d{6}$/.test(cleanRoll)) return setError("৬ ডিজিটের রোল নম্বর দাও।");
    if (!/^\d{6,10}$/.test(cleanReg)) return setError("রেজিস্ট্রেশন নম্বর ঠিকমতো দাও।");
    if (!code) return setError("শিক্ষাক্রম বেছে নাও।");
    if (!answer.trim()) return setError("ছবিতে দেখানো কোডটা লিখো।");
    setBusy(true);
    setError(null);
    setData(null);
    try {
      const res = await fetch("/api/result/official", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          examination,
          curriculumCode: code,
          curriculumId: selected?.id ?? null,
          semester,
          examYear,
          roll: cleanRoll,
          registration: cleanReg,
          token,
          captchaAnswer: answer.trim(),
        }),
      });
      const json = await res.json();
      if (json.ok) {
        setData(json.data);
      } else {
        setError(
          json.error === "captcha_wrong"
            ? "সিকিউরিটি কোড ভুল হয়েছে বা মেয়াদ শেষ। নতুন কোড নিয়ে আবার লিখো।"
            : json.error === "not_found"
              ? "রেজাল্ট পাওয়া গেল না। সেমিস্টার, পরীক্ষার বছর, রোল ও রেজিস্ট্রেশন মিলিয়ে দেখো।"
              : "সার্ভার এখন ব্যস্ত। একটু পরে আবার চেষ্টা করো।",
        );
        setAnswer("");
        void loadCaptcha();
      }
    } catch {
      setError("সার্ভার এখন ব্যস্ত। একটু পরে আবার চেষ্টা করো।");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card" id="official-result" style={{ marginTop: 16 }}>
      <button
        className="spread"
        style={{ width: "100%", background: "none", border: "none", padding: 0, color: "inherit" }}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <span style={{ fontWeight: 800, fontSize: 17.5 }}>মার্কশিটসহ বিস্তারিত রেজাল্ট</span>
        <Icon name={open ? "x" : "chev"} size={20} />
      </button>
      <p className="small muted" style={{ margin: "6px 0 0" }}>
        রোল ও রেজিস্ট্রেশন নম্বর দিয়ে বিষয়ভিত্তিক গ্রেডসহ পুরো মার্কশিট দেখো।
      </p>
      {open && (
        <div style={{ marginTop: 14 }}>
          <Field label="পরীক্ষা">
            <select value={examination} onChange={(e) => setExamination(e.target.value)}>
              <option>All Diploma</option>
              <option>HSC/Equivalent (VOC)</option>
              <option>SSC/Dakhil (VOC)</option>
              <option>JSC/JDC (VOC)</option>
              <option>Short Course</option>
            </select>
          </Field>
          <Field label="শিক্ষাক্রম">
            <select value={code} onChange={(e) => setCode(e.target.value)}>
              {curriculums.length ? (
                curriculums.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.name}
                  </option>
                ))
              ) : (
                <option value="">লোড হচ্ছে…</option>
              )}
            </select>
          </Field>
          <div className="grid2">
            <Field label="সেমিস্টার / শ্রেণি">
              <select value={semester} onChange={(e) => setSemester(Number(e.target.value))}>
                {Array.from({ length: maxSemester }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {SEMESTERS[n - 1] ?? bnNum(n)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="পরীক্ষার বছর">
              <select value={examYear} onChange={(e) => setExamYear(Number(e.target.value))}>
                {years.map((y) => (
                  <option key={y} value={y}>{bnNum(y)}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="grid2">
            <Field label="রোল নম্বর">
              <input value={roll} onChange={(e) => setRoll(e.target.value)} inputMode="numeric" autoComplete="off" placeholder="৬ ডিজিট" />
            </Field>
            <Field label="রেজিস্ট্রেশন নম্বর">
              <input value={registration} onChange={(e) => setRegistration(e.target.value)} inputMode="numeric" autoComplete="off" placeholder="৬–১০ ডিজিট" />
            </Field>
          </div>
          <Field label="সিকিউরিটি কোড">
            <div className="row" style={{ gap: 10 }}>
              <div
                style={{
                  background: "#fff",
                  border: "1.5px solid var(--border)",
                  borderRadius: 14,
                  padding: "6px 10px",
                  minWidth: 150,
                  minHeight: 52,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {captchaImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={captchaImage} alt="সিকিউরিটি কোড" style={{ maxHeight: 44 }} />
                ) : (
                  <span className="small muted">{captchaQuestion ?? (loadingCaptcha ? "আসছে…" : "কোড আসেনি")}</span>
                )}
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setAnswer("");
                  void loadCaptcha();
                }}
              >
                নতুন কোড
              </button>
            </div>
            <input
              style={{ marginTop: 10 }}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="ছবিতে দেখানো কোডটা এখানে লিখো"
              autoComplete="off"
            />
          </Field>
          <button className="btn" style={{ width: "100%" }} disabled={busy} onClick={() => void submit()}>
            <Icon name="search" size={18} /> {busy ? "খুঁজছি…" : "মার্কশিট দেখাও"}
          </button>
          {error && (
            <div
              className="card"
              style={{ marginTop: 12, borderColor: "#fecaca", background: "color-mix(in srgb,#fee2e2 45%,var(--surface))" }}
            >
              <div className="small"><b>{error}</b></div>
            </div>
          )}
          {data !== null && <OfficialResultView data={data} />}
        </div>
      )}
    </section>
  );
}

function OfficialResultView({ data }: { data: unknown }) {
  const rows = useMemo(() => flattenRows(data), [data]);
  const summary = useMemo(() => flattenSummary(data), [data]);
  return (
    <div className="fadein" style={{ marginTop: 16 }}>
      {summary.length > 0 && (
        <div className="card" style={{ marginBottom: 12, background: "var(--surface2)" }}>
          {summary.map(([k, v]) => (
            <div key={k} className="spread" style={{ padding: "4px 0", gap: 12 }}>
              <span className="muted small">{k}</span>
              <b style={{ textAlign: "right" }}>{v}</b>
            </div>
          ))}
        </div>
      )}
      {rows.length > 0 ? (
        <>
        {!Object.keys(rows[0]).some((h) => /নম্বর|marks/i.test(h)) && (
          <div className="small muted" style={{ marginBottom: 8 }}>
            বোর্ড বিষয়ভিত্তিক নম্বর প্রকাশ করে না, গ্রেড প্রকাশ করে — তাই এখানে গ্রেডই দেখানো হচ্ছে।
          </div>
        )}
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                {Object.keys(rows[0]).map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i}>
                  {Object.values(row).map((v, j) => (
                    <td key={j}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      ) : (
        <div className="muted small">মার্কশিটের তথ্য এসেছে, কিন্তু সাজানো যাচ্ছে না।</div>
      )}
    </div>
  );
}

const LABELS: Record<string, string> = {
  subjectCode: "বিষয় কোড", subject_code: "বিষয় কোড", code: "বিষয় কোড",
  subjectName: "বিষয়", subject_name: "বিষয়", subject: "বিষয়",
  grade: "গ্রেড", letterGrade: "গ্রেড", gradePoint: "গ্রেড পয়েন্ট",
  grade_point: "গ্রেড পয়েন্ট", gp: "গ্রেড পয়েন্ট", credit: "ক্রেডিট",
  credits: "ক্রেডিট", creditHour: "ক্রেডিট", marks: "নম্বর",
  obtainedMarks: "প্রাপ্ত নম্বর", totalMarks: "মোট নম্বর",
  studentName: "নাম", name: "নাম", fatherName: "পিতার নাম", motherName: "মাতার নাম",
  rollNo: "রোল", roll: "রোল", registrationNo: "রেজিস্ট্রেশন", instituteName: "প্রতিষ্ঠান",
  institute: "প্রতিষ্ঠান", curriculumName: "শিক্ষাক্রম", curriculum: "শিক্ষাক্রম",
  session: "সেশন", regulation: "প্রবিধান", semester: "সেমিস্টার", gpa: "GPA",
  cgpa: "CGPA", status: "অবস্থা", resultStatus: "অবস্থা", examYear: "পরীক্ষার বছর",
};
const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function flattenSummary(data: unknown): [string, string][] {
  const out: [string, string][] = [];
  const visit = (o: Record<string, unknown>, depth: number) => {
    for (const [k, v] of Object.entries(o)) {
      if (LABELS[k] && (typeof v === "string" || typeof v === "number")) {
        if (!out.some(([label]) => label === LABELS[k])) out.push([LABELS[k], String(v)]);
      } else if (depth < 2 && isObj(v)) {
        visit(v, depth + 1);
      }
    }
  };
  if (isObj(data)) visit(data, 0);
  return out.slice(0, 14);
}

function flattenRows(data: unknown): Record<string, string>[] {
  let best: Record<string, unknown>[] = [];
  const visit = (v: unknown, depth: number) => {
    if (depth > 4) return;
    if (Array.isArray(v)) {
      const objs = v.filter(isObj);
      if (objs.length > best.length && objs.some((o) => Object.keys(o).length >= 2)) best = objs;
      v.forEach((item) => visit(item, depth + 1));
    } else if (isObj(v)) {
      Object.values(v).forEach((item) => visit(item, depth + 1));
    }
  };
  visit(data, 0);
  return best.map((row) => {
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(row)) {
      if (typeof v === "string" || typeof v === "number") out[LABELS[k] ?? k] = String(v);
    }
    return out;
  });
}
