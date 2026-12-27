# পলি সাথী — Standalone App Architecture

Owner: MD Zobaer Hasan. Goal: own system, no third-party branding/link, Vercel-hosted,
later wrapped (TWA/Capacitor) for Google Play Store.

## Stack decision
- **Next.js 15 (App Router, TypeScript)** — one codebase for UI + API routes + cron endpoints.
- **Supabase** (Postgres + Auth + Storage) — RLS on every table; personal data owner-only.
  A NEW project named `poli-sathi` must be created for this app (never reuse another app's project).
- **Vercel** — hosting + Vercel Cron (hourly official-notice sync + institute collector).
- **PWA** — manifest + service worker + web push (VAPID); installable from poli-sathi.vercel.app.
- No CSS framework: hand-built design system in `src/app/globals.css` (deep teal-indigo
  gradient, glass, duotone SVG icons in `src/components/icons.tsx`, dark mode), Hind Siliguri font.

## Modes
- **Configured** (Supabase env set): full multi-user app — auth, chat, fee orders, admin.
- **Unconfigured** (no env): app still renders; তথ্য ভান্ডার/institutes from `src/lib/seed-data.ts`
  (official-source content with verification dates), personal features in localStorage,
  fee service honestly inactive, no fake notices/students/fees anywhere.

## Data flow highlights
- Official notices: `/api/cron/official-notices` hourly → BTEB + DTE + BTEB admission parsers
  (`src/lib/notices/sync.ts`) → `official_notices` (dedupe_key unique). Key fact + date in-app,
  small source line, official link secondary.
- Institute notices: `/api/cron/institute-notices` hourly rotating batches of 9 from the
  51-institute registry (`src/lib/notices/collector.ts`); unreachable sites marked honestly
  with last-checked time; private institutes join after admin approval.
- Result: `POST /api/result` single server query per tap; roll never stored/logged.
  Official form below it; student types the board security code (no captcha bypass).
- Fee service: ৳20 charge, total computed server-side, TrxID unique, screenshots/receipts in
  private storage buckets, PII visible only to owner + main admin/moderator with permission.
  Ships inactive, no payment number, until main admin activates.
- Admin: only Main Admin + Moderator; hidden entry bar beside "আমার সেভ করা রেজাল্ট";
  scrypt password hashing, httpOnly session cookie, lockout, activity log; moderators by
  single-use invite only, per-moderator permissions, never see payment numbers/income/log.

## Layout
```
src/app/            pages + api routes (cron, result, fee, admin, push)
src/components/     icons, ui primitives, bottom nav, admin entry, PWA register
src/lib/            env, bangla helpers, types, auth, supabase clients, seed-data,
                    notices sync/collector, admin auth, push
supabase/           migrations (schema+RLS, institute seed) + README
public/             manifest, icons, service worker, .well-known/assetlinks.json
docs/               GO-LIVE.md, PLAY-STORE.md
```

## Quality gates
TypeScript clean, `next build` passes, key screens probed at 360px, RLS on every table,
no test/fake data shipped. Live only when deployed with real DB env and verified live.
