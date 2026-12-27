-- ============================================================================
-- পলি সাথী — 0002_seed_institutes.sql
-- 51 government polytechnic / survey institutes.
--
-- Verification (2026-12-27): names, districts and divisions checked against
-- the Directorate of Technical Education (DTE, techedu.gov.bd) official
-- institute list — the 49 institutes named in the Ministry of Education
-- renaming circular dated 11 May 2026 (names now carry 'সরকারি' /
-- 'Government'), plus Jashore Government Survey Institute and Rajshahi
-- Government Survey Institute.
--
-- Websites: from the same DTE official list, verified 2026-12-27 in the
-- earlier পলি সাথী build — 50 of 51 institutes have an official website.
-- Jashore Survey Institute has no website in the DTE list:
-- website null, collector_status='no_website'. All others start
-- collector_status='pending' until the collector's first check.
--
-- IDs are deterministic UUIDs identical to src/lib/seed-data.ts, so profile
-- institute_id references work the same in seed mode and database mode.
-- Idempotent: re-running updates the seeded fields, keeps other columns.
-- ============================================================================

insert into public.institutes (
  id, name_bn, name_en, district, division, type, website, notice_url,
  phone, email, address, departments, verified_at, source,
  collector_status, last_checked_at, approved
) values
  ('200e4e08-be34-5f36-9dbc-af61fd5d58f7', 'ঢাকা সরকারি পলিটেকনিক ইনস্টিটিউট', 'Dhaka Government Polytechnic Institute', 'ঢাকা', 'ঢাকা', 'government', 'https://dhaka.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('4e7d492e-067b-52cf-9f66-c7c6e1c87919', 'ঢাকা সরকারি মহিলা পলিটেকনিক ইনস্টিটিউট', 'Dhaka Government Mohila Polytechnic Institute', 'ঢাকা', 'ঢাকা', 'government', 'https://dmpi.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('2fcc4a33-3a70-56ad-83fa-b42dc53ef525', 'বাংলাদেশ সরকারি ইনস্টিটিউট অব গ্লাস এন্ড সিরামিকস', 'Bangladesh Government Institute of Glass and Ceramics', 'ঢাকা', 'ঢাকা', 'government', 'https://bigc.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('afb463a7-44c6-518b-8069-6a3bd0534715', 'সরকারি গ্রাফিক আর্টস ইনস্টিটিউট', 'Government Graphic Arts Institute', 'ঢাকা', 'ঢাকা', 'government', 'https://gai.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('365ecad1-5a44-523d-9164-2899f777aede', 'টাঙ্গাইল সরকারি পলিটেকনিক ইনস্টিটিউট', 'Tangail Government Polytechnic Institute', 'টাঙ্গাইল', 'ঢাকা', 'government', 'https://tangail.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('c154a09d-c71d-5aec-ad23-8274c6081b31', 'ফরিদপুর সরকারি পলিটেকনিক ইনস্টিটিউট', 'Faridpur Government Polytechnic Institute', 'ফরিদপুর', 'ঢাকা', 'government', 'https://polytechnic.faridpur.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('290699df-fc28-5e71-a764-082541983f34', 'নরসিংদী সরকারি পলিটেকনিক ইনস্টিটিউট', 'Narsingdi Government Polytechnic Institute', 'নরসিংদী', 'ঢাকা', 'government', 'https://npi.narsingdi.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('519bda81-c4fe-5c0f-950d-5180718153b5', 'মুন্সীগঞ্জ সরকারি পলিটেকনিক ইনস্টিটিউট', 'Munshiganj Government Polytechnic Institute', 'মুন্সীগঞ্জ', 'ঢাকা', 'government', 'https://munshiganj.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('7cadc552-1d13-5fb0-88aa-415999e9913d', 'কিশোরগঞ্জ সরকারি পলিটেকনিক ইনস্টিটিউট', 'Kishoreganj Government Polytechnic Institute', 'কিশোরগঞ্জ', 'ঢাকা', 'government', 'https://kishoreganj.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('3b461e14-92b1-52ef-8bda-7546ac6f969b', 'শরীয়তপুর সরকারি পলিটেকনিক ইনস্টিটিউট', 'Shariatpur Government Polytechnic Institute', 'শরীয়তপুর', 'ঢাকা', 'government', 'https://shariatpur.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('cdbf8569-2f1e-5f29-8bd0-8aabe2d6521d', 'গোপালগঞ্জ সরকারি পলিটেকনিক ইনস্টিটিউট', 'Gopalganj Government Polytechnic Institute', 'গোপালগঞ্জ', 'ঢাকা', 'government', 'https://gopalganj.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('b916f7ad-c9af-5118-bb9a-59dcad427fb2', 'ময়মনসিংহ সরকারি পলিটেকনিক ইনস্টিটিউট', 'Mymensingh Government Polytechnic Institute', 'ময়মনসিংহ', 'ময়মনসিংহ', 'government', 'https://mpi.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('3fcd7dc0-03e4-5175-99fe-d524f3bfba71', 'শেরপুর সরকারি পলিটেকনিক ইনস্টিটিউট', 'Sherpur Government Polytechnic Institute', 'শেরপুর', 'ময়মনসিংহ', 'government', 'https://sherpur.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('f99ae3ea-fd05-5a38-a2e2-5ae6268f1a3f', 'চট্টগ্রাম সরকারি পলিটেকনিক ইনস্টিটিউট', 'Chattogram Government Polytechnic Institute', 'চট্টগ্রাম', 'চট্টগ্রাম', 'government', 'https://chattogram.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('5a7d52af-343f-501e-bfc9-13cfadc573d4', 'চট্টগ্রাম সরকারি মহিলা পলিটেকনিক ইনস্টিটিউট', 'Chattogram Government Mohila Polytechnic Institute', 'চট্টগ্রাম', 'চট্টগ্রাম', 'government', 'https://cmpi.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('01db7582-9540-5aa5-a9a6-62acf48d288b', 'বাংলাদেশ সুইডেন সরকারি পলিটেকনিক ইনস্টিটিউট', 'Bangladesh Sweden Government Polytechnic Institute', 'রাঙ্গামাটি', 'চট্টগ্রাম', 'government', 'https://bspi.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('586a60bb-823d-53ae-b493-07e915b2a5d5', 'কক্সবাজার সরকারি পলিটেকনিক ইনস্টিটিউট', 'Cox''s Bazar Government Polytechnic Institute', 'কক্সবাজার', 'চট্টগ্রাম', 'government', 'https://coxsbazar.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('34888a89-a22b-5ad3-ab7b-3b5d1ff0f99f', 'কুমিল্লা সরকারি পলিটেকনিক ইনস্টিটিউট', 'Cumilla Government Polytechnic Institute', 'কুমিল্লা', 'চট্টগ্রাম', 'government', 'https://cumilla.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('ee329fef-1a59-56e3-a51d-73d941e0aef6', 'বাংলাদেশ সরকারি সার্ভে ইনস্টিটিউট, কুমিল্লা', 'Bangladesh Government Survey Institute, Cumilla', 'কুমিল্লা', 'চট্টগ্রাম', 'government', 'https://bsi.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('2b423ddf-b77c-5cdd-817e-e54a552f1a7e', 'ফেনী সরকারি পলিটেকনিক ইনস্টিটিউট', 'Feni Government Polytechnic Institute', 'ফেনী', 'চট্টগ্রাম', 'government', 'https://feni.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('90bf5954-3d81-51d1-a779-3f35e387f7fc', 'ফেনী সরকারি কম্পিউটার ইনস্টিটিউট', 'Feni Government Computer Institute', 'ফেনী', 'চট্টগ্রাম', 'government', 'https://fci.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('05fbfa65-d44c-55e8-896f-0c0d734030fb', 'লক্ষ্মীপুর সরকারি পলিটেকনিক ইনস্টিটিউট', 'Lakshmipur Government Polytechnic Institute', 'লক্ষ্মীপুর', 'চট্টগ্রাম', 'government', 'https://lpi.edu.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('937926dd-86a1-5294-bd21-68390ed4261b', 'চাঁদপুর সরকারি পলিটেকনিক ইনস্টিটিউট', 'Chandpur Government Polytechnic Institute', 'চাঁদপুর', 'চট্টগ্রাম', 'government', 'https://chandpur.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('11c5c22c-b473-5171-aa24-5797f789f863', 'ব্রাহ্মণবাড়িয়া সরকারি পলিটেকনিক ইনস্টিটিউট', 'Brahmanbaria Government Polytechnic Institute', 'ব্রাহ্মণবাড়িয়া', 'চট্টগ্রাম', 'government', 'https://brahmanbaria.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('47c0e6b0-a879-5683-80ef-50cd0b2b7eb0', 'সিলেট সরকারি পলিটেকনিক ইনস্টিটিউট', 'Sylhet Government Polytechnic Institute', 'সিলেট', 'সিলেট', 'government', 'https://sylhet.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('6c1e12a0-012a-581e-b749-0e87ede48f2b', 'হবিগঞ্জ সরকারি পলিটেকনিক ইনস্টিটিউট', 'Habiganj Government Polytechnic Institute', 'হবিগঞ্জ', 'সিলেট', 'government', 'https://habiganj.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('abc1235d-5c9b-53cc-9314-d56faffed579', 'মৌলভীবাজার সরকারি পলিটেকনিক ইনস্টিটিউট', 'Moulvibazar Government Polytechnic Institute', 'মৌলভীবাজার', 'সিলেট', 'government', 'https://mpi.moulvibazar.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('ae4cc621-a813-5963-9187-8427c40d9aca', 'রংপুর সরকারি পলিটেকনিক ইনস্টিটিউট', 'Rangpur Government Polytechnic Institute', 'রংপুর', 'রংপুর', 'government', 'https://rangpur.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('03593094-b3e0-5606-9ae2-d1cf1eea8e94', 'দিনাজপুর সরকারি পলিটেকনিক ইনস্টিটিউট', 'Dinajpur Government Polytechnic Institute', 'দিনাজপুর', 'রংপুর', 'government', 'https://dinajpur.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('11a210bc-afbd-5474-82f3-ae1090595f4c', 'কুড়িগ্রাম সরকারি পলিটেকনিক ইনস্টিটিউট', 'Kurigram Government Polytechnic Institute', 'কুড়িগ্রাম', 'রংপুর', 'government', 'https://kurigram.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('9d37892d-44ca-5632-bb65-7bc00be33904', 'ঠাকুরগাঁও সরকারি পলিটেকনিক ইনস্টিটিউট', 'Thakurgaon Government Polytechnic Institute', 'ঠাকুরগাঁও', 'রংপুর', 'government', 'https://thakurgaon.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('e903b238-efbe-584b-8dd8-090b61eee49e', 'রাজশাহী সরকারি পলিটেকনিক ইনস্টিটিউট', 'Rajshahi Government Polytechnic Institute', 'রাজশাহী', 'রাজশাহী', 'government', 'https://rajshahi.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('8b8e7443-e76a-5055-8ac4-6b94b0e8964b', 'রাজশাহী সরকারি মহিলা পলিটেকনিক ইনস্টিটিউট', 'Rajshahi Government Mohila Polytechnic Institute', 'রাজশাহী', 'রাজশাহী', 'government', 'https://rmpi.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('a9d3ccb0-d6b3-5374-bfd8-85cbd55ea490', 'বগুড়া সরকারি পলিটেকনিক ইনস্টিটিউট', 'Bogura Government Polytechnic Institute', 'বগুড়া', 'রাজশাহী', 'government', 'https://bogura.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('3258d797-ebd8-5ec8-be5d-1bb846bb4490', 'পাবনা সরকারি পলিটেকনিক ইনস্টিটিউট', 'Pabna Government Polytechnic Institute', 'পাবনা', 'রাজশাহী', 'government', 'https://pabna.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('eb550c1b-72bd-509e-ab24-f1598f2b246c', 'সিরাজগঞ্জ সরকারি পলিটেকনিক ইনস্টিটিউট', 'Sirajganj Government Polytechnic Institute', 'সিরাজগঞ্জ', 'রাজশাহী', 'government', 'https://sirajganj.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('a88ea6ca-c5fb-5398-8d9a-6bbb7fee5de6', 'নওগাঁ সরকারি পলিটেকনিক ইনস্টিটিউট', 'Naogaon Government Polytechnic Institute', 'নওগাঁ', 'রাজশাহী', 'government', 'https://naogaonpoly.naogaon.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('fd841390-7c8f-56cc-a535-0dbcb2d2b969', 'চাঁপাইনবাবগঞ্জ সরকারি পলিটেকনিক ইনস্টিটিউট', 'Chapainawabganj Government Polytechnic Institute', 'চাঁপাইনবাবগঞ্জ', 'রাজশাহী', 'government', 'https://cnpi.chapainawabganj.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('73f46630-3c5c-5f32-83ba-46499d2a7180', 'রাজশাহী সরকারি সার্ভে ইনস্টিটিউট', 'Rajshahi Government Survey Institute', 'রাজশাহী', 'রাজশাহী', 'government', 'https://esi.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('08739eae-a8f9-5976-8661-4af01b9f9086', 'খুলনা সরকারি পলিটেকনিক ইনস্টিটিউট', 'Khulna Government Polytechnic Institute', 'খুলনা', 'খুলনা', 'government', 'https://khulna.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('55f886b7-cd39-5021-9d7d-af45951157c6', 'খুলনা সরকারি মহিলা পলিটেকনিক ইনস্টিটিউট', 'Khulna Government Mohila Polytechnic Institute', 'খুলনা', 'খুলনা', 'government', 'https://kmpi.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('c46618a4-e0f3-5b1c-8fb5-1298f9e00229', 'যশোর সরকারি পলিটেকনিক ইনস্টিটিউট', 'Jashore Government Polytechnic Institute', 'যশোর', 'খুলনা', 'government', 'https://polytechnic.jessore.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('2e2c795c-7a08-58ed-81f4-140cc18a0daa', 'কুষ্টিয়া সরকারি পলিটেকনিক ইনস্টিটিউট', 'Kushtia Government Polytechnic Institute', 'কুষ্টিয়া', 'খুলনা', 'government', 'https://kushtia.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('c8d97d88-01b1-5332-9d36-51f5ad19523f', 'সাতক্ষীরা সরকারি পলিটেকনিক ইনস্টিটিউট', 'Satkhira Government Polytechnic Institute', 'সাতক্ষীরা', 'খুলনা', 'government', 'https://polytechnic.satkhira.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('1b6ecef7-9b3f-5706-b4c9-14cdba634247', 'ঝিনাইদহ সরকারি পলিটেকনিক ইনস্টিটিউট', 'Jhenaidah Government Polytechnic Institute', 'ঝিনাইদহ', 'খুলনা', 'government', 'https://jhenaidah.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('fb1e2358-a38f-5c46-b63c-61f218fa5f24', 'মাগুরা সরকারি পলিটেকনিক ইনস্টিটিউট', 'Magura Government Polytechnic Institute', 'মাগুরা', 'খুলনা', 'government', 'https://magura.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('2c86460b-a2a1-5dfa-9bb5-d715c44ef7cc', 'যশোর সরকারি সার্ভে ইনস্টিটিউট', 'Jashore Government Survey Institute', 'যশোর', 'খুলনা', 'government', null, null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'no_website', null, true),
  ('fad074c8-9bee-56db-9d6a-58404bdd7aae', 'বরিশাল সরকারি পলিটেকনিক ইনস্টিটিউট', 'Barishal Government Polytechnic Institute', 'বরিশাল', 'বরিশাল', 'government', 'https://barishalpoly.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('0df608a0-99d5-5db8-b1a7-d15c7705235e', 'পটুয়াখালী সরকারি পলিটেকনিক ইনস্টিটিউট', 'Patuakhali Government Polytechnic Institute', 'পটুয়াখালী', 'বরিশাল', 'government', 'https://patuakhali.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('a00aa25b-468e-556d-86e9-017f39f9a784', 'ভোলা সরকারি পলিটেকনিক ইনস্টিটিউট', 'Bhola Government Polytechnic Institute', 'ভোলা', 'বরিশাল', 'government', 'https://bhola.polytech.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true),
  ('dc4fb63d-3d8f-53ef-ae6a-70ab6b4764ae', 'বরগুনা সরকারি পলিটেকনিক ইনস্টিটিউট', 'Barguna Government Polytechnic Institute', 'বরগুনা', 'বরিশাল', 'government', 'https://polytechnic.barguna.gov.bd', null, null, null, null, '{}', date '2026-12-27', 'DTE official institute list', 'pending', null, true)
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
