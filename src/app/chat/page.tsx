"use client";
/**
 * পলি সাথী চ্যাট — Messenger-like, MESSAGE-ONLY (no feed / posts, ever).
 * Rooms: bd (সারা বাংলাদেশ), institute:<id|name>, dept:<department>, help,
 * dm:<sorted user ids>. Directory is opt-in only (student_directory view);
 * phone/roll are never selected or shown here.
 */
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { supabaseBrowser } from "@/lib/supabase/client";
import { bnNum, SEMESTERS } from "@/lib/bangla";
import type { ChatMessage } from "@/lib/types";
import { Icon, IconBadge, GRADIENTS } from "@/components/icons";
import { Empty, Loading, OfflineBanner, Sheet, Toggle, toast } from "@/components/ui";
import { INSTITUTES, DEPARTMENTS } from "@/lib/seed-data";

type DirectoryStudent = {
  id: string; display_name: string; institute_name: string;
  department: string; semester: number;
};
type Room = { key: string; title: string; sub: string; icon: string; grad: number; dmOtherId?: string };

/* seed-data shape is owned by a parallel agent — normalise defensively. */
function seedNames(list: unknown, fields: string[]): string[] {
  if (!Array.isArray(list)) return [];
  const out: string[] = [];
  for (const item of list) {
    if (typeof item === "string") { if (item) out.push(item); continue; }
    if (item && typeof item === "object") {
      const rec = item as Record<string, unknown>;
      for (const f of fields) {
        if (typeof rec[f] === "string" && rec[f]) { out.push(rec[f] as string); break; }
      }
    }
  }
  return [...new Set(out)];
}
const INSTITUTE_NAMES = seedNames(INSTITUTES, ["name_bn", "name", "institute_name", "name_en"]);
const DEPARTMENT_NAMES = seedNames(DEPARTMENTS, ["name_bn", "name", "label", "department"]);

const dmRoomKey = (a: string, b: string) => `dm:${[a, b].sort().join(":")}`;

function avatarGrad(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return GRADIENTS[h % GRADIENTS.length];
}
function Avatar({ name, seed, size = 46 }: { name: string; seed: string; size?: number }) {
  return (
    <span aria-hidden="true" style={{
      width: size, height: size, borderRadius: "50%", flex: "none", color: "#fff",
      background: avatarGrad(seed), display: "flex", alignItems: "center", justifyContent: "center",
      fontWeight: 800, fontSize: size * 0.42, boxShadow: "0 6px 14px rgba(0,0,0,.18)",
    }}>{(name || "?").trim().charAt(0) || "?"}</span>
  );
}
function msgTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const day = new Date(d); day.setHours(0, 0, 0, 0);
  const diff = Math.round((today.getTime() - day.getTime()) / 86400000);
  const t = `${bnNum(d.getHours())}:${bnNum(String(d.getMinutes()).padStart(2, "0"))}`;
  if (diff === 0) return t;
  if (diff === 1) return `গতকাল ${t}`;
  return `${bnNum(d.getDate())}/${bnNum(d.getMonth() + 1)} ${t}`;
}

const REPORT_REASONS = ["অশালীন ভাষা / গালাগালি", "হয়রানি বা হুমকি", "স্প্যাম / বিজ্ঞাপন", "ভুয়া তথ্য", "অন্যান্য"];

function ChatInner() {
  const { configured, loading, userId, profile, refreshProfile } = useAuth();
  const params = useSearchParams();
  const [room, setRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [msgLoading, setMsgLoading] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [realtimeOk, setRealtimeOk] = useState(false);
  const [directory, setDirectory] = useState<DirectoryStudent[]>([]);
  const [dirLoading, setDirLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [fInstitute, setFInstitute] = useState("");
  const [fDept, setFDept] = useState("");
  const [fSemester, setFSemester] = useState("");
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const [menuMsg, setMenuMsg] = useState<ChatMessage | null>(null);
  const [reportMsg, setReportMsg] = useState<ChatMessage | null>(null);
  const [tab, setTab] = useState<"rooms" | "directory">("rooms");
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const openedFromQuery = useRef(false);

  const myRooms: Room[] = useMemo(() => {
    const rooms: Room[] = [
      { key: "bd", title: "সারা বাংলাদেশ", sub: "সব পলিটেকনিকের ছাত্ররা একসাথে", icon: "globe", grad: 0 },
    ];
    if (profile?.institute_name) {
      rooms.push({
        key: `institute:${profile.institute_id ?? profile.institute_name}`,
        title: "নিজের ইনস্টিটিউট", sub: profile.institute_name, icon: "building", grad: 2,
      });
    }
    if (profile?.department) {
      rooms.push({
        key: `dept:${profile.department}`,
        title: "নিজের ডিপার্টমেন্ট", sub: profile.department, icon: "users", grad: 4,
      });
    }
    rooms.push({ key: "help", title: "সাহায্য / প্রশ্ন", sub: "ফর্ম ফিলাপ, ফি, রেজাল্ট — প্রশ্ন করো", icon: "spark", grad: 1 });
    return rooms;
  }, [profile]);

  const loadBlocked = useCallback(async () => {
    const sb = supabaseBrowser();
    if (!sb || !userId) return;
    const { data } = await sb.from("chat_blocks").select("blocked_id").eq("blocker_id", userId);
    setBlockedIds(((data ?? []) as { blocked_id: string }[]).map((r) => r.blocked_id));
  }, [userId]);

  const loadDirectory = useCallback(async () => {
    const sb = supabaseBrowser();
    if (!sb) { setDirectory([]); return; }
    setDirLoading(true);
    // Opt-in view only; phone/roll are not in this view and never requested.
    const { data, error } = await sb
      .from("student_directory")
      .select("id, display_name, institute_name, department, semester")
      .order("display_name")
      .limit(300);
    setDirLoading(false);
    if (error) { setDirectory([]); return; }
    setDirectory(((data ?? []) as DirectoryStudent[]).filter((s) => s.id !== userId));
  }, [userId]);

  const loadMessages = useCallback(async (roomKey: string) => {
    const sb = supabaseBrowser();
    if (!sb) return;
    const { data, error } = await sb
      .from("chat_messages")
      .select("id, room_key, sender_id, sender_name, sender_institute, sender_semester, body, created_at")
      .eq("room_key", roomKey)
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) { toast("মেসেজ লোড করা যায়নি — আবার চেষ্টা করো"); return; }
    setMessages(((data ?? []) as ChatMessage[]).slice().reverse());
  }, []);

  useEffect(() => { void loadBlocked(); }, [loadBlocked]);
  useEffect(() => { if (tab === "directory") void loadDirectory(); }, [tab, loadDirectory]);

  /* ?room= deep link (e.g. from an institute detail page). */
  useEffect(() => {
    if (openedFromQuery.current || loading) return;
    const q = params.get("room");
    if (!q) return;
    openedFromQuery.current = true;
    const known = myRooms.find((r) => r.key === q);
    if (known) { setRoom(known); return; }
    if (q.startsWith("institute:")) {
      const name = params.get("title") || q.slice("institute:".length);
      setRoom({ key: q, title: name, sub: "ইনস্টিটিউটের ছাত্রদের রুম", icon: "building", grad: 2 });
    } else if (q.startsWith("dept:")) {
      setRoom({ key: q, title: q.slice(5), sub: "ডিপার্টমেন্ট রুম", icon: "users", grad: 4 });
    } else if (q.startsWith("dm:") && userId) {
      const other = q.slice(3).split(":").find((id) => id && id !== userId);
      if (other) setRoom({ key: q, title: params.get("title") || "ছাত্র", sub: "ব্যক্তিগত মেসেজ", icon: "user", grad: 5, dmOtherId: other });
    } else if (q === "bd" || q === "help") {
      setRoom(myRooms.find((r) => r.key === q) ?? null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, loading, userId]);

  /* Room messages + realtime (polling fallback when realtime is unavailable). */
  useEffect(() => {
    if (!room) return;
    const sb = supabaseBrowser();
    setMessages([]);
    if (!sb) return;
    setMsgLoading(true);
    void loadMessages(room.key).finally(() => setMsgLoading(false));
    try { localStorage.setItem("ps-chat-last-read", new Date().toISOString()); } catch { /* ignore */ }

    // No server-side filter: room_key contains ':' (dm:/institute:) which
    // realtime filters handle poorly; RLS still applies, we filter client-side.
    const channel = sb
      .channel(`chat-${room.key}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, (payload) => {
        const m = payload.new as ChatMessage;
        if (m.room_key !== room.key) return;
        setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
      })
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "chat_messages" }, (payload) => {
        const old = payload.old as Partial<ChatMessage>;
        if (old.id) setMessages((prev) => prev.filter((x) => x.id !== old.id));
      })
      .subscribe((status) => setRealtimeOk(status === "SUBSCRIBED"));

    const poll = window.setInterval(() => { void loadMessages(room.key); }, 12000);
    return () => { window.clearInterval(poll); void sb.removeChannel(channel); setRealtimeOk(false); };
  }, [room, loadMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, room]);

  const visibleMessages = useMemo(
    () => messages.filter((m) => m.sender_id === userId || !blockedIds.includes(m.sender_id)),
    [messages, blockedIds, userId],
  );

  async function toggleDirectory(on: boolean) {
    const sb = supabaseBrowser();
    if (!sb || !userId || !profile) { toast("লগইন করে প্রোফাইল সেট করলেই তালিকায় আসা যাবে"); return; }
    const { error } = await sb.from("profiles").update({ show_in_directory: on }).eq("id", userId);
    if (error) { toast("সেভ করা যায়নি — আবার চেষ্টা করো"); return; }
    await refreshProfile();
    toast(on ? "তুমি এখন ছাত্র তালিকায় দেখা যাবে" : "তুমি ছাত্র তালিকা থেকে লুকানো হলে");
  }

  async function send() {
    const body = draft.trim();
    const sb = supabaseBrowser();
    if (!body || !room || sending) return;
    if (!sb || !userId || !profile) { toast("মেসেজ পাঠাতে লগইন ও প্রোফাইল লাগবে"); return; }
    if (body.length > 2000) { toast("মেসেজ অনেক বড় — ছোট করে লেখো"); return; }
    setSending(true);
    try {
      // Blocked DM: reject before insert (DB policy is the backstop).
      if (room.dmOtherId) {
        if (blockedIds.includes(room.dmOtherId)) {
          toast("তুমি এই ছাত্রকে ব্লক করেছ — আগে আনব্লক করো"); return;
        }
        const { data: reverse } = await sb.from("chat_blocks")
          .select("blocker_id").eq("blocker_id", room.dmOtherId).eq("blocked_id", userId).maybeSingle();
        if (reverse) { toast("এই ছাত্রকে মেসেজ পাঠানো যাচ্ছে না"); return; }
      }
      const { data, error } = await sb.from("chat_messages").insert({
        room_key: room.key, sender_id: userId, sender_name: profile.display_name,
        sender_institute: profile.institute_name, sender_semester: profile.semester, body,
      }).select("id, room_key, sender_id, sender_name, sender_institute, sender_semester, body, created_at").single();
      if (error) {
        toast(/block|policy|row-level/i.test(error.message)
          ? "এই মেসেজ পাঠানো যাচ্ছে না (ব্লক/নিয়ম)"
          : "মেসেজ পাঠানো যায়নি — আবার চেষ্টা করো");
        return;
      }
      setDraft("");
      const m = data as ChatMessage;
      setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
    } finally { setSending(false); }
  }

  async function deleteOwn(m: ChatMessage) {
    const sb = supabaseBrowser();
    if (!sb) return;
    const { error } = await sb.from("chat_messages").delete().eq("id", m.id).eq("sender_id", userId ?? "");
    if (error) { toast("মুছতে পারলাম না"); return; }
    setMessages((prev) => prev.filter((x) => x.id !== m.id));
    setMenuMsg(null);
    toast("মেসেজ মুছে ফেলা হয়েছে");
  }

  async function blockUser(otherId: string, name: string) {
    const sb = supabaseBrowser();
    if (!sb || !userId) return;
    const { error } = await sb.from("chat_blocks")
      .upsert({ blocker_id: userId, blocked_id: otherId }, { onConflict: "blocker_id,blocked_id" });
    if (error) { toast("ব্লক করা যায়নি"); return; }
    setBlockedIds((prev) => [...new Set([...prev, otherId])]);
    setMenuMsg(null);
    toast(`${name}-কে ব্লক করা হয়েছে — তার মেসেজ আর দেখবে না`);
    if (room?.dmOtherId === otherId) setRoom(null);
  }

  async function unblockUser(otherId: string) {
    const sb = supabaseBrowser();
    if (!sb || !userId) return;
    const { error } = await sb.from("chat_blocks").delete()
      .eq("blocker_id", userId).eq("blocked_id", otherId);
    if (error) { toast("আনব্লক করা যায়নি"); return; }
    setBlockedIds((prev) => prev.filter((id) => id !== otherId));
    toast("আনব্লক করা হয়েছে");
  }

  async function reportMessage(reason: string) {
    const sb = supabaseBrowser();
    if (!sb || !userId || !reportMsg) return;
    const { error } = await sb.from("chat_reports")
      .insert({ message_id: reportMsg.id, reporter_id: userId, reason });
    setReportMsg(null); setMenuMsg(null);
    toast(error ? "রিপোর্ট পাঠানো যায়নি" : "রিপোর্ট পাঠানো হয়েছে — ধন্যবাদ, আমরা দেখব");
  }

  const filteredDirectory = useMemo(() => directory.filter((s) => {
    if (fInstitute && s.institute_name !== fInstitute) return false;
    if (fDept && s.department !== fDept) return false;
    if (fSemester && String(s.semester) !== fSemester) return false;
    if (search && !`${s.display_name} ${s.institute_name} ${s.department}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [directory, search, fInstitute, fDept, fSemester]);

  const instituteOptions = useMemo(
    () => [...new Set([...INSTITUTE_NAMES, ...directory.map((s) => s.institute_name)])].filter(Boolean).sort(),
    [directory],
  );
  const deptOptions = useMemo(
    () => [...new Set([...DEPARTMENT_NAMES, ...directory.map((s) => s.department)])].filter(Boolean).sort(),
    [directory],
  );

  /* ---------- gates ---------- */
  if (loading) return <Loading text="চ্যাট লোড হচ্ছে…" />;

  if (!configured) {
    return (
      <div className="fadein">
        <h1 className="h-title" style={{ marginBottom: 12 }}>ছাত্রদের চ্যাট</h1>
        <OfflineBanner />
        <Empty icon="chat" title="চ্যাট এখনো চালু হয়নি"
          sub="চ্যাটের জন্য লগইন ও সার্ভার সংযোগ লাগবে। সংযোগ চালু হলেই সারা বাংলাদেশ, নিজের ইনস্টিটিউট ও ডিপার্টমেন্টের রুমে মেসেজ করা যাবে। এখানে কোনো ভুয়া ছাত্র বা মেসেজ দেখানো হয় না।" />
        <RulesCard />
      </div>
    );
  }

  if (!userId || !profile) {
    return (
      <div className="fadein">
        <h1 className="h-title" style={{ marginBottom: 12 }}>ছাত্রদের চ্যাট</h1>
        <div className="card" style={{ textAlign: "center", padding: 26 }}>
          <IconBadge name="chat" i={0} size={62} />
          <div style={{ fontWeight: 800, fontSize: 18, marginTop: 6 }}>
            {userId ? "আগে তোমার প্রোফাইল সেট করো" : "চ্যাট করতে লগইন করো"}
          </div>
          <p className="muted small" style={{ margin: "8px 0 16px" }}>
            নাম, ইনস্টিটিউট, ডিপার্টমেন্ট আর সেমিস্টার দিলেই রুমে ঢুকতে পারবে।
            ফোন নম্বর বা রোল চ্যাটে কখনোই দেখানো হয় না।
          </p>
          <Link href="/profile" className="btn" style={{ width: "100%" }}>
            <Icon name="user" size={19} /> {userId ? "প্রোফাইল সেট করো" : "লগইন / প্রোফাইল"}
          </Link>
        </div>
        <RulesCard />
      </div>
    );
  }

  /* ---------- room view ---------- */
  if (room) {
    const iBlockedThem = room.dmOtherId ? blockedIds.includes(room.dmOtherId) : false;
    return (
      <div className="fadein">
        <div className="spread" style={{ marginBottom: 12 }}>
          <div className="row" style={{ minWidth: 0 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => setRoom(null)} aria-label="রুমের তালিকায় ফিরো">
              <Icon name="back" size={18} />
            </button>
            {room.dmOtherId
              ? <Avatar name={room.title} seed={room.dmOtherId} size={42} />
              : <IconBadge name={room.icon} i={room.grad} size={42} />}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 800, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{room.title}</div>
              <div className="small muted" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {room.sub} · {realtimeOk ? "লাইভ" : "অটো-রিফ্রেশ"}
              </div>
            </div>
          </div>
          <div className="row" style={{ gap: 6 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => void loadMessages(room.key)} aria-label="রিফ্রেশ">
              <Icon name="bolt" size={17} />
            </button>
            {room.dmOtherId && !iBlockedThem && (
              <button className="btn btn-ghost btn-sm" onClick={() => void blockUser(room.dmOtherId!, room.title)}>
                <Icon name="shield" size={17} /> ব্লক
              </button>
            )}
            {room.dmOtherId && iBlockedThem && (
              <button className="btn btn-ghost btn-sm" onClick={() => void unblockUser(room.dmOtherId!)}>আনব্লক</button>
            )}
          </div>
        </div>

        {msgLoading ? <Loading text="মেসেজ লোড হচ্ছে…" /> : visibleMessages.length === 0 ? (
          <Empty icon="chat" title="এখনো কোনো মেসেজ নেই"
            sub={room.dmOtherId ? "প্রথম মেসেজটা তুমিই পাঠাও — ভদ্রভাবে পরিচয় দিয়ে শুরু করো।" : "প্রথম মেসেজটা তুমিই পাঠাও।"} />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingBottom: 8 }}>
            {visibleMessages.map((m) => {
              const mine = m.sender_id === userId;
              return (
                <div key={m.id} style={{ display: "flex", gap: 8, flexDirection: mine ? "row-reverse" : "row", alignItems: "flex-end" }}>
                  {!mine && <Avatar name={m.sender_name} seed={m.sender_id} size={34} />}
                  <div style={{ maxWidth: "78%", minWidth: 0 }}>
                    {!mine && (
                      <div className="small" style={{ margin: "0 4px 3px", color: "var(--muted)", fontWeight: 600 }}>
                        {m.sender_name}
                        {m.sender_institute ? ` · ${m.sender_institute}` : ""}
                        {m.sender_semester ? ` · ${SEMESTERS[m.sender_semester - 1] ?? bnNum(m.sender_semester)} সেমিস্টার` : ""}
                      </div>
                    )}
                    <button
                      onClick={() => setMenuMsg(m)}
                      aria-label="মেসেজের অপশন"
                      style={{
                        display: "block", width: "100%", textAlign: "left", border: "none", cursor: "pointer",
                        padding: "10px 14px", fontSize: 15.5, lineHeight: 1.5, wordBreak: "break-word",
                        borderRadius: mine ? "20px 20px 6px 20px" : "20px 20px 20px 6px",
                        color: mine ? "#fff" : "var(--text)",
                        background: mine ? "linear-gradient(135deg,var(--teal2),var(--indigo))" : "var(--surface)",
                        boxShadow: "0 3px 10px rgba(11,60,50,.08)",
                      }}>
                      {m.body}
                      <span style={{ display: "block", fontSize: 11.5, opacity: 0.75, marginTop: 3, textAlign: "right" }}>
                        {msgTime(m.created_at)}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
        )}

        <div className="card" style={{
          position: "sticky", bottom: "calc(var(--nav-h) + 20px)", padding: 10, marginTop: 12,
          display: "flex", gap: 8, alignItems: "flex-end", zIndex: 5,
        }}>
          <textarea
            value={draft} onChange={(e) => setDraft(e.target.value)} rows={1}
            placeholder={iBlockedThem ? "ব্লক করা আছে — মেসেজ পাঠানো যাবে না" : "মেসেজ লেখো…"}
            disabled={iBlockedThem} maxLength={2000}
            style={{ resize: "none", border: "none", background: "var(--surface2)", maxHeight: 110 }}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }}
          />
          <button className="btn" onClick={() => void send()} disabled={sending || !draft.trim() || iBlockedThem}
            aria-label="পাঠাও" style={{ padding: "13px 16px", flex: "none" }}>
            <Icon name="send" size={19} />
          </button>
        </div>
        <p className="small muted" style={{ textAlign: "center", marginTop: 8 }}>
          মেসেজে ট্যাপ করলে অপশন আসবে (মুছা / রিপোর্ট / ব্লক)। ফোন নম্বর বা রোল কাউকে দিও না।
        </p>

        {menuMsg && (
          <Sheet title="মেসেজের অপশন" onClose={() => setMenuMsg(null)}>
            <div className="card" style={{ marginBottom: 14, background: "var(--surface2)" }}>
              <div style={{ fontWeight: 700 }}>{menuMsg.sender_name}</div>
              <div className="small muted">{menuMsg.sender_institute}
                {menuMsg.sender_semester ? ` · ${SEMESTERS[menuMsg.sender_semester - 1] ?? bnNum(menuMsg.sender_semester)} সেমিস্টার` : ""}</div>
              <p style={{ margin: "8px 0 0", wordBreak: "break-word" }}>{menuMsg.body}</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {menuMsg.sender_id === userId ? (
                <button className="btn btn-danger" onClick={() => void deleteOwn(menuMsg)}>
                  <Icon name="trash" size={18} /> আমার মেসেজ মুছে ফেলো
                </button>
              ) : (
                <>
                  {!room.dmOtherId && (
                    <button className="btn" onClick={() => {
                      const other = menuMsg.sender_id;
                      setMenuMsg(null);
                      setRoom({ key: dmRoomKey(userId, other), title: menuMsg.sender_name, sub: menuMsg.sender_institute || "ব্যক্তিগত মেসেজ", icon: "user", grad: 5, dmOtherId: other });
                    }}>
                      <Icon name="chat" size={18} /> ব্যক্তিগত মেসেজ পাঠাও
                    </button>
                  )}
                  <button className="btn btn-ghost" onClick={() => setReportMsg(menuMsg)}>
                    <Icon name="flag" size={18} /> এই মেসেজ রিপোর্ট করো
                  </button>
                  {blockedIds.includes(menuMsg.sender_id) ? (
                    <button className="btn btn-ghost" onClick={() => { void unblockUser(menuMsg.sender_id); setMenuMsg(null); }}>
                      <Icon name="shield" size={18} /> আনব্লক করো
                    </button>
                  ) : (
                    <button className="btn btn-ghost" onClick={() => void blockUser(menuMsg.sender_id, menuMsg.sender_name)}>
                      <Icon name="shield" size={18} /> {menuMsg.sender_name}-কে ব্লক করো
                    </button>
                  )}
                </>
              )}
            </div>
          </Sheet>
        )}

        {reportMsg && (
          <Sheet title="রিপোর্টের কারণ" onClose={() => setReportMsg(null)}>
            <p className="small muted" style={{ marginTop: 0 }}>
              রিপোর্ট গোপন থাকে — যাকে রিপোর্ট করছ সে জানতে পারবে না।
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {REPORT_REASONS.map((r) => (
                <button key={r} className="btn btn-ghost" style={{ justifyContent: "flex-start" }}
                  onClick={() => void reportMessage(r)}>
                  <Icon name="flag" size={17} /> {r}
                </button>
              ))}
            </div>
          </Sheet>
        )}
      </div>
    );
  }

  /* ---------- rooms + directory ---------- */
  return (
    <div className="fadein">
      <div className="hero" style={{ padding: "20px 18px" }}>
        <div className="row">
          <IconBadge name="chat" i={0} size={52} />
          <div>
            <h1 style={{ margin: 0, fontSize: 22 }}>ছাত্রদের চ্যাট</h1>
            <div className="small" style={{ opacity: 0.9 }}>শুধু মেসেজ — কোনো ফিড বা পোস্ট নেই</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="spread">
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800 }}>ছাত্র তালিকায় আমাকে দেখাও</div>
            <div className="small muted">
              চালু করলে অন্য ছাত্ররা তালিকায় তোমার নাম, ইনস্টিটিউট, ডিপার্টমেন্ট ও সেমিস্টার
              দেখে মেসেজ করতে পারবে। ফোন নম্বর ও রোল কখনোই দেখানো হয় না। যেকোনো সময় বন্ধ করা যায়।
            </div>
          </div>
          <Toggle on={Boolean(profile.show_in_directory)} label="ছাত্র তালিকায় আমাকে দেখাও"
            onChange={(v) => void toggleDirectory(v)} />
        </div>
      </div>

      <div className="scroll-x" style={{ marginTop: 16 }}>
        <button className={`chip ${tab === "rooms" ? "chip-on" : ""}`} style={{ padding: "9px 16px", fontSize: 14.5 }}
          onClick={() => setTab("rooms")}><Icon name="users" size={16} /> রুমসমূহ</button>
        <button className={`chip ${tab === "directory" ? "chip-on" : ""}`} style={{ padding: "9px 16px", fontSize: 14.5 }}
          onClick={() => setTab("directory")}><Icon name="search" size={16} /> ছাত্র খুঁজো</button>
      </div>

      {tab === "rooms" ? (
        <>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 6 }}>
            {myRooms.map((r) => (
              <button key={r.key} className="card spread" onClick={() => setRoom(r)}
                style={{ textAlign: "left", cursor: "pointer", width: "100%" }}>
                <span className="row" style={{ minWidth: 0 }}>
                  <IconBadge name={r.icon} i={r.grad} size={50} />
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: "block", fontWeight: 800 }}>{r.title}</span>
                    <span className="small muted" style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.sub}</span>
                  </span>
                </span>
                <Icon name="chev" size={20} />
              </button>
            ))}
          </div>
          {(!profile.institute_name || !profile.department) && (
            <p className="small muted" style={{ marginTop: 10 }}>
              প্রোফাইলে ইনস্টিটিউট ও ডিপার্টমেন্ট দিলে নিজের রুম দুটোও এখানে আসবে।{" "}
              <Link href="/profile" style={{ color: "var(--teal2)", fontWeight: 700 }}>প্রোফাইল ঠিক করো</Link>
            </p>
          )}
          {blockedIds.length > 0 && (
            <>
              <h2 className="section-title">ব্লক করা ছাত্র ({bnNum(blockedIds.length)})</h2>
              <div className="card">
                {blockedIds.map((id) => (
                  <div key={id} className="spread" style={{ padding: "6px 0" }}>
                    <span className="row"><Avatar name="?" seed={id} size={36} />
                      <span className="small muted">ব্লক করা ছাত্র</span></span>
                    <button className="btn btn-ghost btn-sm" onClick={() => void unblockUser(id)}>আনব্লক</button>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      ) : (
        <>
          <div className="card" style={{ marginTop: 6 }}>
            <div className="row" style={{ marginBottom: 10 }}>
              <span style={{ color: "var(--teal2)" }}><Icon name="search" size={20} /></span>
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="নাম, ইনস্টিটিউট বা ডিপার্টমেন্ট দিয়ে খুঁজো…" />
            </div>
            <div className="grid3">
              <select value={fInstitute} onChange={(e) => setFInstitute(e.target.value)} aria-label="ইনস্টিটিউট">
                <option value="">সব ইনস্টিটিউট</option>
                {instituteOptions.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
              <select value={fDept} onChange={(e) => setFDept(e.target.value)} aria-label="ডিপার্টমেন্ট">
                <option value="">সব ডিপার্টমেন্ট</option>
                {deptOptions.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
              <select value={fSemester} onChange={(e) => setFSemester(e.target.value)} aria-label="সেমিস্টার">
                <option value="">সব সেমিস্টার</option>
                {SEMESTERS.map((s, i) => <option key={s} value={String(i + 1)}>{s} সেমিস্টার</option>)}
              </select>
            </div>
            <p className="small muted" style={{ margin: "10px 0 0" }}>
              তালিকায় শুধু তারাই আছে যারা নিজে থেকে দেখাতে রাজি হয়েছে। কারো ফোন নম্বর বা রোল এখানে নেই।
            </p>
          </div>

          {dirLoading ? <Loading text="ছাত্র তালিকা লোড হচ্ছে…" /> : filteredDirectory.length === 0 ? (
            <div style={{ marginTop: 12 }}>
              <Empty icon="users" title="কোনো ছাত্র পাওয়া যায়নি"
                sub={directory.length === 0
                  ? "এখনো কেউ তালিকায় আসেনি। তুমি চাইলে উপরের সুইচ চালু করে প্রথম হতে পারো।"
                  : "ফিল্টার বদলে আবার খুঁজে দেখো।"} />
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
              {filteredDirectory.map((s) => (
                <button key={s.id} className="card spread" style={{ textAlign: "left", cursor: "pointer", width: "100%" }}
                  onClick={() => setRoom({
                    key: dmRoomKey(userId, s.id), title: s.display_name,
                    sub: `${s.institute_name} · ${s.department} · ${SEMESTERS[s.semester - 1] ?? bnNum(s.semester)} সেমিস্টার`,
                    icon: "user", grad: 5, dmOtherId: s.id,
                  })}>
                  <span className="row" style={{ minWidth: 0 }}>
                    <Avatar name={s.display_name} seed={s.id} size={48} />
                    <span style={{ minWidth: 0 }}>
                      <span style={{ display: "block", fontWeight: 800 }}>{s.display_name}</span>
                      <span className="small muted" style={{ display: "block" }}>
                        {s.institute_name} · {s.department} · {SEMESTERS[s.semester - 1] ?? bnNum(s.semester)} সেমিস্টার
                      </span>
                    </span>
                  </span>
                  <span className="chip chip-green"><Icon name="chat" size={14} /> মেসেজ</span>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      <RulesCard />
    </div>
  );
}

function RulesCard() {
  return (
    <div className="card" style={{ marginTop: 18 }}>
      <div className="row" style={{ marginBottom: 8 }}>
        <span style={{ color: "var(--teal2)" }}><Icon name="shield" size={22} /></span>
        <b>কমিউনিটির নিয়ম</b>
      </div>
      <ul className="small muted" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.9 }}>
        <li>ভদ্র ভাষায় কথা বলো — গালাগালি, হয়রানি বা হুমকি একদম নয়।</li>
        <li>ফোন নম্বর, রোল, রেজিস্ট্রেশন নম্বর বা পাসওয়ার্ড কাউকে দিও না।</li>
        <li>স্প্যাম, বিজ্ঞাপন বা টাকা চাওয়া নিষেধ।</li>
        <li>খারাপ মেসেজ দেখলে রিপোর্ট করো, দরকার হলে ব্লক করো।</li>
        <li>এখানে শুধু মেসেজ হয় — কোনো ফিড বা পোস্ট নেই।</li>
      </ul>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<Loading text="চ্যাট লোড হচ্ছে…" />}>
      <ChatInner />
    </Suspense>
  );
}
