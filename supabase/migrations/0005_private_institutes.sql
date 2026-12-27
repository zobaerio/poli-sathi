-- ============================================================================
-- পলি সাথী — 0005_private_institutes.sql
-- 30 verified private (BTEB-affiliated) polytechnic institutes with official
-- websites, so their notices auto-arrive like BTEB/government notices.
--
-- Sources (2026-12-27): BTEB-affiliated private engineering institute list
-- (Bangladesh Technical Education Board affiliated institutions), cross-
-- checked against each institute's own official website (name, district and
-- BTEB diploma programme stated on the site). Every website below was
-- fetched politely with curl on 2026-12-27 and resolved: 26 returned
-- HTTP 200 with the institute's own homepage title; 4 (National Institute
-- of Engineering and Technology, Bangladesh Polytechnic Institute Rajshahi,
-- Advocate Md. Hamidul Islam Technical and Engineering Institute, Rumdo
-- Polytechnic Institute) resolve and respond but sit behind a bot-check /
-- WAF interstitial for automated clients — their identity and district were
-- verified from the official site's indexed content (crawled within days),
-- and the collector will honestly report them unreachable until the WAF
-- lets it through. Institutes whose sites did not respond at all from the
-- server (empty reply / timeout on every https/http/www variant) were NOT
-- added, even when listed by BTEB.
--
-- IDs are deterministic UUIDv5 (namespace DNS, name
-- 'poli-sathi-private:<name_en>|<district>') so re-running is idempotent.
-- All rows start collector_status='pending' until the collector's first
-- check; approved=true so the hourly collector includes them immediately.
--
-- Also recomputes dedupe_key for existing institute notices: the collector
-- now keys institute notices by institute + link (not link alone), so the
-- same BTEB PDF reposted by several institutes no longer collides, and
-- already-collected rows must move to the new key to avoid one-time
-- duplicates on the next run.
-- ============================================================================

insert into public.institutes (
  id, name_bn, name_en, district, division, type, website, notice_url,
  phone, email, address, departments, verified_at, source,
  collector_status, last_checked_at, approved
) values
  ('4812aebf-012b-5217-9300-e22a3e65dc9f', 'ড্যাফোডিল পলিটেকনিক ইনস্টিটিউট', 'Daffodil Polytechnic Institute', 'ঢাকা', 'ঢাকা', 'private', 'https://dpi.ac', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('2d0bc239-20cb-5d47-83df-2faf02d3a77a', 'মিরপুর পলিটেকনিক ইনস্টিটিউট', 'Mirpur Polytechnic Institute', 'ঢাকা', 'ঢাকা', 'private', 'https://mpi.com.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('a61ed1a5-5606-547b-8bdc-85f8428cb850', 'ন্যাশনাল পলিটেকনিক ইনস্টিটিউট', 'National Polytechnic Institute', 'ঢাকা', 'ঢাকা', 'private', 'https://npi.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('473a6ce0-7656-58a7-b4f1-8abb7c06fb3e', 'সাইক ইনস্টিটিউট অব ম্যানেজমেন্ট অ্যান্ড টেকনোলজি', 'Saic Institute of Management and Technology', 'ঢাকা', 'ঢাকা', 'private', 'https://simt.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('959f3aa0-2ede-5b33-a044-06521cca42d6', 'ইউসেপ ইনস্টিটিউট অব সায়েন্স অ্যান্ড টেকনোলজি', 'UCEP Institute of Science and Technology', 'ঢাকা', 'ঢাকা', 'private', 'https://uist.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('2d97f7ee-ddca-5bdd-8ae6-b23eb3f4d471', 'ড্যাফোডিল টেকনিক্যাল ইনস্টিটিউট', 'Daffodil Technical Institute', 'ঢাকা', 'ঢাকা', 'private', 'https://dti.ac', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('b20f4c23-32c4-51f4-a97c-e550b6a04a6d', 'শহীদ এস এ মেমোরিয়াল পলিটেকনিক ইনস্টিটিউট', 'Shahid S A Memorial Polytechnic Institute', 'ঢাকা', 'ঢাকা', 'private', 'https://sampi.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('63bf90cf-0e06-5372-9356-29bc1e652343', 'মাউটস ইনস্টিটিউট অব টেকনোলজি', 'MAWTS Institute of Technology', 'ঢাকা', 'ঢাকা', 'private', 'https://mawts.org', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('9c9c8a35-c837-5eb5-bf94-27bcbfeb3638', 'বিজিআইএফটি ইনস্টিটিউট অব সায়েন্স অ্যান্ড টেকনোলজি', 'BGIFT Institute of Science and Technology', 'গাজীপুর', 'ঢাকা', 'private', 'https://bistpolytechnic.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('9ee3210a-830d-5a0c-908b-142717fc6711', 'ন্যাশনাল ইনস্টিটিউট অব ইঞ্জিনিয়ারিং অ্যান্ড টেকনোলজি', 'National Institute of Engineering and Technology', 'নারায়ণগঞ্জ', 'ঢাকা', 'private', 'https://niet.ac.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('2204a697-abfd-5fff-a7d4-6e3311aef7e8', 'ইনফ্রা পলিটেকনিক ইনস্টিটিউট', 'Infra Polytechnic Institute', 'বরিশাল', 'বরিশাল', 'private', 'https://infra.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('e335b358-4a8a-5283-b150-a6699550fe7e', 'সিটি পলিটেকনিক ইনস্টিটিউট, খুলনা', 'City Polytechnic Institute Khulna', 'খুলনা', 'খুলনা', 'private', 'https://cpik.ac.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('2ff8e748-dac9-522a-94e0-44f6abb6a950', 'ম্যানগ্রোভ ইনস্টিটিউট অব সায়েন্স অ্যান্ড টেকনোলজি', 'Mangrove Institute of Science and Technology', 'খুলনা', 'খুলনা', 'private', 'https://mangrove.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('b0c64e44-997c-59b6-8330-7c56d1e0812f', 'নবজীবন পলিটেকনিক ইনস্টিটিউট', 'Nobojibon Polytechnic Institute', 'সাতক্ষীরা', 'খুলনা', 'private', 'https://nobojibonpi.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('ef53d862-de31-5a34-8578-b896405bc588', 'ন্যাশনাল ইনস্টিটিউট অব টেকনোলজি', 'National Institute of Technology', 'চট্টগ্রাম', 'চট্টগ্রাম', 'private', 'https://nitctg.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('a1b10a4d-49d7-5f96-bfa9-a430f7486854', 'এ কে খান ইউসেপ প্রাইভেট পলিটেকনিক ইনস্টিটিউট', 'A K Khan UCEP Private Polytechnic Institute', 'চট্টগ্রাম', 'চট্টগ্রাম', 'private', 'https://akkuppi.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('9590df0f-c91f-5038-9ebc-c7f668d5dd88', 'ড্যাফোডিল ইনস্টিটিউট অব আইটি', 'Daffodil Institute of IT', 'চট্টগ্রাম', 'চট্টগ্রাম', 'private', 'https://diitctg.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('e6b0f8dc-8d3d-5d81-8ea8-f8f5bcbfd9ff', 'কমপ্যাক্ট পলিটেকনিক ইনস্টিটিউট', 'Compact Polytechnic Institute', 'ফেনী', 'চট্টগ্রাম', 'private', 'https://cpifeni.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('6c5d8111-6a0d-5e8d-94ac-97575d59a48b', 'সিসিএন পলিটেকনিক ইনস্টিটিউট', 'CCN Polytechnic Institute', 'কুমিল্লা', 'চট্টগ্রাম', 'private', 'https://ccnpolytechnic.ac', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('0759b2ce-cb07-5d41-9538-da14a59a3889', 'কক্সবাজার মডেল পলিটেকনিক ইনস্টিটিউট', 'Cox''s Bazar Model Polytechnic Institute', 'কক্সবাজার', 'চট্টগ্রাম', 'private', 'https://www.cmpi.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('155dc036-ec83-5386-8934-0b47f3e3acc2', 'সাইক পলিটেকনিক ইনস্টিটিউট', 'Saic Polytechnic Institute', 'বগুড়া', 'রাজশাহী', 'private', 'https://saicpoly.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('afcc9a7b-22ea-5dff-98a1-cf1f0de95d54', 'টিএমএসএস পলিটেকনিক ইনস্টিটিউট, নাটোর', 'TMSS Polytechnic Institute Natore', 'নাটোর', 'রাজশাহী', 'private', 'https://tpinatore.com', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('e6fe99f2-a6ff-524b-94bf-23f0a488ef8b', 'বাংলাদেশ পলিটেকনিক ইনস্টিটিউট', 'Bangladesh Polytechnic Institute', 'রাজশাহী', 'রাজশাহী', 'private', 'https://bpi.ac.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('5c2b09c6-03f8-5c66-aa46-e3dd24a408ad', 'হেডওয়ে ইঞ্জিনিয়ারিং ইনস্টিটিউট', 'Headway Engineering Institute', 'সিলেট', 'সিলেট', 'private', 'https://headway.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('8200b262-158c-525e-a0f5-122211684e98', 'ইনস্টিটিউট অব ইঞ্জিনিয়ারিং অ্যান্ড টেকনোলজি', 'Institute of Engineering and Technology', 'রংপুর', 'রংপুর', 'private', 'https://ietrangpur.com', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('aa1b16b3-a8d8-501a-9de2-a50e30cc42d6', 'রংপুর আইডিয়াল ইনস্টিটিউট অব টেকনোলজি', 'Rangpur Ideal Institute of Technology', 'রংপুর', 'রংপুর', 'private', 'https://riitpolybd.com', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('44a9f553-8cef-57b3-95ea-8a989e5700e7', 'ইমেজ পলিটেকনিক ইনস্টিটিউট', 'IMAGE Polytechnic Institute', 'রংপুর', 'রংপুর', 'private', 'https://image.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('86d7d206-cdf5-56ca-8bf4-e23330de0712', 'অ্যাডভোকেট মো. হামিদুল ইসলাম টেকনিক্যাল অ্যান্ড ইঞ্জিনিয়ারিং ইনস্টিটিউট', 'Advocate Md. Hamidul Islam Technical and Engineering Institute', 'দিনাজপুর', 'রংপুর', 'private', 'https://ahiteipolytechnic.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('6ed387be-d666-57b2-8f9f-6cb3238f6859', 'রামডো পলিটেকনিক ইনস্টিটিউট', 'Rumdo Polytechnic Institute', 'ময়মনসিংহ', 'ময়মনসিংহ', 'private', 'https://rumdopoly.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true),
  ('51b5450a-03f0-55d6-ac71-6c8c743a54c9', 'জসিম উদ্দিন পলিটেকনিক ইনস্টিটিউট', 'Jashim Uddin Polytechnic Institute', 'জামালপুর', 'ময়মনসিংহ', 'private', 'https://jashimuddinpoly.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'BTEB-affiliated private institute; official website verified 2026-12-27', 'pending', null, true)
on conflict (id) do update set
  name_bn = excluded.name_bn,
  name_en = excluded.name_en,
  district = excluded.district,
  division = excluded.division,
  type = excluded.type,
  website = coalesce(public.institutes.website, excluded.website),
  verified_at = excluded.verified_at,
  source = excluded.source,
  approved = true;

update public.official_notices
set dedupe_key = encode(
  digest(
    convert_to(
      'institute:' || institute_id::text || '|' || coalesce(pdf_url, url),
      'UTF8'
    ),
    'sha256'
  ),
  'hex'
)
where source = 'institute' and institute_id is not null;
