-- ============================================================================
-- পলি সাথী (Poli Sathi) — 0001_init.sql
-- Full schema + Row Level Security for the standalone Next.js + Supabase app.
-- Column names match src/lib/types.ts exactly.
--
-- Security model:
--   * RLS is enabled on EVERY table.
--   * Personal data: owner-only (auth.uid() = user_id).
--   * Public reference data (institutes, official_notices): public read of
--     visible rows only; writes are service-role only (no write policies).
--   * Admin tables: NO anon/authenticated policies and no grants — the
--     service role (server-side only) is the only way in.
--   * The service role bypasses RLS by design; SUPABASE_SERVICE_ROLE_KEY
--     must never reach the browser.
-- Apply order: this file first, then 0002_seed_institutes.sql.
-- ============================================================================

-- Extensions ------------------------------------------------------------------
create extension if not exists pgcrypto;   -- gen_random_uuid()

-- Shared helpers ---------------------------------------------------------------

-- updated_at maintenance trigger function.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- NOTE: public.is_blocked() is defined after the chat_blocks table below
-- (SQL functions are body-validated at creation time).

-- ============================================================================
-- 1. Institutes (public reference data, seeded from the DTE official list)
-- ============================================================================
create table public.institutes (
  id               uuid primary key default gen_random_uuid(),
  name_bn          text not null,
  name_en          text not null,
  district         text not null,
  division         text not null,
  type             text not null default 'government'
                     check (type in ('government', 'private')),
  website          text,
  notice_url       text,
  phone            text,
  email            text,
  address          text,
  departments      text[] not null default '{}',
  verified_at      date,
  source           text,
  collector_status text not null default 'pending'
                     check (collector_status in ('pending', 'ok', 'unreachable', 'no_website')),
  last_checked_at  timestamptz,
  approved         boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  -- One row per institute name per district (seed idempotency key).
  unique (name_en, district)
);
create index institutes_division_district_idx on public.institutes (division, district);
create index institutes_approved_idx on public.institutes (approved);

-- ============================================================================
-- 2. Profiles (one row per signed-in student; id = auth.users.id)
--    Roll/phone live here and are NEVER exposed publicly (see directory view).
-- ============================================================================
create table public.profiles (
  id                uuid primary key references auth.users (id) on delete cascade,
  display_name      text not null default '',
  institute_id      uuid references public.institutes (id) on delete set null,
  institute_name    text not null default '',
  department        text not null default '',
  semester          integer not null default 1 check (semester between 1 and 8),
  shift             text not null default '',
  group_name        text not null default '',
  roll              text,
  phone             text,
  show_in_directory boolean not null default false,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index profiles_institute_idx on public.profiles (institute_id);

-- Public student directory: opt-in rows only, safe columns only.
-- Deliberately NOT security_invoker: the view runs as its owner so it can
-- read past the owner-only RLS on profiles, but it exposes only these five
-- columns and only rows where the student opted in. Roll/phone never appear.
create view public.student_directory as
  select id, display_name, institute_name, department, semester
  from public.profiles
  where show_in_directory = true;
revoke all on public.student_directory from public;
grant select on public.student_directory to anon, authenticated;

-- ============================================================================
-- 3. Deadlines (personal countdowns: fee, form fill-up, exam, ...)
-- ============================================================================
create table public.deadlines (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  title      text not null check (char_length(title) between 1 and 200),
  category   text not null default 'other',
  due_date   date not null,
  note       text,
  done       boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index deadlines_user_due_idx on public.deadlines (user_id, due_date);

-- ============================================================================
-- 4. Official notices (auto-collected from BTEB / DTE / admission / institutes)
--    dedupe_key is the collector's idempotency key.
-- ============================================================================
create table public.official_notices (
  id             uuid primary key default gen_random_uuid(),
  source         text not null check (source in ('bteb', 'dte', 'admission', 'institute')),
  institute_id   uuid references public.institutes (id) on delete set null,
  title          text not null,
  key_fact       text,
  important_date date,
  category       text not null default 'general',
  audience       text,
  published_at   timestamptz,
  url            text not null,
  pdf_url        text,
  dedupe_key     text not null unique,
  hidden         boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index official_notices_source_pub_idx
  on public.official_notices (source, published_at desc nulls last);
create index official_notices_institute_idx on public.official_notices (institute_id);
create index official_notices_visible_idx
  on public.official_notices (hidden, created_at desc);

-- Notice bookmarks (personal).
create table public.notice_bookmarks (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  notice_id  uuid not null references public.official_notices (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, notice_id)
);

-- Notice follows: follow a source ('bteb' | 'dte' | 'admission') or one
-- institute ('institute:<uuid>'). follow_key is the canonical key the app uses.
create table public.notice_follows (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  follow_key   text not null check (char_length(follow_key) between 1 and 100),
  institute_id uuid references public.institutes (id) on delete cascade,
  created_at   timestamptz not null default now(),
  unique (user_id, follow_key)
);
create index notice_follows_institute_idx on public.notice_follows (institute_id);

-- ============================================================================
-- 5. Student-submitted information (source link required; moderated via hidden)
-- ============================================================================
create table public.student_info (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users (id) on delete cascade,
  author_name      text not null default '',
  author_institute text not null default '',
  title            text not null check (char_length(title) between 1 and 200),
  category         text not null default 'general',
  details          text not null check (char_length(details) between 1 and 5000),
  source_url       text not null check (source_url ~ '^https?://'),
  relevant_date    date,
  hidden           boolean not null default false,  -- moderator takedown flag
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index student_info_created_idx on public.student_info (created_at desc);
create index student_info_user_idx on public.student_info (user_id);

-- Reports against student-submitted information.
create table public.info_reports (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  student_info_id uuid not null references public.student_info (id) on delete cascade,
  reason          text not null check (char_length(reason) between 1 and 500),
  created_at      timestamptz not null default now(),
  unique (user_id, student_info_id)  -- one report per student per post
);

-- ============================================================================
-- 6. Fee directory (community-submitted fee amounts, verified by admin)
--    Only status='verified' rows are publicly readable. Never invent amounts.
-- ============================================================================
create table public.fee_directory (
  id             uuid primary key default gen_random_uuid(),
  institute_id   uuid references public.institutes (id) on delete set null,
  institute_name text not null,
  fee_type       text not null,
  semester       integer check (semester is null or semester between 1 and 8),
  session        text,
  amount         numeric(12, 2) not null check (amount >= 0),
  source_url     text,
  status         text not null default 'pending'
                   check (status in ('pending', 'verified', 'rejected')),
  submitted_by   uuid references auth.users (id) on delete set null,
  verified_at    timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index fee_directory_status_idx on public.fee_directory (status, institute_name);
create index fee_directory_submitter_idx on public.fee_directory (submitted_by);

-- ============================================================================
-- 7. Fee payment service (manual bKash/Nagad verification by admin)
-- ============================================================================

-- Single-row service configuration. Ships INACTIVE with no payment numbers;
-- the main admin turns it on and sets numbers from the admin panel.
create table public.fee_service_config (
  id             integer primary key check (id = 1),
  active         boolean not null default false,
  service_charge numeric(12, 2) not null default 20 check (service_charge >= 0),
  bkash_number   text,
  nagad_number   text,
  updated_at     timestamptz not null default now()
);
insert into public.fee_service_config (id, active, service_charge, bkash_number, nagad_number)
values (1, false, 20, null, null)
on conflict (id) do nothing;

-- One row per student fee-payment request.
-- trx_id is unique case-insensitively so the same transaction can never be
-- submitted twice (fraud guard). order_code is the human-facing reference.
create table public.fee_orders (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  order_code      text not null unique,
  student_name    text not null,
  roll            text not null,
  phone           text not null,
  institute_name  text not null,
  department      text not null default '',
  semester        integer not null check (semester between 1 and 8),
  shift           text not null default '',
  group_name      text not null default '',
  fee_type        text not null,
  fee_amount      numeric(12, 2) not null check (fee_amount >= 0),
  service_charge  numeric(12, 2) not null check (service_charge >= 0),
  total           numeric(12, 2) not null check (total >= 0),
  payment_method  text not null,
  sender_number   text not null,
  trx_id          text not null check (char_length(trx_id) between 4 and 64),
  screenshot_path text,
  note            text,
  status          text not null default 'verifying'
                    check (status in ('verifying', 'paid', 'cancelled_refund')),
  receipt_path    text,
  admin_note      text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (total = fee_amount + service_charge)
);
create unique index fee_orders_trx_id_lower_uidx on public.fee_orders (lower(trx_id));
create index fee_orders_user_created_idx on public.fee_orders (user_id, created_at desc);
create index fee_orders_status_idx on public.fee_orders (status, created_at desc);

-- ============================================================================
-- 8. Saved results (student's own copy of an official BTEB result payload)
-- ============================================================================
create table public.saved_results (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  curriculum text not null,
  session    text,
  payload    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index saved_results_user_idx on public.saved_results (user_id, created_at desc);

-- ============================================================================
-- 9. Chat (Messenger-like: group rooms + 1-to-1 via room_key)
-- ============================================================================
create table public.chat_messages (
  id               uuid primary key default gen_random_uuid(),
  room_key         text not null check (char_length(room_key) between 1 and 200),
  sender_id        uuid not null references auth.users (id) on delete cascade,
  sender_name      text not null default '',
  sender_institute text not null default '',
  sender_semester  integer not null default 1 check (sender_semester between 1 and 8),
  body             text not null check (char_length(body) between 1 and 2000),
  created_at       timestamptz not null default now()
);
create index chat_messages_room_created_idx on public.chat_messages (room_key, created_at);
create index chat_messages_sender_idx on public.chat_messages (sender_id);

-- Blocks (owner-only; consulted by is_blocked()).
create table public.chat_blocks (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  blocked_user_id uuid not null references auth.users (id) on delete cascade,
  created_at      timestamptz not null default now(),
  check (user_id <> blocked_user_id),
  unique (user_id, blocked_user_id)
);

-- True when either user has blocked the other (chat visibility filter).
-- SECURITY DEFINER so the chat_messages policy can consult chat_blocks
-- without being limited by that table's owner-only RLS.
create or replace function public.is_blocked(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.chat_blocks
    where (user_id = a and blocked_user_id = b)
       or (user_id = b and blocked_user_id = a)
  );
$$;
revoke all on function public.is_blocked(uuid, uuid) from public;
grant execute on function public.is_blocked(uuid, uuid) to authenticated;

-- Chat reports (moderation queue; read by admin via service role).
create table public.chat_reports (
  id               uuid primary key default gen_random_uuid(),
  reporter_id      uuid not null references auth.users (id) on delete cascade,
  message_id       uuid references public.chat_messages (id) on delete set null,
  reported_user_id uuid references auth.users (id) on delete set null,
  reason           text not null check (char_length(reason) between 1 and 500),
  created_at       timestamptz not null default now()
);
create index chat_reports_created_idx on public.chat_reports (created_at desc);

-- ============================================================================
-- 10. Notifications + Web Push subscriptions
-- ============================================================================
create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  kind       text not null default 'general',
  title      text not null,
  body       text not null default '',
  link       text,
  read       boolean not null default false,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, read, created_at desc);

create table public.push_subscriptions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  endpoint   text not null unique,
  p256dh     text not null,
  auth       text not null,
  user_agent text,
  created_at timestamptz not null default now()
);
create index push_subscriptions_user_idx on public.push_subscriptions (user_id);

-- ============================================================================
-- 11. Personal tools: documents, contacts, GPA subjects, exams,
--     info bookmarks, checklist progress
-- ============================================================================
create table public.documents (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  title        text not null check (char_length(title) between 1 and 200),
  category     text not null default 'general',
  storage_path text not null,   -- path inside the private 'documents' bucket
  file_name    text,
  mime_type    text,
  size_bytes   bigint check (size_bytes is null or size_bytes >= 0),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index documents_user_idx on public.documents (user_id, created_at desc);

create table public.contacts (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 200),
  role       text not null default '',
  phone      text not null default '',
  note       text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index contacts_user_idx on public.contacts (user_id);

create table public.gpa_subjects (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  semester     integer not null check (semester between 1 and 8),
  subject_name text not null check (char_length(subject_name) between 1 and 200),
  credit       numeric(5, 2) not null check (credit > 0),
  grade_point  numeric(4, 2) check (grade_point is null or grade_point between 0 and 4),
  grade        text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index gpa_subjects_user_sem_idx on public.gpa_subjects (user_id, semester);

create table public.exams (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  title      text not null check (char_length(title) between 1 and 200),
  subject    text not null default '',
  exam_date  date not null,
  start_time time,
  venue      text,
  note       text,
  done       boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index exams_user_date_idx on public.exams (user_id, exam_date);

-- Bookmarks into the static তথ্য ভান্ডার content (slug from seed-data.ts).
create table public.info_bookmarks (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  topic_slug text not null check (char_length(topic_slug) between 1 and 200),
  created_at timestamptz not null default now(),
  unique (user_id, topic_slug)
);

create table public.checklist_progress (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  checklist_key text not null check (char_length(checklist_key) between 1 and 100),
  item_key      text not null check (char_length(item_key) between 1 and 100),
  done          boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (user_id, checklist_key, item_key)
);

-- ============================================================================
-- 12. Admin system (main admin + moderators). SERVICE ROLE ONLY.
--     No anon/authenticated policies or grants are created for these tables.
-- ============================================================================
create table public.admin_accounts (
  id              uuid primary key default gen_random_uuid(),
  username        text not null,
  display_name    text,
  password_hash   text not null,  -- scrypt hash, created server-side only
  role            text not null check (role in ('main', 'moderator')),
  permissions     jsonb not null default '{}'::jsonb,
  active          boolean not null default true,
  failed_attempts integer not null default 0,
  locked_until    timestamptz,
  last_login_at   timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create unique index admin_accounts_username_lower_uidx
  on public.admin_accounts (lower(username));

create table public.admin_invites (
  id          uuid primary key default gen_random_uuid(),
  code_hash   text not null unique,  -- SHA-256 of the invite code; code shown once
  role        text not null default 'moderator' check (role in ('main', 'moderator')),
  permissions jsonb not null default '{}'::jsonb,
  created_by  uuid references public.admin_accounts (id) on delete set null,
  expires_at  timestamptz not null,
  used        boolean not null default false,
  used_at     timestamptz,
  used_by     uuid references public.admin_accounts (id) on delete set null,
  created_at  timestamptz not null default now()
);
create index admin_invites_expires_idx on public.admin_invites (expires_at);

create table public.admin_sessions (
  id          uuid primary key default gen_random_uuid(),
  admin_id    uuid not null references public.admin_accounts (id) on delete cascade,
  token_hash  text not null unique,  -- SHA-256 of the cookie token
  expires_at  timestamptz not null,
  ip          text,
  user_agent  text,
  created_at  timestamptz not null default now(),
  last_seen_at timestamptz
);
create index admin_sessions_admin_idx on public.admin_sessions (admin_id);
create index admin_sessions_expires_idx on public.admin_sessions (expires_at);

create table public.admin_activity (
  id         uuid primary key default gen_random_uuid(),
  admin_id   uuid references public.admin_accounts (id) on delete set null,
  action     text not null,
  entity     text,
  entity_id  text,
  details    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index admin_activity_created_idx on public.admin_activity (created_at desc);
create index admin_activity_admin_idx on public.admin_activity (admin_id);

-- ============================================================================
-- 13. Notice collector log (one row per collection attempt; service role only)
-- ============================================================================
create table public.institute_collection_log (
  id            uuid primary key default gen_random_uuid(),
  institute_id  uuid references public.institutes (id) on delete set null,
  source        text not null,  -- 'bteb' | 'dte' | 'admission' | 'institute'
  status        text not null check (status in ('ok', 'unreachable', 'no_website', 'error')),
  notices_found integer not null default 0 check (notices_found >= 0),
  error         text,
  checked_at    timestamptz not null default now(),
  created_at    timestamptz not null default now()
);
create index institute_collection_log_checked_idx
  on public.institute_collection_log (source, checked_at desc);

-- ============================================================================
-- updated_at triggers
-- ============================================================================
do $$
declare t text;
begin
  foreach t in array array[
    'institutes', 'profiles', 'deadlines', 'official_notices', 'student_info',
    'fee_directory', 'fee_service_config', 'fee_orders', 'documents',
    'contacts', 'gpa_subjects', 'exams', 'checklist_progress', 'admin_accounts'
  ] loop
    execute format(
      'create trigger %I_set_updated_at before update on public.%I
         for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- ============================================================================
-- Row Level Security — enable on every table
-- ============================================================================
do $$
declare t text;
begin
  foreach t in array array[
    'institutes', 'profiles', 'deadlines', 'official_notices', 'notice_bookmarks',
    'notice_follows', 'student_info', 'info_reports', 'fee_directory',
    'fee_orders', 'fee_service_config', 'saved_results', 'chat_messages',
    'chat_blocks', 'chat_reports', 'notifications', 'push_subscriptions',
    'documents', 'contacts', 'gpa_subjects', 'exams', 'info_bookmarks',
    'checklist_progress', 'admin_accounts', 'admin_invites', 'admin_sessions',
    'admin_activity', 'institute_collection_log'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Grants: RLS decides row access; grants decide table access.
-- Admin + collector tables get NO anon/authenticated grants at all.
revoke all on public.admin_accounts, public.admin_invites, public.admin_sessions,
              public.admin_activity, public.institute_collection_log
  from anon, authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;
grant select on public.institutes, public.official_notices, public.student_info,
                public.fee_directory, public.fee_service_config
  to anon;
grant select, insert, update, delete on
  public.profiles, public.deadlines, public.notice_bookmarks, public.notice_follows,
  public.student_info, public.info_reports, public.fee_directory, public.fee_orders,
  public.saved_results, public.chat_messages, public.chat_blocks, public.chat_reports,
  public.notifications, public.push_subscriptions, public.documents, public.contacts,
  public.gpa_subjects, public.exams, public.info_bookmarks, public.checklist_progress
  to authenticated;
grant select on public.institutes, public.official_notices, public.fee_service_config
  to authenticated;

-- ----------------------------------------------------------------------------
-- Policies: public reference data (read visible rows; writes service-role only)
-- ----------------------------------------------------------------------------
create policy institutes_public_read on public.institutes
  for select to anon, authenticated using (approved = true);

create policy official_notices_public_read on public.official_notices
  for select to anon, authenticated using (hidden = false);

-- Fee service config is public so the app can show active/charge/numbers.
create policy fee_service_config_public_read on public.fee_service_config
  for select to anon, authenticated using (true);

-- ----------------------------------------------------------------------------
-- Policies: profiles — own row only. Directory access is via the view above.
-- ----------------------------------------------------------------------------
create policy profiles_select_own on public.profiles
  for select to authenticated using (auth.uid() = id);
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check (auth.uid() = id);
create policy profiles_update_own on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy profiles_delete_own on public.profiles
  for delete to authenticated using (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- Policies: owner-only personal tables (full CRUD on own rows)
-- ----------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'deadlines', 'notice_bookmarks', 'notice_follows', 'saved_results',
    'chat_blocks', 'push_subscriptions', 'documents', 'contacts',
    'gpa_subjects', 'exams', 'info_bookmarks', 'checklist_progress'
  ] loop
    execute format(
      'create policy %I_owner_all on public.%I
         for all to authenticated
         using (auth.uid() = user_id)
         with check (auth.uid() = user_id)', t, t);
  end loop;
end $$;

-- Notifications: read/mark-read/delete own; creation is server-side
-- (service role), plus a student may insert a notification for themselves only.
create policy notifications_select_own on public.notifications
  for select to authenticated using (auth.uid() = user_id);
create policy notifications_insert_own on public.notifications
  for insert to authenticated with check (auth.uid() = user_id);
create policy notifications_update_own on public.notifications
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy notifications_delete_own on public.notifications
  for delete to authenticated using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- Policies: student-submitted information
-- Public read of non-hidden posts (author keeps read access to own hidden post);
-- insert/delete own; no self-edit (moderation integrity).
-- ----------------------------------------------------------------------------
create policy student_info_public_read on public.student_info
  for select to anon, authenticated
  using (hidden = false or auth.uid() = user_id);
create policy student_info_insert_own on public.student_info
  for insert to authenticated
  with check (auth.uid() = user_id and hidden = false);
create policy student_info_delete_own on public.student_info
  for delete to authenticated using (auth.uid() = user_id);

create policy info_reports_select_own on public.info_reports
  for select to authenticated using (auth.uid() = user_id);
create policy info_reports_insert_own on public.info_reports
  for insert to authenticated with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- Policies: fee directory — verified rows public; submissions start pending.
-- ----------------------------------------------------------------------------
create policy fee_directory_public_read on public.fee_directory
  for select to anon, authenticated
  using (status = 'verified' or auth.uid() = submitted_by);
create policy fee_directory_insert_own_pending on public.fee_directory
  for insert to authenticated
  with check (auth.uid() = submitted_by and status = 'pending');
create policy fee_directory_delete_own_pending on public.fee_directory
  for delete to authenticated
  using (auth.uid() = submitted_by and status = 'pending');

-- ----------------------------------------------------------------------------
-- Policies: fee orders — owner reads/creates (status must start 'verifying');
-- status changes and receipts are admin actions via the service role.
-- ----------------------------------------------------------------------------
create policy fee_orders_select_own on public.fee_orders
  for select to authenticated using (auth.uid() = user_id);
create policy fee_orders_insert_own on public.fee_orders
  for insert to authenticated
  with check (auth.uid() = user_id and status = 'verifying' and receipt_path is null);

-- ----------------------------------------------------------------------------
-- Policies: chat — signed-in students read/send; blocked pairs are invisible
-- to each other; delete own messages; no editing.
-- ----------------------------------------------------------------------------
create policy chat_messages_read on public.chat_messages
  for select to authenticated
  using (not public.is_blocked(auth.uid(), sender_id));
create policy chat_messages_insert_own on public.chat_messages
  for insert to authenticated with check (auth.uid() = sender_id);
create policy chat_messages_delete_own on public.chat_messages
  for delete to authenticated using (auth.uid() = sender_id);

create policy chat_reports_select_own on public.chat_reports
  for select to authenticated using (auth.uid() = reporter_id);
create policy chat_reports_insert_own on public.chat_reports
  for insert to authenticated with check (auth.uid() = reporter_id);

-- Admin tables + institute_collection_log intentionally have NO policies:
-- with RLS enabled and no grants, anon/authenticated can neither read nor
-- write them. All admin/collector access goes through the service role.

-- ============================================================================
-- Storage buckets (all private; access via signed URLs / owner policies)
--   fee-screenshots : student uploads payment screenshot  (<uid>/<file>)
--   fee-receipts    : admin uploads receipt via service role (<uid>/<file>),
--                     student can read only their own folder
--   documents       : student's personal documents        (<uid>/<file>)
-- ============================================================================
insert into storage.buckets (id, name, public)
values
  ('fee-screenshots', 'fee-screenshots', false),
  ('fee-receipts',    'fee-receipts',    false),
  ('documents',       'documents',       false)
on conflict (id) do nothing;

-- fee-screenshots: full control inside own folder.
create policy fee_screenshots_owner_all on storage.objects
  for all to authenticated
  using (bucket_id = 'fee-screenshots'
         and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'fee-screenshots'
              and (storage.foldername(name))[1] = auth.uid()::text);

-- fee-receipts: students read own folder only; writes are service-role only.
create policy fee_receipts_owner_read on storage.objects
  for select to authenticated
  using (bucket_id = 'fee-receipts'
         and (storage.foldername(name))[1] = auth.uid()::text);

-- documents: full control inside own folder.
create policy documents_owner_all on storage.objects
  for all to authenticated
  using (bucket_id = 'documents'
         and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'documents'
              and (storage.foldername(name))[1] = auth.uid()::text);
