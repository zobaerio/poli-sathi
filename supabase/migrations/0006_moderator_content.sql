-- ============================================================================
-- 0006: Moderator content — moderators (with permission) add notices + info.
-- Permissions live in admin_accounts.permissions / admin_invites.permissions
-- JSONB (new keys: add_notices, add_info); no column change needed there.
-- Main admin always holds every permission (enforced in app code).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. official_notices: allow source='moderator' + contributor/institute text.
--    Moderator notices are clearly labelled in the app (মডারেটর badge +
--    contributor name) and kept separate from the auto official sync.
-- ----------------------------------------------------------------------------
alter table public.official_notices
  drop constraint if exists official_notices_source_check;
alter table public.official_notices
  add constraint official_notices_source_check
  check (source in ('bteb', 'dte', 'admission', 'institute', 'moderator'));

alter table public.official_notices
  add column if not exists contributor_id   uuid references public.admin_accounts (id) on delete set null,
  add column if not exists contributor_name text,
  add column if not exists institute_name   text,
  add column if not exists details          text;

create index if not exists official_notices_contributor_idx
  on public.official_notices (contributor_id)
  where source = 'moderator';

-- Public read policy (hidden = false) already covers moderator notices;
-- writes stay service-role only (admin API), exactly like synced notices.

-- ----------------------------------------------------------------------------
-- 2. moderator_info: information entries added by permitted moderators.
--    Public read of non-hidden rows; writes only via the admin API
--    (service role) — anon/authenticated get no write grants or policies.
-- ----------------------------------------------------------------------------
create table if not exists public.moderator_info (
  id               uuid primary key default gen_random_uuid(),
  title            text not null check (char_length(title) between 1 and 200),
  category         text not null default 'সাধারণ' check (char_length(category) between 1 and 60),
  body             text not null check (char_length(body) between 1 and 5000),
  source_url       text not null check (source_url ~ '^https?://'),
  contributor_id   uuid references public.admin_accounts (id) on delete set null,
  contributor_name text,
  hidden           boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists moderator_info_visible_idx
  on public.moderator_info (hidden, created_at desc);
create index if not exists moderator_info_contributor_idx
  on public.moderator_info (contributor_id);

alter table public.moderator_info enable row level security;

drop policy if exists moderator_info_public_read on public.moderator_info;
create policy moderator_info_public_read on public.moderator_info
  for select to anon, authenticated using (hidden = false);

revoke all on public.moderator_info from anon, authenticated;
grant select on public.moderator_info to anon, authenticated;
grant select, insert, update, delete on public.moderator_info to service_role;

-- updated_at trigger (same helper as 0001).
do $$
begin
  if not exists (
    select 1 from pg_trigger where tgname = 'moderator_info_set_updated_at'
  ) then
    create trigger moderator_info_set_updated_at before update on public.moderator_info
      for each row execute function public.set_updated_at();
  end if;
end $$;
