# পলি সাথী — Go-live sequence

Exact order. App: Next.js 15 + Supabase, repo `zobaerio/poli-sathi`,
production URL **https://poli-sathi.vercel.app**. Do not reuse any other
app's Supabase project or keys.

## 1. Create the Supabase project

1. supabase.com → New project → name **`poli-sathi`** (own project, nothing shared).
2. Choose a region close to Bangladesh (e.g. Singapore) and a strong DB password; store it safely.
3. Project Settings → API: copy Project URL, `anon` public key, `service_role` key (secret).

## 2. Apply migrations

1. In the repo, migrations live in `supabase/migrations/`.
2. Apply them in filename order — either Supabase CLI (`supabase link --project-ref <ref>` then `supabase db push`) or paste each file into the Dashboard SQL editor in order.
3. Verify tables exist: `profiles`, `student_directory` (view, opt-in only), `chat_messages`, `chat_blocks`, `chat_reports`, `notifications`, `notice_follows`, `push_subscriptions`, `official_notices`, `deadlines`, fee tables, `fee_service_config`.
4. Verify Row Level Security is ON for every table and the chat block policy rejects inserts into a DM when either side blocked the other.
5. Enable Realtime for `chat_messages` (Database → Replication → `supabase_realtime` publication) so chat is live; without it the app falls back to 12-second polling.

## 3. Google auth setup

1. Google Cloud Console → create/select project → OAuth consent screen (External; app name পলি সাথী; support email = owner's).
2. Credentials → OAuth client ID (Web application):
   - Authorized JavaScript origins: `https://poli-sathi.vercel.app`
   - Authorized redirect URI: the Supabase callback shown in Supabase Dashboard → Authentication → Providers → Google (format `https://<project-ref>.supabase.co/auth/v1/callback`).
3. Supabase Dashboard → Authentication → Providers → Google: enable, paste Client ID + Secret.
4. Authentication → URL Configuration: Site URL `https://poli-sathi.vercel.app`; add redirect URLs `https://poli-sathi.vercel.app/**` (and `http://localhost:3000/**` only while developing).
5. Test login on a real 360px phone before announcing.

## 4. Generate VAPID keys (web push)

```bash
npx web-push generate-vapid-keys
```

Keep the private key secret. Rotating keys later invalidates existing push
subscriptions (users must re-enable), so generate once and back up.

## 5. Environment variables

Set in Vercel (Production + Preview as needed) and locally in `.env.local`
(template: `.env.example`). Never commit real values.

| Variable | Where | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel + local | Project URL from step 1 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Vercel + local | Public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Vercel only (secret) | Server/cron only, never exposed to browser |
| `CRON_SECRET` | Vercel only (secret) | Long random string; Vercel Cron sends it as `Authorization: Bearer …` |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Vercel + local | From step 4 |
| `VAPID_PRIVATE_KEY` | Vercel only (secret) | From step 4 |
| `VAPID_SUBJECT` | Vercel | `mailto:<owner email>` (real email, not the example) |
| `ADMIN_EMAILS` | Vercel | Comma-separated admin emails allowed to call `POST /api/push/send` with a session |
| `NEXT_PUBLIC_SITE_URL` | Vercel + local | `https://poli-sathi.vercel.app` |

## 6. Vercel import + cron

1. vercel.com → Add New → Project → import GitHub repo `zobaerio/poli-sathi`.
2. Framework preset: Next.js (auto-detected). Root directory: repo root.
3. Add all env vars from step 5 **before** the first production deploy (or redeploy after adding).
4. Deploy; confirm `https://poli-sathi.vercel.app` loads and `/privacy`, `/chat`, `/notifications` render.
5. Cron: `vercel.json` already declares the notice-sync crons
   (`/api/cron/official-notices` hourly at :07, `/api/cron/institute-notices` hourly at :23).
   Verify in Vercel → Project → Settings → Cron Jobs that both are registered,
   and that `CRON_SECRET` is set (cron routes must reject requests without it).
   Note: Vercel Hobby cron limits (frequency/count) may apply — check the plan;
   if hourly is not allowed on the plan, upgrade or reduce frequency deliberately, don't silently lose sync.
6. After env changes, always redeploy — `NEXT_PUBLIC_*` values are baked in at build time.

## 7. Domain (optional, later)

The app works on `poli-sathi.vercel.app`. If a custom domain is bought later:
Vercel → Settings → Domains → add domain → set DNS as instructed → update
`NEXT_PUBLIC_SITE_URL`, Supabase auth URLs, Google OAuth origins, and the
Play Store / assetlinks setup to the new domain. Do not buy a domain as part
of this checklist without the owner's explicit decision.

## 8. First main-admin setup

1. Owner signs up in the app with Google (the real admin email).
2. Complete the profile in-app.
3. Grant admin in the database exactly as the migrations define it
   (admin flag/role on `profiles` or the admin table — follow the migration
   comments; do it via Dashboard SQL editor with the owner's user id).
4. Add the same email to `ADMIN_EMAILS` in Vercel and redeploy.
5. Verify: admin screens visible to owner, invisible to a second test account;
   fee orders, chat reports and notice management reachable only by admin.

## 9. Fee service activation (only when ready to take real orders)

1. In admin / `fee_service_config`: set the real bKash and Nagad receiving numbers and the service charge.
2. Verify fee amounts in the directory are real and sourced (no invented amounts); mark entries verified only against an official source.
3. Flip `fee_service_config.active` to true **last**, after a full test order with a small real amount: order → payment → admin verify → receipt → student sees status + notification.
4. Confirm the student-facing copy shows total = fee + service charge clearly before payment.
5. Until step 3 passes, keep the service inactive — the app must not take money it cannot process.

## 10. Notice sync — keeping it updated

- Official notices (BTEB/DTE/admission) and institute notices sync via the
  hourly Vercel crons in step 6. Check Vercel → Cron Jobs run history after
  go-live and after any source-site change.
- If a source site changes layout, the collector for that source must be
  fixed — the app must show the last real notices, never invented ones.
- Student-submitted info requires a source link and admin approval before it
  is treated as verified.
- After go-live, weekly: check cron success, Supabase usage limits, Vercel
  usage, and chat reports queue.

## 11. Final smoke test (360px phone, real device)

- [ ] Home, notices, info, deadlines load; dark mode ok.
- [ ] Google login → profile save → chat rooms open; send/receive message with a second account.
- [ ] Directory opt-in toggle on/off reflects in student list; phone/roll nowhere in chat/directory.
- [ ] Block + report work; blocked DM send is rejected.
- [ ] Result lookup with a real roll + board security code (nothing stored unless saved).
- [ ] Push: enable from /notifications, send a test via `POST /api/push/send` (CRON_SECRET), receive on phone.
- [ ] Offline: airplane mode → app shell opens from cache.
- [ ] `/privacy` loads; TODO-OWNER email replaced before Play submission.
