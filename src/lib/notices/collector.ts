// Institute notice collector for পলি সাথী.
//
// Rotating batch over the institutes registry (oldest last_checked_at
// first). For each institute we try, in order:
//   1. its registered notice_url
//   2. a নোটিশ / notice link found on its homepage
//   3. common paths: /notice, /notices, /notice-board
// Notices are parsed with the generic table/list parser from sync.ts.
// Nothing is invented: no reachable page -> collector_status
// 'unreachable'; no website on record -> 'no_website'; a reachable page
// with no parseable notices is 'ok' with 0 found (honest empty).
import { supabaseAdmin } from "@/lib/supabase/server";
import type { Institute } from "@/lib/types";
import {
  absUrl,
  cleanText,
  extractNoticeItems,
  fetchHtml,
  toNoticeRow,
  upsertNotices,
  type ParsedNotice,
} from "./sync";

export type InstituteCollectResult = {
  institute_id: string;
  name_bn: string;
  status: "ok" | "unreachable" | "no_website" | "error";
  notices_found: number;
  notice_url: string | null;
  error: string | null;
};

const COMMON_PATHS = ["/notice", "/notices", "/notice-board"];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function findNoticeLink(html: string, baseUrl: string): string | null {
  for (const a of html.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const text = cleanText(a[2]);
    const href = a[1];
    if (/নোটিশ|বিজ্ঞপ্তি/.test(text) || /\bnotice(s|-board)?\b/i.test(text) ||
        /\/notice/i.test(href)) {
      const url = absUrl(href, baseUrl);
      if (url && !/\.pdf(\?|#|$)/i.test(url)) return url;
    }
  }
  return null;
}

async function collectOne(inst: Institute): Promise<InstituteCollectResult> {
  const base: InstituteCollectResult = {
    institute_id: inst.id,
    name_bn: inst.name_bn,
    status: "error",
    notices_found: 0,
    notice_url: inst.notice_url,
    error: null,
  };
  if (!inst.website && !inst.notice_url) {
    return { ...base, status: "no_website" };
  }

  const candidates: string[] = [];
  if (inst.notice_url) candidates.push(inst.notice_url);

  let homepageHtml: string | null = null;
  let homepageFinal = inst.website ?? "";
  if (inst.website) {
    try {
      const home = await fetchHtml(inst.website, 15000);
      if (home.status < 400) {
        homepageHtml = home.html;
        homepageFinal = home.finalUrl;
        const discovered = findNoticeLink(home.html, home.finalUrl);
        if (discovered && !candidates.includes(discovered)) candidates.push(discovered);
      }
    } catch {
      /* homepage unreachable; still try notice_url / common paths below */
    }
  }
  if (inst.website) {
    for (const path of COMMON_PATHS) {
      const u = absUrl(path, homepageFinal || inst.website);
      if (u && !candidates.includes(u)) candidates.push(u);
    }
  }

  let reachable = homepageHtml !== null;
  let lastError: string | null = null;

  for (const url of candidates.slice(0, 5)) {
    try {
      const { html, finalUrl, status } = await fetchHtml(url, 15000);
      if (status >= 400) {
        lastError = `HTTP ${status} at ${url}`;
        continue;
      }
      reachable = true;
      const parsed: ParsedNotice[] = extractNoticeItems(html, finalUrl).slice(0, 20);
      if (parsed.length) {
        const rows = parsed.map((p) => toNoticeRow("institute", inst.id, p));
        await upsertNotices(rows);
        return {
          ...base,
          status: "ok",
          notices_found: parsed.length,
          notice_url: finalUrl,
        };
      }
      // Page reachable but no notices parsed: remember it as the notice
      // page and keep trying other candidates before giving up.
      if (!base.notice_url) base.notice_url = finalUrl;
    } catch (e) {
      lastError = e instanceof Error ? e.message : "fetch failed";
    }
    await sleep(250); // gentle rate per institute site
  }

  // Homepage itself may carry a notice list.
  if (homepageHtml) {
    const parsed = extractNoticeItems(homepageHtml, homepageFinal).slice(0, 20);
    if (parsed.length) {
      const rows = parsed.map((p) => toNoticeRow("institute", inst.id, p));
      await upsertNotices(rows);
      return { ...base, status: "ok", notices_found: parsed.length, notice_url: homepageFinal };
    }
  }

  if (reachable) return { ...base, status: "ok", notices_found: 0 };
  return { ...base, status: "unreachable", error: lastError };
}

export async function collectInstituteNotices(batchSize = 9): Promise<{
  configured: boolean;
  checked: number;
  totalNotices: number;
  results: InstituteCollectResult[];
  error: string | null;
}> {
  const admin = supabaseAdmin();
  if (!admin) {
    return {
      configured: false,
      checked: 0,
      totalNotices: 0,
      results: [],
      error: "Supabase service role is not configured",
    };
  }
  const { data, error } = await admin
    .from("institutes")
    .select("*")
    .eq("approved", true)
    .order("last_checked_at", { ascending: true, nullsFirst: true })
    .limit(Math.max(1, Math.min(batchSize, 25)));
  if (error) {
    return { configured: true, checked: 0, totalNotices: 0, results: [], error: error.message };
  }
  const institutes = (data ?? []) as Institute[];
  const results: InstituteCollectResult[] = [];

  for (const inst of institutes) {
    let result: InstituteCollectResult;
    try {
      result = await collectOne(inst);
    } catch (e) {
      result = {
        institute_id: inst.id,
        name_bn: inst.name_bn,
        status: "error",
        notices_found: 0,
        notice_url: inst.notice_url,
        error: e instanceof Error ? e.message : "unknown error",
      };
    }
    results.push(result);
    const now = new Date().toISOString();
    await admin
      .from("institutes")
      .update({
        collector_status:
          result.status === "error" ? "unreachable" : result.status,
        last_checked_at: now,
        ...(result.notice_url ? { notice_url: result.notice_url } : {}),
      })
      .eq("id", inst.id)
      .then(() => undefined, () => undefined);
    await admin
      .from("institute_collection_log")
      .insert({
        institute_id: inst.id,
        source: "institute",
        status: result.status,
        notices_found: result.notices_found,
        error: result.error?.slice(0, 500) ?? null,
        checked_at: now,
      })
      .then(() => undefined, () => undefined);
    await sleep(300);
  }

  return {
    configured: true,
    checked: results.length,
    totalNotices: results.reduce((a, r) => a + r.notices_found, 0),
    results,
    error: null,
  };
}

export async function getCollectionStatus(): Promise<{
  configured: boolean;
  total: number;
  ok: number;
  unreachable: number;
  noWebsite: number;
  pending: number;
  instituteNotices: number;
  lastCheckedAt: string | null;
}> {
  const admin = supabaseAdmin();
  const empty = {
    configured: false, total: 0, ok: 0, unreachable: 0, noWebsite: 0,
    pending: 0, instituteNotices: 0, lastCheckedAt: null,
  };
  if (!admin) return empty;
  const { data } = await admin
    .from("institutes")
    .select("collector_status, last_checked_at")
    .eq("approved", true);
  const rows = data ?? [];
  const count = (s: string) => rows.filter((r) => r.collector_status === s).length;
  const lastCheckedAt =
    rows
      .map((r) => r.last_checked_at as string | null)
      .filter(Boolean)
      .sort()
      .pop() ?? null;
  const { count: instituteNotices } = await admin
    .from("official_notices")
    .select("id", { count: "exact", head: true })
    .eq("source", "institute")
    .eq("hidden", false);
  return {
    configured: true,
    total: rows.length,
    ok: count("ok"),
    unreachable: count("unreachable"),
    noWebsite: count("no_website"),
    pending: count("pending"),
    instituteNotices: instituteNotices ?? 0,
    lastCheckedAt,
  };
}
