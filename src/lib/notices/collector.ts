// Institute notice collector for পলি সাথী.
//
// Rotating batch over the institutes registry (oldest last_checked_at
// first), so ANY approved institute (government or private) has its
// notices collected the same way BTEB/DTE notices are. Per institute we
// try, in order, stopping at the first source that yields notices:
//   1. its registered notice_url
//   2. নোটিশ / বিজ্ঞপ্তি / notice links found on its homepage
//   3. RSS/Atom feeds (/feed, /rss.xml, /feed.xml)
//   4. WordPress REST posts search (notice / নোটিশ), where public
//   5. common paths (/notice-board, /notices, /notice, /news, /circular,
//      /announcement, category paths)
//   6. sitemap.xml notice URLs
//   7. a notice list on the homepage itself
// Homepage/notice_url are tried across https/http and www/non-www
// variants. robots.txt is fetched and honoured for our paths; requests
// are single and polite (delay between hits on a host, stop on 429).
// Nothing is invented: no reachable page -> 'unreachable'; no website on
// record -> 'no_website'; a reachable site with no parseable notices is
// 'ok' with 0 found (honest empty).
import { supabaseAdmin } from "@/lib/supabase/server";
import type { Institute } from "@/lib/types";
import {
  absUrl,
  cleanText,
  extractFeedItems,
  extractNoticeItems,
  extractSitemapNoticeUrls,
  extractWpJsonItems,
  fetchHtml,
  parseRobots,
  robotsAllows,
  toNoticeRow,
  upsertNotices,
  urlVariants,
  type ParsedNotice,
  type RobotsRules,
} from "./sync";

export type InstituteCollectResult = {
  institute_id: string;
  name_bn: string;
  status: "ok" | "unreachable" | "no_website" | "error";
  notices_found: number;
  notice_url: string | null;
  /** Which discovery route produced the notices (or last tried). */
  via: string | null;
  /** Working homepage variant, when it differs from the registered one. */
  website: string | null;
  error: string | null;
};

const COMMON_PATHS = [
  "/notice-board",
  "/notices",
  "/notice",
  "/news",
  "/circular",
  "/announcement",
  "/category/notice",
  "/category/notices",
  "/notice_board",
];
const FEED_PATHS = ["/feed", "/rss.xml", "/feed.xml"];
const TIMEOUT_MS = 20000;
const PER_INSTITUTE_BUDGET_MS = 100000;
const CONCURRENCY = 4;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function findNoticeLinks(html: string, baseUrl: string): string[] {
  const out: string[] = [];
  for (const a of html.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const text = cleanText(a[2]);
    const href = a[1];
    if (
      /নোটিশ|বিজ্ঞপ্তি/.test(text) ||
      /\bnotice(s|-board)?\b/i.test(text) ||
      /\/notice/i.test(href) ||
      /circular|announcement/i.test(href)
    ) {
      const url = absUrl(href, baseUrl);
      if (url && !/\.pdf(\?|#|$)/i.test(url) && !out.includes(url)) out.push(url);
      if (out.length >= 3) break;
    }
  }
  return out;
}

type FetchOutcome =
  | { ok: true; html: string; finalUrl: string; status: number }
  | { ok: false; status: number | null; error: string; rateLimited: boolean };

async function tryFetch(
  url: string,
  robots: RobotsRules | null,
  accept?: string,
): Promise<FetchOutcome> {
  if (!robotsAllows(robots, url)) {
    return { ok: false, status: null, error: `robots.txt disallows ${url}`, rateLimited: false };
  }
  try {
    const res = await fetchHtml(url, TIMEOUT_MS, accept);
    if (res.status === 429) {
      return { ok: false, status: 429, error: `HTTP 429 at ${url}`, rateLimited: true };
    }
    if (res.status >= 400) {
      return { ok: false, status: res.status, error: `HTTP ${res.status} at ${url}`, rateLimited: false };
    }
    return { ok: true, ...res };
  } catch (e) {
    return {
      ok: false,
      status: null,
      error: e instanceof Error ? e.message : "fetch failed",
      rateLimited: false,
    };
  }
}

async function collectOne(inst: Institute): Promise<InstituteCollectResult> {
  const started = Date.now();
  const base: InstituteCollectResult = {
    institute_id: inst.id,
    name_bn: inst.name_bn,
    status: "error",
    notices_found: 0,
    notice_url: inst.notice_url,
    via: null,
    website: null,
    error: null,
  };
  if (!inst.website && !inst.notice_url) {
    return { ...base, status: "no_website" };
  }
  const withinBudget = () => Date.now() - started < PER_INSTITUTE_BUDGET_MS;

  let robots: RobotsRules | null = null;
  let robotsTried = false;
  const loadRobots = async (anyUrl: string) => {
    if (robotsTried) return;
    robotsTried = true;
    try {
      const origin = new URL(anyUrl).origin;
      const res = await fetchHtml(`${origin}/robots.txt`, 10000, "text/plain,*/*;q=0.8");
      if (res.status < 400 && res.html.length < 200000) robots = parseRobots(res.html);
    } catch {
      robots = null; // no robots.txt reachable -> no restrictions known
    }
  };

  const save = async (
    parsed: ParsedNotice[],
    noticeUrl: string,
    via: string,
  ): Promise<InstituteCollectResult> => {
    const rows = parsed.slice(0, 20).map((p) => toNoticeRow("institute", inst.id, p));
    await upsertNotices(rows);
    return { ...base, status: "ok", notices_found: rows.length, notice_url: noticeUrl, via };
  };

  let reachable = false;
  let lastError: string | null = null;
  let rateLimited = false;

  // 1) Registered notice_url (with variants).
  if (inst.notice_url) {
    await loadRobots(inst.notice_url);
    for (const variant of urlVariants(inst.notice_url).slice(0, 3)) {
      if (!withinBudget() || rateLimited) break;
      const res = await tryFetch(variant, robots);
      if (!res.ok) {
        lastError = res.error;
        rateLimited = res.rateLimited;
        continue;
      }
      reachable = true;
      const parsed = extractNoticeItems(res.html, res.finalUrl);
      if (parsed.length) return save(parsed, res.finalUrl, "notice_url");
      break; // page reachable but empty; fall through to discovery
    }
  }

  // 2) Homepage across variants.
  let homepageHtml: string | null = null;
  let homepageFinal = inst.website ?? "";
  if (inst.website && !rateLimited) {
    await loadRobots(inst.website);
    for (const variant of urlVariants(inst.website)) {
      if (!withinBudget()) break;
      const res = await tryFetch(variant, robots);
      if (!res.ok) {
        lastError = res.error;
        if (res.rateLimited) {
          rateLimited = true;
          break;
        }
        await sleep(250);
        continue;
      }
      reachable = true;
      homepageHtml = res.html;
      homepageFinal = res.finalUrl;
      if (res.finalUrl !== inst.website) base.website = res.finalUrl;
      break;
    }
  }

  // Host unreachable on every variant: further same-host paths would only
  // burn timeouts. Report honestly.
  if (!reachable) {
    return { ...base, status: "unreachable", error: lastError };
  }
  if (rateLimited) {
    return { ...base, status: "unreachable", error: lastError ?? "HTTP 429" };
  }

  const origin = (() => {
    try {
      return new URL(homepageFinal || inst.website || "").origin;
    } catch {
      return "";
    }
  })();

  // 3) Notice links discovered on the homepage.
  if (homepageHtml) {
    for (const url of findNoticeLinks(homepageHtml, homepageFinal)) {
      if (!withinBudget() || rateLimited) break;
      if (url === inst.notice_url) continue;
      const res = await tryFetch(url, robots);
      if (!res.ok) {
        lastError = res.error;
        rateLimited = res.rateLimited;
        continue;
      }
      const parsed = extractNoticeItems(res.html, res.finalUrl);
      if (parsed.length) return save(parsed, res.finalUrl, "homepage_link");
      if (!base.notice_url) base.notice_url = res.finalUrl;
      await sleep(250);
    }
  }

  // 4) RSS/Atom feeds.
  if (origin) {
    for (const path of FEED_PATHS) {
      if (!withinBudget() || rateLimited) break;
      const res = await tryFetch(`${origin}${path}`, robots, "application/rss+xml,application/atom+xml,application/xml;q=0.9,*/*;q=0.8");
      if (!res.ok) {
        rateLimited = res.rateLimited;
        continue;
      }
      const parsed = extractFeedItems(res.html, res.finalUrl);
      if (parsed.length) return save(parsed, res.finalUrl, "feed");
      await sleep(250);
    }
  }

  // 5) WordPress REST posts search (public sites only).
  if (origin && homepageHtml && /wp-content|wp-includes|wordpress/i.test(homepageHtml)) {
    for (const term of ["notice", "নোটিশ"]) {
      if (!withinBudget() || rateLimited) break;
      const url = `${origin}/wp-json/wp/v2/posts?search=${encodeURIComponent(term)}&per_page=10&_fields=title,link,date,content`;
      const res = await tryFetch(url, robots, "application/json");
      if (!res.ok) {
        rateLimited = res.rateLimited;
        continue;
      }
      const parsed = extractWpJsonItems(res.html, origin);
      if (parsed.length) return save(parsed, url, "wp_json");
      await sleep(250);
    }
  }

  // 6) Common notice paths.
  if (origin) {
    for (const path of COMMON_PATHS) {
      if (!withinBudget() || rateLimited) break;
      const url = `${origin}${path}`;
      if (url === inst.notice_url) continue;
      const res = await tryFetch(url, robots);
      if (!res.ok) {
        lastError = res.error;
        rateLimited = res.rateLimited;
        continue;
      }
      const parsed = extractNoticeItems(res.html, res.finalUrl);
      if (parsed.length) return save(parsed, res.finalUrl, "common_path");
      if (!base.notice_url) base.notice_url = res.finalUrl;
      await sleep(250);
    }
  }

  // 7) Sitemap notice URLs.
  if (origin && withinBudget() && !rateLimited) {
    const res = await tryFetch(`${origin}/sitemap.xml`, robots, "application/xml,*/*;q=0.8");
    if (res.ok) {
      for (const url of extractSitemapNoticeUrls(res.html).slice(0, 2)) {
        if (!withinBudget() || rateLimited) break;
        const page = await tryFetch(url, robots);
        if (!page.ok) {
          rateLimited = page.rateLimited;
          continue;
        }
        const parsed = extractNoticeItems(page.html, page.finalUrl);
        if (parsed.length) return save(parsed, page.finalUrl, "sitemap");
        await sleep(250);
      }
    }
  }

  // 8) Homepage itself may carry a notice list.
  if (homepageHtml) {
    const parsed = extractNoticeItems(homepageHtml, homepageFinal);
    if (parsed.length) return save(parsed, homepageFinal, "homepage");
  }

  return { ...base, status: "ok", notices_found: 0, error: rateLimited ? lastError : null };
}

/**
 * Default batch: enough per hourly run to check every approved institute
 * at least daily, with margin, capped for the serverless time limit.
 */
export function defaultBatchSize(total: number): number {
  return Math.max(9, Math.min(15, Math.ceil(total / 24) + 6));
}

export async function collectInstituteNotices(batchSize?: number): Promise<{
  configured: boolean;
  checked: number;
  total: number;
  batchSize: number;
  totalNotices: number;
  results: InstituteCollectResult[];
  error: string | null;
}> {
  const admin = supabaseAdmin();
  if (!admin) {
    return {
      configured: false,
      checked: 0,
      total: 0,
      batchSize: batchSize ?? 0,
      totalNotices: 0,
      results: [],
      error: "Supabase service role is not configured",
    };
  }
  const { count: totalCount } = await admin
    .from("institutes")
    .select("id", { count: "exact", head: true })
    .eq("approved", true);
  const total = totalCount ?? 0;
  const batch = Math.max(
    1,
    Math.min(batchSize && batchSize > 0 ? batchSize : defaultBatchSize(total), 25),
  );
  const { data, error } = await admin
    .from("institutes")
    .select("*")
    .eq("approved", true)
    .order("last_checked_at", { ascending: true, nullsFirst: true })
    .limit(batch);
  if (error) {
    return {
      configured: true,
      checked: 0,
      total,
      batchSize: batch,
      totalNotices: 0,
      results: [],
      error: error.message,
    };
  }
  const institutes = (data ?? []) as Institute[];
  const results: InstituteCollectResult[] = new Array(institutes.length);

  // 4 institutes at a time (distinct hosts in practice); requests within
  // one institute stay sequential with polite delays.
  let next = 0;
  const worker = async () => {
    while (next < institutes.length) {
      const idx = next++;
      const inst = institutes[idx];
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
          via: null,
          website: null,
          error: e instanceof Error ? e.message : "unknown error",
        };
      }
      results[idx] = result;
      const now = new Date().toISOString();
      await admin
        .from("institutes")
        .update({
          collector_status: result.status === "error" ? "unreachable" : result.status,
          last_checked_at: now,
          ...(result.notice_url ? { notice_url: result.notice_url } : {}),
          ...(result.website ? { website: result.website } : {}),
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
  };
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, institutes.length) }, () => worker()),
  );

  return {
    configured: true,
    checked: results.length,
    total,
    batchSize: batch,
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
