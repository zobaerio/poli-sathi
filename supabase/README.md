# পলি সাথী — Supabase setup

Database for the standalone পলি সাথী app (Next.js 15 + Supabase + Vercel).
Create a **new, dedicated Supabase project** for this app — never reuse
another app's project.

## Files

| File | What it does |
|---|---|
| `migrations/0001_init.sql` | Full schema (28 tables), RLS on every table, `student_directory` public view, storage buckets + policies, fee-service single row (inactive). |
| `migrations/0002_seed_institutes.sql` | 51 government polytechnic/survey institutes from the DTE official list (deterministic UUIDs matching `src/lib/seed-data.ts`). Idempotent. |
| `seed-info.sql` | Optional: re-asserts the inactive `fee_service_config` row. |

## Why info content lives in `src/lib/seed-data.ts`, not the database

তথ্য ভান্ডার topics, FAQs, glossary, checklists, departments, emergency
numbers and official links are static, reviewed content. Keeping them in
`seed-data.ts` means: they work before/without a database, they are
versioned and reviewed with the app code, every topic carries its official
source + verified date, and there is no admin-editable surface that could
silently change guidance. Only data that changes at runtime (notices,
fees, orders, chat, personal data) lives in Postgres. Institutes are in
both places with identical UUIDs: the DB copy is the live registry
(collector status, admin edits), the TS copy is the offline/unconfigured
fallback.

## Apply the migrations

### Option A — Supabase SQL editor (simplest)

1. Open the project → **SQL Editor**.
2. Paste and run `migrations/0001_init.sql`.
3. Paste and run `migrations/0002_seed_institutes.sql`.
4. (Optional) Run `seed-info.sql`.

### Option B — Supabase CLI

```bash
supabase link --project-ref <project-ref>
supabase db push        # applies supabase/migrations/*.sql in order
```

### Option C — Management API (query-file)

```bash
curl -X POST "https://api.supabase.com/v1/projects/<project-ref>/database/query" \
  -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  --data-binary @<(jq -Rs '{query: .}' supabase/migrations/0001_init.sql)
# repeat with 0002_seed_institutes.sql
```

> Note: the access token must belong to the account that owns the project;
> a token from another account returns 401.

## Storage buckets

`0001_init.sql` creates three **private** buckets with owner-folder RLS
policies (`<user-uuid>/<file>`):

- `fee-screenshots` — student uploads payment screenshot (own folder, full control)
- `fee-receipts` — admin uploads receipt via service role; student reads own folder only
- `documents` — student's personal documents (own folder, full control)

If buckets were created manually instead, keep them private and re-run the
storage section of `0001_init.sql` for the policies.

## Auth — enable Google sign-in

1. Supabase dashboard → **Authentication → Providers → Google** → enable.
2. Create OAuth credentials in Google Cloud Console; add the Supabase
   callback URL shown on that page as an authorized redirect URI.
3. **Authentication → URL Configuration**: set Site URL to the production
   domain and add redirect URLs for production + local dev
   (e.g. `https://<domain>/auth/callback`, `http://localhost:3000/auth/callback`).

## Environment variables

Set in Vercel (and `.env.local` for development) — see `.env.example`:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=      # server-only, never expose to the browser
CRON_SECRET=                    # protects collector/push cron routes
NEXT_PUBLIC_VAPID_PUBLIC_KEY=   # web push (npx web-push generate-vapid-keys)
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=mailto:admin@example.com
NEXT_PUBLIC_SITE_URL=https://poli-sathi.vercel.app
```

## Security model (summary)

- RLS enabled on **every** table; personal data is owner-only
  (`auth.uid() = user_id`).
- `profiles`: own row only. The public directory is the
  `student_directory` view (opt-in rows; name/institute/department/semester
  only — roll/phone never exposed).
- `institutes` / `official_notices`: public read of approved/non-hidden
  rows; writes are service-role only.
- `student_info`: public read (non-hidden), insert/delete own, source URL required.
- `fee_directory`: only `verified` rows public; submissions start `pending`.
- `fee_orders`: owner reads/creates (`verifying`); admin acts via service
  role. `trx_id` unique case-insensitively; `order_code` unique.
- `chat_messages`: signed-in read/send, blocked pairs invisible to each
  other (`is_blocked()` helper), delete own.
- Admin tables (`admin_accounts`, `admin_invites`, `admin_sessions`,
  `admin_activity`) and `institute_collection_log`: **no** anon/authenticated
  grants or policies — service role only.

## First main-admin setup

There is deliberately **no default admin account or password** in the SQL.
Create the first main admin through the app's admin setup flow (server-side,
service role), which stores a scrypt `password_hash` in `admin_accounts`
with `role='main'`. Moderators are then invited from the admin panel
(`admin_invites` stores only a hash of the invite code). If the setup flow
is unavailable, insert the row manually via the SQL editor with a
server-generated scrypt hash — never a plaintext password.

## Fee service activation

`fee_service_config` ships as a single row: `active=false`,
`service_charge=20`, bKash/Nagad numbers `null`. The main admin sets the
numbers and activates the service from the admin panel when ready.
