-- ============================================================================
-- পলি সাথী — seed-info.sql (optional convenience seed)
-- Run AFTER 0001_init.sql. Institutes live in
-- migrations/0002_seed_institutes.sql; this file only re-asserts the
-- fee-service single row so a fresh project is safe even if 0001's insert
-- was edited. The service ships INACTIVE with no payment numbers — the main
-- admin activates it from the admin panel.
--
-- Info content (তথ্য ভান্ডার topics, FAQs, glossary, checklists, departments,
-- emergency numbers, official links) intentionally lives in
-- src/lib/seed-data.ts, not in the database: it is static, versioned with
-- the app, works offline/unconfigured, and carries per-topic official
-- source + verified date. See supabase/README.md.
-- ============================================================================

insert into public.fee_service_config (id, active, service_charge, bkash_number, nagad_number)
values (1, false, 20, null, null)
on conflict (id) do nothing;
