"use client";
/**
 * নোটিফিকেশন সেন্টার — computed from real data only:
 *  - notifications table (fee-order status etc., own rows)
 *  - official_notices for followed sources (notice_follows), else latest
 *  - deadlines due within 7 days (table when logged in, else local)
 *  - chat: best-effort unread DM count since last chat visit (placeholder —
 *    there is no per-message read receipt table yet, labelled as আনুমানিক)
 * Read state: notifications.read in DB; computed items in localStorage.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { supabaseBrowser } from "@/lib/supabase/client";
import { bnDate, bnDaysLeft, bnNum, daysLeft } from "@/lib/bangla";
import type { AppNotification, Deadline, OfficialNotice } from "@/lib/types";
import { Icon, IconBadge } from "@/components/icons";
import { Empty, Loading, OfflineBanner, toast } from "@/components/ui";
import {
  isPushSubscribed, pushPermission, pushSupported, setUnreadBadge,
  subscribePush, unsubscribePush, VAPID_PUBLIC_KEY,
} from "@/lib/push";

type Item = {
  id: string; kind: "notice" | "deadline" | "fee" | "chat" | "system";
  title: string; body: string; link: string | null; at: string; read: boolean;
  dbId?: string;
};

const READ_KEY = "ps-notif-read";
function localReadIds(): string[] {
  try { return JSON.parse(localStorage.getItem(READ_KEY) ?? "[]") as string[]; } catch { return []; }
}
function saveLocalReadIds(ids: string[]) {
  try { localStorage.setItem(READ_KEY, JSON.stringify(ids.slice(-300))); } catch { /* ignore */ }
}

/** Local deadlines (unconfigured / logged-out mode). Key owned by deadlines
 *  feature; try the known candidates defensively. */
function localDeadlines(): Deadline[] {
  for (const key of ["ps-deadlines", "ps-local-deadlines", "poli-sathi-deadlines"]) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const arr = JSON.parse(raw) as Deadline[];
      if (Array.isArray(arr)) return arr.filter((d) => d && d.due_date && d.title);
    } catch { /* try next */ }
  }
  return [];
}

const KIND_META: Record<Item["kind"], { icon: string; grad: number; label: string }> = {
  notice: { icon: "notice", grad: 1, label: "সরকারি নোটিশ" },
  deadline: { icon: "calendar", grad: 3, label: "ডেডলাইন" },
  fee: { icon: "wallet", grad: 0, label: "ফি অর্ডার" },
  chat: { icon: "chat", grad: 4, label: "চ্যাট" },
  system: { icon: "bell", grad: 2, label: "পলি সাথী" },
};
const SOURCE_LABEL: Record<string, string> = {
  bteb: "কারিগরি শিক্ষা বোর্ড (BTEB)", dte: "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
  admission: "ভর্তি বিজ্ঞপ্তি", institute: "ইনস্টিটিউট",
};

export default function NotificationsPage() {
  const { configured, loading, userId, profile } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(true);
  const [pushState, setPushState] = useState<"unknown" | "on" | "off" | "denied" | "unsupported" | "no-vapid">("unknown");
  const [pushBusy, setPushBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    const readIds = new Set(localReadIds());
    const out: Item[] = [];
    const sb = supabaseBrowser();

    if (sb) {
      /* followed sources (shape: user_id + source) — defensive */
      let followed: string[] = [];
      if (userId) {
        const { data } = await sb.from("notice_follows").select("*").eq("user_id", userId);
        followed = ((data ?? []) as Record<string, unknown>[])
          .map((r) => (typeof r.source === "string" ? r.source : ""))
          .filter(Boolean);
      }
      let q = sb.from("official_notices")
        .select("id, source, institute_id, title, key_fact, important_date, category, audience, published_at, url, pdf_url, dedupe_key, hidden, created_at")
        .eq("hidden", false)
        .order("created_at", { ascending: false })
        .limit(30);
      if (followed.length > 0) q = q.in("source", followed);
      const { data: notices } = await q;
      for (const n of ((notices ?? []) as OfficialNotice[])) {
        const id = `notice:${n.id}`;
        out.push({
          id, kind: "notice",
          title: n.title,
          body: [SOURCE_LABEL[n.source] ?? n.source, n.key_fact,
            n.important_date ? `তারিখ: ${bnDate(n.important_date)}` : ""]
            .filter(Boolean).join(" · "),
          link: "/notices", at: n.published_at ?? n.created_at, read: readIds.has(id),
        });
      }

      if (userId) {
        const { data: dbNotifs } = await sb.from("notifications")
          .select("id, user_id, kind, title, body, link, read, created_at")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(50);
        for (const n of ((dbNotifs ?? []) as AppNotification[])) {
          out.push({
            id: `db:${n.id}`, dbId: n.id,
            kind: /fee|order|payment/i.test(n.kind) ? "fee" : "system",
            title: n.title, body: n.body, link: n.link,
            at: n.created_at, read: n.read,
          });
        }

        /* chat unread (best-effort placeholder: DM messages since last visit) */
        let since = "";
        try { since = localStorage.getItem("ps-chat-last-read") ?? ""; } catch { /* ignore */ }
        if (since) {
          const { count } = await sb.from("chat_messages")
            .select("id", { count: "exact", head: true })
            .like("room_key", `dm:%${userId}%`)
            .neq("sender_id", userId)
            .gt("created_at", since);
          if (count && count > 0) {
            out.push({
              id: "chat:unread", kind: "chat",
              title: `${bnNum(count)}টি নতুন ব্যক্তিগত মেসেজ (আনুমানিক)`,
              body: "চ্যাটে গিয়ে মেসেজগুলো দেখো।",
              link: "/chat", at: new Date().toISOString(), read: false,
            });
          }
        }
      }
    }

    /* deadlines ≤ 7 days (table when logged in, otherwise local) */
    let deadlines: Deadline[] = [];
    if (sb && userId) {
      const { data } = await sb.from("deadlines")
        .select("id, user_id, title, category, due_date, note, done, created_at")
        .eq("user_id", userId).eq("done", false)
        .order("due_date", { ascending: true }).limit(50);
      deadlines = (data ?? []) as Deadline[];
    } else {
      deadlines = localDeadlines().filter((d) => !d.done);
    }
    for (const d of deadlines) {
      const left = daysLeft(d.due_date);
      if (left > 7) continue;
      const id = `deadline:${d.id}:${d.due_date}`;
      out.push({
        id, kind: "deadline",
        title: d.title,
        body: `${bnDaysLeft(d.due_date)} · ${bnDate(d.due_date)}${d.note ? ` · ${d.note}` : ""}`,
        link: "/deadlines", at: d.due_date, read: readIds.has(id),
      });
    }

    out.sort((a, b) => {
      if (a.read !== b.read) return a.read ? 1 : -1;
      return b.at.localeCompare(a.at);
    });
    setItems(out);
    setUnreadBadge(out.filter((i) => !i.read).length);
    setBusy(false);
  }, [userId]);

  useEffect(() => { if (!loading) void load(); }, [loading, load]);

  useEffect(() => {
    (async () => {
      if (!pushSupported()) { setPushState("unsupported"); return; }
      if (!VAPID_PUBLIC_KEY) { setPushState("no-vapid"); return; }
      if (pushPermission() === "denied") { setPushState("denied"); return; }
      setPushState((await isPushSubscribed()) ? "on" : "off");
    })();
  }, []);

  const unread = useMemo(() => items.filter((i) => !i.read).length, [items]);

  async function markRead(item: Item) {
    if (item.read) return;
    setItems((prev) => {
      const next = prev.map((i) => (i.id === item.id ? { ...i, read: true } : i));
      setUnreadBadge(next.filter((i) => !i.read).length);
      return next;
    });
    if (item.dbId) {
      const sb = supabaseBrowser();
      if (sb) await sb.from("notifications").update({ read: true }).eq("id", item.dbId);
    } else {
      saveLocalReadIds([...localReadIds(), item.id]);
    }
  }

  async function markAllRead() {
    const sb = supabaseBrowser();
    if (sb && userId) {
      await sb.from("notifications").update({ read: true }).eq("user_id", userId).eq("read", false);
    }
    saveLocalReadIds([...localReadIds(), ...items.filter((i) => !i.dbId).map((i) => i.id)]);
    setItems((prev) => prev.map((i) => ({ ...i, read: true })));
    setUnreadBadge(0);
    toast("সব নোটিফিকেশন পড়া হয়েছে");
  }

  async function togglePush() {
    if (pushBusy) return;
    setPushBusy(true);
    try {
      if (pushState === "on") {
        await unsubscribePush();
        setPushState("off");
        toast("পুশ নোটিফিকেশন বন্ধ করা হয়েছে");
        return;
      }
      const res = await subscribePush(userId);
      if (res.ok) {
        setPushState("on");
        toast("পুশ নোটিফিকেশন চালু হয়েছে");
      } else if (res.reason === "denied") {
        setPushState("denied");
        toast("ব্রাউজারে নোটিফিকেশনের অনুমতি বন্ধ আছে — সেটিংস থেকে চালু করো");
      } else if (res.reason === "not-logged-in") {
        toast("পুশ চালু করতে আগে লগইন করো");
      } else if (res.reason === "no-vapid") {
        setPushState("no-vapid");
        toast("সার্ভারে পুশ এখনো সেটআপ হয়নি");
      } else {
        toast("পুশ চালু করা যায়নি — আবার চেষ্টা করো");
      }
    } finally { setPushBusy(false); }
  }

  return (
    <div className="fadein">
      <div className="hero" style={{ padding: "20px 18px" }}>
        <div className="spread">
          <div className="row">
            <IconBadge name="bell" i={1} size={52} />
            <div>
              <h1 style={{ margin: 0, fontSize: 22 }}>নোটিফিকেশন</h1>
              <div className="small" style={{ opacity: 0.9 }}>
                {unread > 0 ? `${bnNum(unread)}টি নতুন` : "নতুন কিছু নেই"}
                {profile ? ` · ${profile.display_name}` : ""}
              </div>
            </div>
          </div>
          {unread > 0 && (
            <button className="btn btn-sm glass" style={{ color: "#fff" }} onClick={() => void markAllRead()}>
              <Icon name="check" size={16} /> সব পড়া
            </button>
          )}
        </div>
      </div>

      {!configured && <div style={{ marginTop: 14 }}><OfflineBanner /></div>}
      {configured && !userId && (
        <div className="card" style={{ marginTop: 14 }}>
          <div className="row">
            <span style={{ color: "var(--teal2)" }}><Icon name="user" size={22} /></span>
            <div className="small">
              লগইন করলে ফি অর্ডারের আপডেট, নিজের ডেডলাইন আর চ্যাটের খবর এখানে আসবে।{" "}
              <Link href="/profile" style={{ color: "var(--teal2)", fontWeight: 700 }}>লগইন করো</Link>
            </div>
          </div>
        </div>
      )}

      {/* web push */}
      <div className="card" style={{ marginTop: 14 }}>
        <div className="spread">
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800 }}>ফোনে নোটিফিকেশন (পুশ)</div>
            <div className="small muted">
              {pushState === "on" && "চালু আছে — নতুন নোটিশ ও ডেডলাইনের খবর ফোনে যাবে।"}
              {pushState === "off" && "চালু করলে নতুন সরকারি নোটিশ ও ডেডলাইনের খবর ফোনে পাবে। অনুমতি শুধু তুমি ট্যাপ করলেই চাওয়া হবে।"}
              {pushState === "denied" && "ব্রাউজারে অনুমতি বন্ধ করা আছে। ব্রাউজারের সাইট সেটিংস থেকে নোটিফিকেশন চালু করে আবার এসো।"}
              {pushState === "unsupported" && "এই ব্রাউজারে পুশ নোটিফিকেশন চলে না। Chrome-এ অ্যাপটি হোম স্ক্রিনে যোগ (Install) করে চেষ্টা করো।"}
              {pushState === "no-vapid" && "সার্ভারে পুশ এখনো সেটআপ হয়নি — সেটআপ হলেই এখানে চালু করা যাবে।"}
              {pushState === "unknown" && "অবস্থা দেখা হচ্ছে…"}
            </div>
          </div>
          {(pushState === "on" || pushState === "off") && (
            <button className={`btn btn-sm ${pushState === "on" ? "btn-ghost" : ""}`}
              disabled={pushBusy} onClick={() => void togglePush()} style={{ flex: "none" }}>
              <Icon name="bell" size={16} /> {pushState === "on" ? "বন্ধ করো" : "চালু করো"}
            </button>
          )}
        </div>
        <p className="small muted" style={{ margin: "10px 0 0" }}>
          সৎ কথা: অ্যাপ বন্ধ থাকলে পুশ পৌঁছানো ব্রাউজার ও ফোনের (Android) উপর নির্ভর করে —
          ব্যাটারি সেভার বা ব্রাউজার বন্ধ থাকলে দেরি হতে পারে বা নাও আসতে পারে।
          তাই জরুরি তারিখের জন্য অ্যাপ খুলে নোটিশ ও ডেডলাইন দেখে নেওয়াই সবচেয়ে নিরাপদ।
        </p>
      </div>

      <h2 className="section-title">সব খবর</h2>
      {busy || loading ? <Loading text="নোটিফিকেশন লোড হচ্ছে…" /> : items.length === 0 ? (
        <Empty icon="bell" title="এখনো কোনো নোটিফিকেশন নেই"
          sub="নতুন সরকারি নোটিশ, ডেডলাইন (৭ দিনের মধ্যে) বা ফি অর্ডারের আপডেট এলে এখানে দেখাবে।" />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {items.map((item) => {
            const meta = KIND_META[item.kind];
            const inner = (
              <>
                <span className="row" style={{ minWidth: 0, alignItems: "flex-start" }}>
                  <IconBadge name={meta.icon} i={meta.grad} size={46} />
                  <span style={{ minWidth: 0 }}>
                    <span className="row" style={{ gap: 6, flexWrap: "wrap" }}>
                      <span className={`chip ${item.read ? "" : "chip-green"}`}>{meta.label}</span>
                      {!item.read && <span className="chip chip-amber">নতুন</span>}
                      <span className="small muted">{bnDate(item.at)}</span>
                    </span>
                    <span style={{ display: "block", fontWeight: item.read ? 600 : 800, marginTop: 4 }}>{item.title}</span>
                    {item.body && <span className="small muted" style={{ display: "block" }}>{item.body}</span>}
                  </span>
                </span>
                {item.link && <Icon name="chev" size={19} />}
              </>
            );
            const style: React.CSSProperties = {
              textAlign: "left", width: "100%", cursor: "pointer",
              opacity: item.read ? 0.72 : 1,
              borderColor: item.read ? undefined : "var(--teal2)",
            };
            return item.link ? (
              <Link key={item.id} href={item.link} className="card spread" style={style}
                onClick={() => void markRead(item)}>{inner}</Link>
            ) : (
              <button key={item.id} className="card spread" style={style}
                onClick={() => void markRead(item)}>{inner}</button>
            );
          })}
        </div>
      )}

      <button className="btn btn-ghost" style={{ width: "100%", marginTop: 14 }} onClick={() => void load()}>
        <Icon name="bolt" size={18} /> রিফ্রেশ করো
      </button>
    </div>
  );
}
