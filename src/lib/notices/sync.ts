// Server-side official-notice sync for পলি সাথী.
//
// Researched live 2026-12-27:
//  * BTEB  https://bteb.gov.bd/pages/notices  — gov template table:
//    নং | শিরোনাম | ফাইল সমূহ (PDF on Oracle object storage) | ইমেজ |
//    প্রকাশের তারিখ (Bangla digits, DD-MM-YYYY). 10 rows per page.
//  * DTE   https://techedu.gov.bd/pages/notices — same gov template table.
//  * Admission https://btebadmission.gov.bd — JS portal (redirect shell);
//    we parse any notice/circular/PDF anchors present in the served HTML
//    and honestly report 0 when the shell carries none.
//
// Honesty rules: title/date/link come only from the official page.
// important_date is extracted ONLY from a full date written in the title
// itself; when the title has none it stays null (never guessed).
import { createHash } from "crypto";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { OfficialNotice } from "@/lib/types";

export const NOTICE_UA =
  "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36 PoliSathi/1.0";

export type NoticeSource = OfficialNotice["source"];

export type ParsedNotice = {
  title: string;
  url: string;
  pdf_url: string | null;
  published_at: string | null; // ISO date
};

export type NoticeRow = {
  source: NoticeSource;
  institute_id: string | null;
  title: string;
  key_fact: string;
  important_date: string | null;
  category: string;
  audience: string | null;
  published_at: string | null;
  url: string;
  pdf_url: string | null;
  dedupe_key: string;
};

export type SourceSyncResult = {
  source: NoticeSource;
  fetched: number;
  upserted: number;
  error: string | null;
};

// ---------------------------------------------------------------- helpers
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
export const toEnDigits = (s: string) =>
  s.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));

export function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

export function cleanText(html: string): string {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

export function absUrl(href: string, base: string): string | null {
  try {
    const u = new URL(decodeEntities(href.trim()), base);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.toString();
  } catch {
    return null;
  }
}

export async function fetchHtml(
  url: string,
  timeoutMs = 20000,
): Promise<{ html: string; finalUrl: string; status: number }> {
  const res = await fetch(url, {
    headers: {
      "user-agent": NOTICE_UA,
      accept: "text/html,application/xhtml+xml",
      "accept-language": "bn,en;q=0.8",
    },
    redirect: "follow",
    signal: AbortSignal.timeout(timeoutMs),
    cache: "no-store",
  });
  const html = await res.text();
  return { html, finalUrl: res.url || url, status: res.status };
}

const MONTHS: Record<string, number> = {
  জানুয়ারি: 1, জানুয়ারি: 1, ফেব্রুয়ারি: 2, ফেব্রুয়ারি: 2, মার্চ: 3, এপ্রিল: 4,
  মে: 5, জুন: 6, জুলাই: 7, আগস্ট: 8, সেপ্টেম্বর: 9, অক্টোবর: 10,
  নভেম্বর: 11, ডিসেম্বর: 12,
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7,
  august: 8, september: 9, october: 10, november: 11, december: 12,
  jan: 1, feb: 2, mar: 3, apr: 4, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9,
  oct: 10, nov: 11, dec: 12,
};

function isoDate(y: number, m: number, d: number): string | null {
  if (y < 2000 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d)
    return null;
  return dt.toISOString().slice(0, 10);
}

/** All full dates written in a piece of text (Bangla/English digits & months). */
export function extractDates(text: string): string[] {
  const t = toEnDigits(text);
  const out: string[] = [];
  // DD-MM-YYYY / DD/MM/YYYY / DD.MM.YYYY
  for (const m of t.matchAll(/\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})\b/g)) {
    const iso = isoDate(Number(m[3]), Number(m[2]), Number(m[1]));
    if (iso) out.push(iso);
  }
  // YYYY-MM-DD
  for (const m of t.matchAll(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g)) {
    const iso = isoDate(Number(m[1]), Number(m[2]), Number(m[3]));
    if (iso) out.push(iso);
  }
  // ১৫ জানুয়ারি ২০২৭ / 15 January 2027
  const monthAlt = Object.keys(MONTHS).join("|");
  const re1 = new RegExp(`(\\d{1,2})\\s+(${monthAlt})\\.?\\s*,?\\s*(\\d{4})`, "gi");
  for (const m of t.matchAll(re1)) {
    const iso = isoDate(Number(m[3]), MONTHS[m[2].toLowerCase()] ?? 0, Number(m[1]));
    if (iso) out.push(iso);
  }
  // January 15, 2027
  const re2 = new RegExp(`(${monthAlt})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\s*,?\\s*(\\d{4})`, "gi");
  for (const m of t.matchAll(re2)) {
    const iso = isoDate(Number(m[3]), MONTHS[m[1].toLowerCase()] ?? 0, Number(m[2]));
    if (iso) out.push(iso);
  }
  return [...new Set(out)];
}

/**
 * Important date = a full date written in the title itself. With a range
 * ("২২-১২-২০২৬ হতে ৩১-১২-২০২৬ তারিখের মধ্যে") the last date is the
 * deadline students must act by. No date in title -> null, never guessed.
 */
export function extractImportantDate(title: string): string | null {
  const dates = extractDates(title);
  if (!dates.length) return null;
  return dates[dates.length - 1];
}

export function classifyNotice(title: string): string {
  const t = title.toLowerCase();
  const has = (...words: string[]) => words.some((w) => t.includes(w));
  if (has("ফরম পূরণ", "ফর্ম পূরণ", "ফরম ফিলাপ", "ফর্ম ফিলাপ", "form fill", "form-fill"))
    return "form_fillup";
  if (has("রেজিস্ট্রেশন", "registration")) return "registration";
  if (has("ফলাফল", "রেজাল্ট", "result", "নম্বরপত্র", "ট্রান্সক্রিপ্ট")) return "result";
  if (has("উপবৃত্তি", "বৃত্তি", "scholarship", "stipend")) return "scholarship";
  if (has("ভর্তি", "admission", "মেধা তালিকা", "merit list")) return "admission";
  if (
    has("পরীক্ষা", "exam", "রুটিন", "routine", "কেন্দ্র তালিকা", "অ্যাডমিট", "admit",
      "প্রবেশপত্র", "ব্যবহারিক")
  )
    return "exam";
  return "other";
}

export function noticeAudience(title: string): string | null {
  const t = title.toLowerCase();
  const parts: string[] = [];
  if (/শিক্ষার্থী|ছাত্র|student/.test(t)) parts.push("শিক্ষার্থী");
  if (/প্রতিষ্ঠান প্রধান|অধ্যক্ষ|principal|head of/.test(t)) parts.push("প্রতিষ্ঠান প্রধান");
  if (/শিক্ষক|teacher/.test(t)) parts.push("শিক্ষক");
  if (/ডিপ্লোমা|diploma/.test(t)) parts.push("ডিপ্লোমা শিক্ষার্থী");
  if (/এইচএসসি|hsc/.test(t)) parts.push("এইচএসসি (ভোকেশনাল/বিএমটি)");
  if (/এসএসসি|ssc/.test(t)) parts.push("এসএসসি (ভোকেশনাল)");
  return parts.length ? [...new Set(parts)].join(" · ") : null;
}

export function dedupeKey(source: string, url: string): string {
  return createHash("sha256").update(`${source}|${url}`).digest("hex");
}

export function toNoticeRow(
  source: NoticeSource,
  instituteId: string | null,
  p: ParsedNotice,
): NoticeRow {
  const title = p.title.replace(/\s+/g, " ").trim().slice(0, 500);
  return {
    source,
    institute_id: instituteId,
    title,
    // The official title itself is the key fact shown in-app (owner order:
    // key fact + date visible, small source line underneath).
    key_fact: title.slice(0, 300),
    important_date: extractImportantDate(title),
    category: classifyNotice(title),
    audience: noticeAudience(title),
    published_at: p.published_at,
    url: p.url,
    pdf_url: p.pdf_url,
    dedupe_key: dedupeKey(source, p.pdf_url ?? p.url),
  };
}

// ---------------------------------------------------------------- parsers
const JUNK_TITLES =
  /^(হোম|home|যোগাযোগ|contact|আমাদের সম্পর্কে|about|লগইন|login|নোটিশ|notice|notice board|নোটিশ বোর্ড|সকল নোটিশ|all notices|আরও|more|download|ডাউনলোড|view|দেখুন|click here|এখানে ক্লিক করুন)$/i;

/**
 * Generic notice-list parser that covers both shapes seen live:
 *  1. Gov template table rows (BTEB/DTE): title cell + PDF link cell +
 *     Bangla-digit date cell.
 *  2. Anchor lists (institute sites / admission portal): meaningful anchor
 *     text pointing at a PDF or a notice detail page, date nearby in the
 *     same list item / row.
 */
export function extractNoticeItems(html: string, baseUrl: string): ParsedNotice[] {
  const items: ParsedNotice[] = [];
  const seen = new Set<string>();

  const push = (title: string, href: string | null, dateText: string) => {
    const cleanTitle = title.replace(/\s+/g, " ").trim();
    if (!href || cleanTitle.length < 12 || JUNK_TITLES.test(cleanTitle)) return;
    const url = absUrl(href, baseUrl);
    if (!url || seen.has(url)) return;
    seen.add(url);
    const isPdf = /\.pdf(\?|#|$)/i.test(url);
    const dates = extractDates(dateText);
    items.push({
      title: cleanTitle,
      url,
      pdf_url: isPdf ? url : null,
      published_at: dates.length ? dates[0] : null,
    });
  };

  // 1) Table rows
  for (const rowMatch of html.matchAll(/<tr[\s\S]*?<\/tr>/gi)) {
    const row = rowMatch[0];
    const cells = [...row.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => c[1]);
    if (cells.length < 2) continue;
    const links = [...row.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)];
    const pdfLink = links.find((l) => /\.pdf(\?|#|$)/i.test(l[1]));
    const titleCell = cells
      .map((c) => cleanText(c))
      // Longest meaningful cell; a bare date cell is short, but a real
      // title may itself contain the deadline date — keep those.
      .filter((t) => t.length >= 12 && !(extractDates(t).length && t.length < 25))
      .sort((a, b) => b.length - a.length)[0];
    // Published-date cell is a bare date; the title cell may also contain
    // deadline dates, so prefer the shortest date-bearing cell.
    const dateCell = cells
      .map((c) => cleanText(c))
      .filter((t) => extractDates(t).length)
      .sort((a, b) => a.length - b.length)[0];
    const link = pdfLink ?? links[0];
    if (titleCell && link) push(titleCell, link[1], dateCell ?? "");
  }
  if (items.length) return items;

  // 2) List items / anchors
  for (const li of html.matchAll(/<li[\s\S]*?<\/li>/gi)) {
    const chunk = li[0];
    const a = chunk.match(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i);
    if (!a) continue;
    const href = a[1];
    if (!/\.pdf(\?|#|$)/i.test(href) && !/notice|নোটিশ|circular|বিজ্ঞপ্তি/i.test(href)) continue;
    push(cleanText(a[2]), href, cleanText(chunk));
  }
  if (items.length) return items;

  for (const a of html.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = a[1];
    const text = cleanText(a[2]);
    if (/\.pdf(\?|#|$)/i.test(href) || /notice|নোটিশ|circular|বিজ্ঞপ্তি/i.test(text)) {
      push(text, href, text);
    }
  }
  return items;
}

// ---------------------------------------------------------------- upsert
export async function upsertNotices(rows: NoticeRow[]): Promise<number> {
  const admin = supabaseAdmin();
  if (!admin || !rows.length) return 0;
  // De-dupe within the batch (same PDF listed twice on one page).
  const unique = [...new Map(rows.map((r) => [r.dedupe_key, r])).values()];

  // Which are genuinely new? (for follower notifications)
  const { data: existing } = await admin
    .from("official_notices")
    .select("dedupe_key")
    .in("dedupe_key", unique.map((r) => r.dedupe_key));
  const existingKeys = new Set((existing ?? []).map((r) => r.dedupe_key as string));
  const fresh = unique.filter((r) => !existingKeys.has(r.dedupe_key));

  const { error } = await admin
    .from("official_notices")
    .upsert(unique, { onConflict: "dedupe_key" });
  if (error) throw new Error(error.message);

  if (fresh.length) await notifyFollowers(fresh).catch(() => undefined);
  return unique.length;
}

/** Best-effort: in-app notification for students following the source/institute. */
async function notifyFollowers(fresh: NoticeRow[]) {
  const admin = supabaseAdmin();
  if (!admin) return;
  const keys = new Set<string>();
  for (const n of fresh) {
    keys.add(n.source);
    if (n.institute_id) keys.add(`institute:${n.institute_id}`);
  }
  const { data: follows } = await admin
    .from("notice_follows")
    .select("user_id, follow_key")
    .in("follow_key", [...keys]);
  if (!follows?.length) return;
  const notes: Record<string, unknown>[] = [];
  for (const n of fresh) {
    const wanted = new Set([n.source, ...(n.institute_id ? [`institute:${n.institute_id}`] : [])]);
    for (const f of follows) {
      if (!wanted.has(f.follow_key as string)) continue;
      notes.push({
        user_id: f.user_id,
        kind: "notice",
        title: "নতুন অফিসিয়াল নোটিশ",
        body: n.key_fact.slice(0, 200),
        link: "/notices",
      });
    }
  }
  if (notes.length) await admin.from("notifications").insert(notes.slice(0, 500));
}

// ---------------------------------------------------------------- sources
const SOURCES: { source: NoticeSource; url: string }[] = [
  { source: "bteb", url: "https://bteb.gov.bd/pages/notices" },
  { source: "dte", url: "https://techedu.gov.bd/pages/notices" },
  { source: "admission", url: "https://btebadmission.gov.bd/" },
];

export async function syncOfficialNotices(): Promise<{
  configured: boolean;
  results: SourceSyncResult[];
  totalUpserted: number;
}> {
  const admin = supabaseAdmin();
  const results: SourceSyncResult[] = [];
  // One fetch per source per run (respectful rate), sequential.
  for (const { source, url } of SOURCES) {
    try {
      const { html, finalUrl, status } = await fetchHtml(url);
      if (status >= 400) throw new Error(`HTTP ${status}`);
      const parsed = extractNoticeItems(html, finalUrl).slice(0, 30);
      const rows = parsed.map((p) => toNoticeRow(source, null, p));
      const upserted = admin ? await upsertNotices(rows) : 0;
      results.push({ source, fetched: parsed.length, upserted, error: null });
      if (admin) {
        await admin.from("institute_collection_log").insert({
          institute_id: null,
          source,
          status: "ok",
          notices_found: parsed.length,
          error: null,
        });
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : "unknown error";
      results.push({ source, fetched: 0, upserted: 0, error: message });
      if (admin) {
        await admin
          .from("institute_collection_log")
          .insert({
            institute_id: null,
            source,
            status: "error",
            notices_found: 0,
            error: message.slice(0, 500),
          })
          .then(() => undefined, () => undefined);
      }
    }
  }
  return {
    configured: Boolean(admin),
    results,
    totalUpserted: results.reduce((a, r) => a + r.upserted, 0),
  };
}
