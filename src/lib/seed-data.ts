// পলি সাথী — static seed content.
// Used when the database is empty/unconfigured, and as the seed source for
// supabase/migrations/0002_seed_institutes.sql (generated from the same data,
// including identical deterministic institute UUIDs).
//
// Honesty rules applied here:
//  * No invented notices, fees, dates or statistics.
//  * Institute names/districts/divisions verified 2026-12-27 against the DTE
//    official institute list (49 institutes in the Ministry renaming circular
//    of 11 May 2026 + Jashore & Rajshahi Government Survey Institutes = 51).
//  * Institute websites come from the same DTE official list (50 of 51);
//    Jashore Survey Institute has no website in the DTE list
//    (null + 'no_website'). collector_status starts 'pending' until the
//    collector's first check.
//  * Every info topic carries an official source label + URL + verified date.
//  * The admission math-GPA condition is flagged as conflicting across
//    sources; students are directed to the current admission circular.
import type { Institute } from "./types";

export type Department = {
  slug: string; name_bn: string; name_en: string; icon: string;
  description_bn: string; job_fields_bn: string;
};
export type InfoTopic = {
  slug: string; title_bn: string; category: string; icon: string;
  body_bn: string[]; source_label: string; source_url: string; verified_at: string;
};
export type Faq = { question_bn: string; answer_bn: string };
export type GlossaryTerm = { term_bn: string; meaning_bn: string };
export type Checklist = {
  key: string; title_bn: string; icon: string;
  items: { key: string; label_bn: string }[];
};
export type EmergencyNumber = {
  label_bn: string; number: string; icon: string; note_bn: string;
};
export type OfficialLink = { label_bn: string; url: string; icon: string };

export const SEED_VERIFIED_AT = "2026-12-27";

export const INSTITUTES: Institute[] = [
  {
    "id": "200e4e08-be34-5f36-9dbc-af61fd5d58f7",
    "name_bn": "ঢাকা সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Dhaka Government Polytechnic Institute",
    "district": "ঢাকা",
    "division": "ঢাকা",
    "type": "government",
    "website": "https://dhaka.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "4e7d492e-067b-52cf-9f66-c7c6e1c87919",
    "name_bn": "ঢাকা সরকারি মহিলা পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Dhaka Government Mohila Polytechnic Institute",
    "district": "ঢাকা",
    "division": "ঢাকা",
    "type": "government",
    "website": "https://dmpi.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "2fcc4a33-3a70-56ad-83fa-b42dc53ef525",
    "name_bn": "বাংলাদেশ সরকারি ইনস্টিটিউট অব গ্লাস এন্ড সিরামিকস",
    "name_en": "Bangladesh Government Institute of Glass and Ceramics",
    "district": "ঢাকা",
    "division": "ঢাকা",
    "type": "government",
    "website": "https://bigc.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "afb463a7-44c6-518b-8069-6a3bd0534715",
    "name_bn": "সরকারি গ্রাফিক আর্টস ইনস্টিটিউট",
    "name_en": "Government Graphic Arts Institute",
    "district": "ঢাকা",
    "division": "ঢাকা",
    "type": "government",
    "website": "https://gai.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "365ecad1-5a44-523d-9164-2899f777aede",
    "name_bn": "টাঙ্গাইল সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Tangail Government Polytechnic Institute",
    "district": "টাঙ্গাইল",
    "division": "ঢাকা",
    "type": "government",
    "website": "https://tangail.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "c154a09d-c71d-5aec-ad23-8274c6081b31",
    "name_bn": "ফরিদপুর সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Faridpur Government Polytechnic Institute",
    "district": "ফরিদপুর",
    "division": "ঢাকা",
    "type": "government",
    "website": "https://polytechnic.faridpur.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "290699df-fc28-5e71-a764-082541983f34",
    "name_bn": "নরসিংদী সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Narsingdi Government Polytechnic Institute",
    "district": "নরসিংদী",
    "division": "ঢাকা",
    "type": "government",
    "website": "https://npi.narsingdi.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "519bda81-c4fe-5c0f-950d-5180718153b5",
    "name_bn": "মুন্সীগঞ্জ সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Munshiganj Government Polytechnic Institute",
    "district": "মুন্সীগঞ্জ",
    "division": "ঢাকা",
    "type": "government",
    "website": "https://munshiganj.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "7cadc552-1d13-5fb0-88aa-415999e9913d",
    "name_bn": "কিশোরগঞ্জ সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Kishoreganj Government Polytechnic Institute",
    "district": "কিশোরগঞ্জ",
    "division": "ঢাকা",
    "type": "government",
    "website": "https://kishoreganj.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "3b461e14-92b1-52ef-8bda-7546ac6f969b",
    "name_bn": "শরীয়তপুর সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Shariatpur Government Polytechnic Institute",
    "district": "শরীয়তপুর",
    "division": "ঢাকা",
    "type": "government",
    "website": "https://shariatpur.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "cdbf8569-2f1e-5f29-8bd0-8aabe2d6521d",
    "name_bn": "গোপালগঞ্জ সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Gopalganj Government Polytechnic Institute",
    "district": "গোপালগঞ্জ",
    "division": "ঢাকা",
    "type": "government",
    "website": "https://gopalganj.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "b916f7ad-c9af-5118-bb9a-59dcad427fb2",
    "name_bn": "ময়মনসিংহ সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Mymensingh Government Polytechnic Institute",
    "district": "ময়মনসিংহ",
    "division": "ময়মনসিংহ",
    "type": "government",
    "website": "https://mpi.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "3fcd7dc0-03e4-5175-99fe-d524f3bfba71",
    "name_bn": "শেরপুর সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Sherpur Government Polytechnic Institute",
    "district": "শেরপুর",
    "division": "ময়মনসিংহ",
    "type": "government",
    "website": "https://sherpur.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "f99ae3ea-fd05-5a38-a2e2-5ae6268f1a3f",
    "name_bn": "চট্টগ্রাম সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Chattogram Government Polytechnic Institute",
    "district": "চট্টগ্রাম",
    "division": "চট্টগ্রাম",
    "type": "government",
    "website": "https://chattogram.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "5a7d52af-343f-501e-bfc9-13cfadc573d4",
    "name_bn": "চট্টগ্রাম সরকারি মহিলা পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Chattogram Government Mohila Polytechnic Institute",
    "district": "চট্টগ্রাম",
    "division": "চট্টগ্রাম",
    "type": "government",
    "website": "https://cmpi.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "01db7582-9540-5aa5-a9a6-62acf48d288b",
    "name_bn": "বাংলাদেশ সুইডেন সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Bangladesh Sweden Government Polytechnic Institute",
    "district": "রাঙ্গামাটি",
    "division": "চট্টগ্রাম",
    "type": "government",
    "website": "https://bspi.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "586a60bb-823d-53ae-b493-07e915b2a5d5",
    "name_bn": "কক্সবাজার সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Cox's Bazar Government Polytechnic Institute",
    "district": "কক্সবাজার",
    "division": "চট্টগ্রাম",
    "type": "government",
    "website": "https://coxsbazar.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "34888a89-a22b-5ad3-ab7b-3b5d1ff0f99f",
    "name_bn": "কুমিল্লা সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Cumilla Government Polytechnic Institute",
    "district": "কুমিল্লা",
    "division": "চট্টগ্রাম",
    "type": "government",
    "website": "https://cumilla.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "ee329fef-1a59-56e3-a51d-73d941e0aef6",
    "name_bn": "বাংলাদেশ সরকারি সার্ভে ইনস্টিটিউট, কুমিল্লা",
    "name_en": "Bangladesh Government Survey Institute, Cumilla",
    "district": "কুমিল্লা",
    "division": "চট্টগ্রাম",
    "type": "government",
    "website": "https://bsi.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "2b423ddf-b77c-5cdd-817e-e54a552f1a7e",
    "name_bn": "ফেনী সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Feni Government Polytechnic Institute",
    "district": "ফেনী",
    "division": "চট্টগ্রাম",
    "type": "government",
    "website": "https://feni.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "90bf5954-3d81-51d1-a779-3f35e387f7fc",
    "name_bn": "ফেনী সরকারি কম্পিউটার ইনস্টিটিউট",
    "name_en": "Feni Government Computer Institute",
    "district": "ফেনী",
    "division": "চট্টগ্রাম",
    "type": "government",
    "website": "https://fci.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "05fbfa65-d44c-55e8-896f-0c0d734030fb",
    "name_bn": "লক্ষ্মীপুর সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Lakshmipur Government Polytechnic Institute",
    "district": "লক্ষ্মীপুর",
    "division": "চট্টগ্রাম",
    "type": "government",
    "website": "https://lpi.edu.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "937926dd-86a1-5294-bd21-68390ed4261b",
    "name_bn": "চাঁদপুর সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Chandpur Government Polytechnic Institute",
    "district": "চাঁদপুর",
    "division": "চট্টগ্রাম",
    "type": "government",
    "website": "https://chandpur.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "11c5c22c-b473-5171-aa24-5797f789f863",
    "name_bn": "ব্রাহ্মণবাড়িয়া সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Brahmanbaria Government Polytechnic Institute",
    "district": "ব্রাহ্মণবাড়িয়া",
    "division": "চট্টগ্রাম",
    "type": "government",
    "website": "https://brahmanbaria.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "47c0e6b0-a879-5683-80ef-50cd0b2b7eb0",
    "name_bn": "সিলেট সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Sylhet Government Polytechnic Institute",
    "district": "সিলেট",
    "division": "সিলেট",
    "type": "government",
    "website": "https://sylhet.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "6c1e12a0-012a-581e-b749-0e87ede48f2b",
    "name_bn": "হবিগঞ্জ সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Habiganj Government Polytechnic Institute",
    "district": "হবিগঞ্জ",
    "division": "সিলেট",
    "type": "government",
    "website": "https://habiganj.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "abc1235d-5c9b-53cc-9314-d56faffed579",
    "name_bn": "মৌলভীবাজার সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Moulvibazar Government Polytechnic Institute",
    "district": "মৌলভীবাজার",
    "division": "সিলেট",
    "type": "government",
    "website": "https://mpi.moulvibazar.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "ae4cc621-a813-5963-9187-8427c40d9aca",
    "name_bn": "রংপুর সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Rangpur Government Polytechnic Institute",
    "district": "রংপুর",
    "division": "রংপুর",
    "type": "government",
    "website": "https://rangpur.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "03593094-b3e0-5606-9ae2-d1cf1eea8e94",
    "name_bn": "দিনাজপুর সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Dinajpur Government Polytechnic Institute",
    "district": "দিনাজপুর",
    "division": "রংপুর",
    "type": "government",
    "website": "https://dinajpur.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "11a210bc-afbd-5474-82f3-ae1090595f4c",
    "name_bn": "কুড়িগ্রাম সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Kurigram Government Polytechnic Institute",
    "district": "কুড়িগ্রাম",
    "division": "রংপুর",
    "type": "government",
    "website": "https://kurigram.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "9d37892d-44ca-5632-bb65-7bc00be33904",
    "name_bn": "ঠাকুরগাঁও সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Thakurgaon Government Polytechnic Institute",
    "district": "ঠাকুরগাঁও",
    "division": "রংপুর",
    "type": "government",
    "website": "https://thakurgaon.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "e903b238-efbe-584b-8dd8-090b61eee49e",
    "name_bn": "রাজশাহী সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Rajshahi Government Polytechnic Institute",
    "district": "রাজশাহী",
    "division": "রাজশাহী",
    "type": "government",
    "website": "https://rajshahi.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "8b8e7443-e76a-5055-8ac4-6b94b0e8964b",
    "name_bn": "রাজশাহী সরকারি মহিলা পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Rajshahi Government Mohila Polytechnic Institute",
    "district": "রাজশাহী",
    "division": "রাজশাহী",
    "type": "government",
    "website": "https://rmpi.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "a9d3ccb0-d6b3-5374-bfd8-85cbd55ea490",
    "name_bn": "বগুড়া সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Bogura Government Polytechnic Institute",
    "district": "বগুড়া",
    "division": "রাজশাহী",
    "type": "government",
    "website": "https://bogura.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "3258d797-ebd8-5ec8-be5d-1bb846bb4490",
    "name_bn": "পাবনা সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Pabna Government Polytechnic Institute",
    "district": "পাবনা",
    "division": "রাজশাহী",
    "type": "government",
    "website": "https://pabna.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "eb550c1b-72bd-509e-ab24-f1598f2b246c",
    "name_bn": "সিরাজগঞ্জ সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Sirajganj Government Polytechnic Institute",
    "district": "সিরাজগঞ্জ",
    "division": "রাজশাহী",
    "type": "government",
    "website": "https://sirajganj.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "a88ea6ca-c5fb-5398-8d9a-6bbb7fee5de6",
    "name_bn": "নওগাঁ সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Naogaon Government Polytechnic Institute",
    "district": "নওগাঁ",
    "division": "রাজশাহী",
    "type": "government",
    "website": "https://naogaonpoly.naogaon.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "fd841390-7c8f-56cc-a535-0dbcb2d2b969",
    "name_bn": "চাঁপাইনবাবগঞ্জ সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Chapainawabganj Government Polytechnic Institute",
    "district": "চাঁপাইনবাবগঞ্জ",
    "division": "রাজশাহী",
    "type": "government",
    "website": "https://cnpi.chapainawabganj.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "73f46630-3c5c-5f32-83ba-46499d2a7180",
    "name_bn": "রাজশাহী সরকারি সার্ভে ইনস্টিটিউট",
    "name_en": "Rajshahi Government Survey Institute",
    "district": "রাজশাহী",
    "division": "রাজশাহী",
    "type": "government",
    "website": "https://esi.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "08739eae-a8f9-5976-8661-4af01b9f9086",
    "name_bn": "খুলনা সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Khulna Government Polytechnic Institute",
    "district": "খুলনা",
    "division": "খুলনা",
    "type": "government",
    "website": "https://khulna.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "55f886b7-cd39-5021-9d7d-af45951157c6",
    "name_bn": "খুলনা সরকারি মহিলা পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Khulna Government Mohila Polytechnic Institute",
    "district": "খুলনা",
    "division": "খুলনা",
    "type": "government",
    "website": "https://kmpi.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "c46618a4-e0f3-5b1c-8fb5-1298f9e00229",
    "name_bn": "যশোর সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Jashore Government Polytechnic Institute",
    "district": "যশোর",
    "division": "খুলনা",
    "type": "government",
    "website": "https://polytechnic.jessore.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "2e2c795c-7a08-58ed-81f4-140cc18a0daa",
    "name_bn": "কুষ্টিয়া সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Kushtia Government Polytechnic Institute",
    "district": "কুষ্টিয়া",
    "division": "খুলনা",
    "type": "government",
    "website": "https://kushtia.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "c8d97d88-01b1-5332-9d36-51f5ad19523f",
    "name_bn": "সাতক্ষীরা সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Satkhira Government Polytechnic Institute",
    "district": "সাতক্ষীরা",
    "division": "খুলনা",
    "type": "government",
    "website": "https://polytechnic.satkhira.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "1b6ecef7-9b3f-5706-b4c9-14cdba634247",
    "name_bn": "ঝিনাইদহ সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Jhenaidah Government Polytechnic Institute",
    "district": "ঝিনাইদহ",
    "division": "খুলনা",
    "type": "government",
    "website": "https://jhenaidah.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "fb1e2358-a38f-5c46-b63c-61f218fa5f24",
    "name_bn": "মাগুরা সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Magura Government Polytechnic Institute",
    "district": "মাগুরা",
    "division": "খুলনা",
    "type": "government",
    "website": "https://magura.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "2c86460b-a2a1-5dfa-9bb5-d715c44ef7cc",
    "name_bn": "যশোর সরকারি সার্ভে ইনস্টিটিউট",
    "name_en": "Jashore Government Survey Institute",
    "district": "যশোর",
    "division": "খুলনা",
    "type": "government",
    "website": null,
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "no_website",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "fad074c8-9bee-56db-9d6a-58404bdd7aae",
    "name_bn": "বরিশাল সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Barishal Government Polytechnic Institute",
    "district": "বরিশাল",
    "division": "বরিশাল",
    "type": "government",
    "website": "https://barishalpoly.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "0df608a0-99d5-5db8-b1a7-d15c7705235e",
    "name_bn": "পটুয়াখালী সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Patuakhali Government Polytechnic Institute",
    "district": "পটুয়াখালী",
    "division": "বরিশাল",
    "type": "government",
    "website": "https://patuakhali.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "a00aa25b-468e-556d-86e9-017f39f9a784",
    "name_bn": "ভোলা সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Bhola Government Polytechnic Institute",
    "district": "ভোলা",
    "division": "বরিশাল",
    "type": "government",
    "website": "https://bhola.polytech.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  },
  {
    "id": "dc4fb63d-3d8f-53ef-ae6a-70ab6b4764ae",
    "name_bn": "বরগুনা সরকারি পলিটেকনিক ইনস্টিটিউট",
    "name_en": "Barguna Government Polytechnic Institute",
    "district": "বরগুনা",
    "division": "বরিশাল",
    "type": "government",
    "website": "https://polytechnic.barguna.gov.bd",
    "notice_url": null,
    "phone": null,
    "email": null,
    "address": null,
    "departments": [],
    "verified_at": "2026-12-27",
    "source": "DTE official institute list",
    "collector_status": "pending",
    "last_checked_at": null,
    "approved": true
  }
];

// 34 diploma technologies. Which technologies run at which institute
// varies by institute/session — always confirm from the admission circular.
export const DEPARTMENTS: Department[] = [
  {
    "slug": "civil",
    "name_bn": "সিভিল টেকনোলজি",
    "name_en": "Civil Technology",
    "icon": "bridge",
    "description_bn": "ভবন, রাস্তা, সেতুসহ অবকাঠামো নির্মাণের নকশা পড়া, এস্টিমেট, সাইট সুপারভিশন ও সার্ভে কাজ শেখানো হয়। ডিপ্লোমা ইঞ্জিনিয়ারিংয়ের সবচেয়ে চাহিদাসম্পন্ন বিভাগগুলোর একটি।",
    "job_fields_bn": "নির্মাণ প্রতিষ্ঠান, রিয়েল এস্টেট, সরকারি প্রকৌশল দপ্তরে উপ-সহকারী প্রকৌশলী, কনসালট্যান্সি"
  },
  {
    "slug": "electrical",
    "name_bn": "ইলেকট্রিক্যাল টেকনোলজি",
    "name_en": "Electrical Technology",
    "icon": "bolt",
    "description_bn": "বিদ্যুৎ উৎপাদন, সঞ্চালন ও বিতরণ, মোটর-জেনারেটর, ওয়্যারিং ও ইন্ডাস্ট্রিয়াল কন্ট্রোল নিয়ে পড়াশোনা। পাওয়ার সেক্টর ও শিল্পকারখানায় ব্যাপক চাহিদা রয়েছে।",
    "job_fields_bn": "বিদ্যুৎ বিভাগ ও কোম্পানি, শিল্পকারখানা, সাবস্টেশন, ইলেকট্রিক্যাল রক্ষণাবেক্ষণ"
  },
  {
    "slug": "mechanical",
    "name_bn": "মেকানিক্যাল টেকনোলজি",
    "name_en": "Mechanical Technology",
    "icon": "gear",
    "description_bn": "মেশিন, ইঞ্জিন, ওয়ার্কশপ প্র্যাকটিস, থার্মোডাইনামিক্স ও ম্যানুফ্যাকচারিং প্রক্রিয়া শেখানো হয়। প্রায় সব শিল্পকারখানায় মেকানিক্যাল ডিপ্লোমাধারীর প্রয়োজন হয়।",
    "job_fields_bn": "শিল্পকারখানা, ওয়ার্কশপ, পাওয়ার প্ল্যান্ট, রক্ষণাবেক্ষণ বিভাগ"
  },
  {
    "slug": "computer",
    "name_bn": "কম্পিউটার সায়েন্স অ্যান্ড টেকনোলজি",
    "name_en": "Computer Science and Technology",
    "icon": "chip",
    "description_bn": "প্রোগ্রামিং, ডাটাবেস, নেটওয়ার্ক, ওয়েব ডেভেলপমেন্ট ও কম্পিউটার হার্ডওয়্যার নিয়ে পড়াশোনা। ফ্রিল্যান্সিং ও আইটি চাকরি দুটোতেই সুযোগ রয়েছে।",
    "job_fields_bn": "সফটওয়্যার/ওয়েব ডেভেলপমেন্ট, নেটওয়ার্ক সাপোর্ট, আইটি বিভাগ, ফ্রিল্যান্সিং"
  },
  {
    "slug": "electronics",
    "name_bn": "ইলেকট্রনিক্স টেকনোলজি",
    "name_en": "Electronics Technology",
    "icon": "chip",
    "description_bn": "ইলেকট্রনিক সার্কিট, মাইক্রোকন্ট্রোলার, কমিউনিকেশন সিস্টেম ও ইন্সট্রুমেন্ট নিয়ে কাজ শেখানো হয়।",
    "job_fields_bn": "ইলেকট্রনিক্স শিল্প, টেলিকম, সার্ভিসিং, অটোমেশন"
  },
  {
    "slug": "power",
    "name_bn": "পাওয়ার টেকনোলজি",
    "name_en": "Power Technology",
    "icon": "bolt",
    "description_bn": "পাওয়ার প্ল্যান্ট, বয়লার, টারবাইন ও বিদ্যুৎ উৎপাদন ব্যবস্থা পরিচালনা ও রক্ষণাবেক্ষণ শেখানো হয়।",
    "job_fields_bn": "পাওয়ার প্ল্যান্ট, শিল্পকারখানার ইউটিলিটি বিভাগ"
  },
  {
    "slug": "architecture",
    "name_bn": "আর্কিটেকচার টেকনোলজি",
    "name_en": "Architecture Technology",
    "icon": "building",
    "description_bn": "ভবনের নকশা, ড্রয়িং, মডেল তৈরি ও নির্মাণ-সংক্রান্ত ডকুমেন্টেশন শেখানো হয়। অটোক্যাডসহ ডিজাইন সফটওয়্যারের কাজ গুরুত্বপূর্ণ অংশ।",
    "job_fields_bn": "আর্কিটেকচার ফার্ম, রিয়েল এস্টেট, ড্রাফটিং/ডিজাইন অফিস"
  },
  {
    "slug": "chemical",
    "name_bn": "কেমিক্যাল টেকনোলজি",
    "name_en": "Chemical Technology",
    "icon": "flask",
    "description_bn": "রাসায়নিক প্রক্রিয়া, প্রসেস ইন্ডাস্ট্রি ও মান নিয়ন্ত্রণ নিয়ে পড়াশোনা। সার, সিমেন্ট, ওষুধসহ প্রসেস শিল্পে কাজের সুযোগ আছে।",
    "job_fields_bn": "কেমিক্যাল/প্রসেস ইন্ডাস্ট্রি, মান নিয়ন্ত্রণ ল্যাব"
  },
  {
    "slug": "food",
    "name_bn": "ফুড টেকনোলজি",
    "name_en": "Food Technology",
    "icon": "leaf",
    "description_bn": "খাদ্য প্রক্রিয়াজাতকরণ, সংরক্ষণ, প্যাকেজিং ও খাদ্যের মান পরীক্ষা শেখানো হয়।",
    "job_fields_bn": "খাদ্য প্রক্রিয়াজাত শিল্প, মান নিয়ন্ত্রণ, খাদ্য নিরাপত্তা"
  },
  {
    "slug": "environmental",
    "name_bn": "এনভায়রনমেন্টাল টেকনোলজি",
    "name_en": "Environmental Technology",
    "icon": "leaf",
    "description_bn": "পানি ও বর্জ্য ব্যবস্থাপনা, পরিবেশ দূষণ নিয়ন্ত্রণ ও পরিবেশগত মূল্যায়ন নিয়ে পড়াশোনা।",
    "job_fields_bn": "পরিবেশ-সংক্রান্ত প্রতিষ্ঠান, পানি শোধনাগার, এনজিও প্রকল্প"
  },
  {
    "slug": "automobile",
    "name_bn": "অটোমোবাইল টেকনোলজি",
    "name_en": "Automobile Technology",
    "icon": "gear",
    "description_bn": "গাড়ির ইঞ্জিন, ট্রান্সমিশন, ইলেকট্রিক্যাল সিস্টেম ও রক্ষণাবেক্ষণ শেখানো হয়।",
    "job_fields_bn": "অটোমোবাইল ওয়ার্কশপ, পরিবহন প্রতিষ্ঠান, গাড়ি সার্ভিস সেন্টার"
  },
  {
    "slug": "rac",
    "name_bn": "রেফ্রিজারেশন অ্যান্ড এয়ারকন্ডিশনিং",
    "name_en": "Refrigeration and Air Conditioning Technology",
    "icon": "gear",
    "description_bn": "ফ্রিজ, এসি ও কোল্ড স্টোরেজের ইনস্টলেশন, সার্ভিসিং ও রক্ষণাবেক্ষণ শেখানো হয়। নিজে ব্যবসা শুরুর সুযোগও রয়েছে।",
    "job_fields_bn": "এসি/ফ্রিজ সার্ভিসিং, কোল্ড স্টোরেজ, ভবনের HVAC রক্ষণাবেক্ষণ"
  },
  {
    "slug": "telecommunication",
    "name_bn": "টেলিকমিউনিকেশন টেকনোলজি",
    "name_en": "Telecommunication Technology",
    "icon": "globe",
    "description_bn": "মোবাইল নেটওয়ার্ক, অপটিক্যাল ফাইবার, রেডিও কমিউনিকেশন ও নেটওয়ার্ক সিস্টেম নিয়ে পড়াশোনা।",
    "job_fields_bn": "টেলিকম অপারেটর, আইএসপি, নেটওয়ার্ক সাপোর্ট"
  },
  {
    "slug": "surveying",
    "name_bn": "সার্ভেয়িং টেকনোলজি",
    "name_en": "Surveying Technology",
    "icon": "pin",
    "description_bn": "জমি জরিপ, টোটাল স্টেশন, জিপিএস ও মানচিত্র তৈরির কাজ শেখানো হয়। সরকারি-বেসরকারি উন্নয়ন প্রকল্পে সার্ভেয়ারের চাহিদা আছে।",
    "job_fields_bn": "ভূমি জরিপ, নির্মাণ প্রকল্প, সরকারি জরিপ দপ্তর"
  },
  {
    "slug": "textile",
    "name_bn": "টেক্সটাইল টেকনোলজি",
    "name_en": "Textile Technology",
    "icon": "spark",
    "description_bn": "সুতা, কাপড় বুনন, ডাইং-প্রিন্টিং ও গার্মেন্টস উৎপাদন প্রক্রিয়া শেখানো হয়। বাংলাদেশের প্রধান রপ্তানি শিল্পে কাজের বড় ক্ষেত্র।",
    "job_fields_bn": "টেক্সটাইল মিল, গার্মেন্টস কারখানা, ডাইং-ফিনিশিং বিভাগ"
  },
  {
    "slug": "garments",
    "name_bn": "গার্মেন্টস ডিজাইন অ্যান্ড প্যাটার্ন মেকিং",
    "name_en": "Garments Design and Pattern Making Technology",
    "icon": "pen",
    "description_bn": "পোশাকের ডিজাইন, প্যাটার্ন তৈরি, কাটিং ও গার্মেন্টস উৎপাদন ব্যবস্থাপনা শেখানো হয়।",
    "job_fields_bn": "গার্মেন্টস কারখানা, প্যাটার্ন/স্যাম্পল বিভাগ, বায়িং হাউস"
  },
  {
    "slug": "ceramic",
    "name_bn": "সিরামিক টেকনোলজি",
    "name_en": "Ceramic Technology",
    "icon": "flask",
    "description_bn": "সিরামিক পণ্য (টাইলস, স্যানিটারি ওয়্যার ইত্যাদি) উৎপাদন প্রক্রিয়া ও মান নিয়ন্ত্রণ শেখানো হয়।",
    "job_fields_bn": "সিরামিক/টাইলস শিল্প, মান নিয়ন্ত্রণ"
  },
  {
    "slug": "glass",
    "name_bn": "গ্লাস টেকনোলজি",
    "name_en": "Glass Technology",
    "icon": "flask",
    "description_bn": "কাচ উৎপাদন প্রক্রিয়া, কাচের গুণাগুণ পরীক্ষা ও শিল্প প্রয়োগ নিয়ে পড়াশোনা।",
    "job_fields_bn": "কাচ শিল্প, মান নিয়ন্ত্রণ ল্যাব"
  },
  {
    "slug": "graphic-design",
    "name_bn": "গ্রাফিক ডিজাইন টেকনোলজি",
    "name_en": "Graphic Design Technology",
    "icon": "pen",
    "description_bn": "প্রিন্ট ও ডিজিটাল মাধ্যমের জন্য ডিজাইন, লেআউট ও ডিজাইন সফটওয়্যারের কাজ শেখানো হয়।",
    "job_fields_bn": "ডিজাইন স্টুডিও, প্রিন্টিং প্রেস, বিজ্ঞাপনী সংস্থা, ফ্রিল্যান্সিং"
  },
  {
    "slug": "printing",
    "name_bn": "প্রিন্টিং টেকনোলজি",
    "name_en": "Printing Technology",
    "icon": "book",
    "description_bn": "ছাপাখানার প্রক্রিয়া, প্রিন্টিং মেশিন পরিচালনা ও প্রিন্ট মান নিয়ন্ত্রণ শেখানো হয়।",
    "job_fields_bn": "প্রিন্টিং প্রেস, প্যাকেজিং শিল্প"
  },
  {
    "slug": "electromedical",
    "name_bn": "ইলেক্ট্রো-মেডিকেল টেকনোলজি",
    "name_en": "Electro-Medical Technology",
    "icon": "heart",
    "description_bn": "হাসপাতালের চিকিৎসা যন্ত্রপাতির ইনস্টলেশন, রক্ষণাবেক্ষণ ও মেরামত শেখানো হয়।",
    "job_fields_bn": "হাসপাতাল, মেডিকেল যন্ত্রপাতি সরবরাহকারী প্রতিষ্ঠান"
  },
  {
    "slug": "mechatronics",
    "name_bn": "মেকাট্রনিক্স টেকনোলজি",
    "name_en": "Mechatronics Technology",
    "icon": "gear",
    "description_bn": "মেকানিক্যাল, ইলেকট্রনিক্স ও কম্পিউটার নিয়ন্ত্রণের সমন্বয়ে অটোমেশন ও রোবোটিক্সের ভিত্তি শেখানো হয়।",
    "job_fields_bn": "অটোমেশন শিল্প, সিএনসি/রোবোটিক সিস্টেম রক্ষণাবেক্ষণ"
  },
  {
    "slug": "instrumentation",
    "name_bn": "ইন্সট্রুমেন্টেশন অ্যান্ড প্রসেস কন্ট্রোল",
    "name_en": "Instrumentation and Process Control Technology",
    "icon": "calc",
    "description_bn": "শিল্পকারখানার পরিমাপ যন্ত্র, সেন্সর ও প্রসেস নিয়ন্ত্রণ ব্যবস্থা নিয়ে পড়াশোনা।",
    "job_fields_bn": "প্রসেস ইন্ডাস্ট্রি, পাওয়ার প্ল্যান্ট, অটোমেশন বিভাগ"
  },
  {
    "slug": "construction",
    "name_bn": "কনস্ট্রাকশন টেকনোলজি",
    "name_en": "Construction Technology",
    "icon": "building",
    "description_bn": "নির্মাণ কাজের ব্যবস্থাপনা, নির্মাণ পদ্ধতি ও সাইট পরিচালনা নিয়ে বিশেষায়িত পড়াশোনা।",
    "job_fields_bn": "নির্মাণ প্রতিষ্ঠান, সাইট সুপারভিশন"
  },
  {
    "slug": "mining",
    "name_bn": "মাইনিং অ্যান্ড মাইন সার্ভে টেকনোলজি",
    "name_en": "Mining and Mine Survey Technology",
    "icon": "pin",
    "description_bn": "খনি উত্তোলন পদ্ধতি ও খনি জরিপ নিয়ে পড়াশোনা।",
    "job_fields_bn": "খনি শিল্প, ভূতাত্ত্বিক জরিপ-সংক্রান্ত কাজ"
  },
  {
    "slug": "shipbuilding",
    "name_bn": "শিপবিল্ডিং টেকনোলজি",
    "name_en": "Shipbuilding Technology",
    "icon": "bridge",
    "description_bn": "জাহাজ ও নৌযান নির্মাণ, মেরামত ও ডকইয়ার্ডের কাজ শেখানো হয়।",
    "job_fields_bn": "শিপইয়ার্ড, ডকইয়ার্ড, নৌ-মেরামত প্রতিষ্ঠান"
  },
  {
    "slug": "marine",
    "name_bn": "মেরিন টেকনোলজি",
    "name_en": "Marine Technology",
    "icon": "globe",
    "description_bn": "জাহাজের ইঞ্জিন ও মেরিন সিস্টেম পরিচালনা ও রক্ষণাবেক্ষণ নিয়ে পড়াশোনা।",
    "job_fields_bn": "জাহাজ, মেরিন ওয়ার্কশপ, বন্দর-সংক্রান্ত প্রতিষ্ঠান"
  },
  {
    "slug": "aircraft",
    "name_bn": "এয়ারক্রাফট মেইনটেন্যান্স টেকনোলজি",
    "name_en": "Aircraft Maintenance Technology",
    "icon": "send",
    "description_bn": "বিমানের রক্ষণাবেক্ষণ ও মেরামতের প্রাথমিক-মধ্যম পর্যায়ের কাজ শেখানো হয়।",
    "job_fields_bn": "এয়ারলাইনস, বিমান রক্ষণাবেক্ষণ প্রতিষ্ঠান"
  },
  {
    "slug": "leather",
    "name_bn": "লেদার টেকনোলজি",
    "name_en": "Leather Technology",
    "icon": "spark",
    "description_bn": "চামড়া প্রক্রিয়াজাতকরণ (ট্যানারি) ও চামড়াজাত পণ্য উৎপাদন শেখানো হয়।",
    "job_fields_bn": "ট্যানারি, চামড়াজাত পণ্য শিল্প"
  },
  {
    "slug": "footwear",
    "name_bn": "ফুটওয়্যার টেকনোলজি",
    "name_en": "Footwear Technology",
    "icon": "spark",
    "description_bn": "জুতা ডিজাইন, প্যাটার্ন ও উৎপাদন প্রক্রিয়া শেখানো হয়।",
    "job_fields_bn": "জুতা উৎপাদন শিল্প, রপ্তানিমুখী কারখানা"
  },
  {
    "slug": "tourism",
    "name_bn": "ট্যুরিজম অ্যান্ড হসপিটালিটি ম্যানেজমেন্ট",
    "name_en": "Tourism and Hospitality Management",
    "icon": "globe",
    "description_bn": "হোটেল, রেস্টুরেন্ট ও পর্যটন সেবা ব্যবস্থাপনা নিয়ে পড়াশোনা।",
    "job_fields_bn": "হোটেল-রেস্টুরেন্ট, ট্রাভেল এজেন্সি, পর্যটন সেবা"
  },
  {
    "slug": "land-resource",
    "name_bn": "ল্যান্ড রিসোর্স সার্ভে অ্যান্ড এনভায়রনমেন্ট",
    "name_en": "Land Resource Survey and Environment Technology",
    "icon": "pin",
    "description_bn": "ভূমি সম্পদ জরিপ, জিআইএস ও পরিবেশগত তথ্য ব্যবস্থাপনা শেখানো হয়। সার্ভে ইনস্টিটিউটগুলোতে চালু রয়েছে।",
    "job_fields_bn": "ভূমি জরিপ, জিআইএস-সংক্রান্ত প্রকল্প, সরকারি দপ্তর"
  },
  {
    "slug": "interior",
    "name_bn": "আর্কিটেকচার অ্যান্ড ইন্টেরিয়র ডিজাইন",
    "name_en": "Architecture and Interior Design Technology",
    "icon": "building",
    "description_bn": "ভবনের অভ্যন্তরীণ নকশা, স্পেস প্ল্যানিং ও ইন্টেরিয়র ড্রয়িং শেখানো হয়।",
    "job_fields_bn": "ইন্টেরিয়র ডিজাইন ফার্ম, রিয়েল এস্টেট, ড্রাফটিং"
  },
  {
    "slug": "geoinformatics",
    "name_bn": "জিওইনফরমেটিক্স টেকনোলজি",
    "name_en": "Geoinformatics Technology",
    "icon": "pin",
    "description_bn": "জিপিএস, জিআইএস, রিমোট সেন্সিং ও ডিজিটাল মানচিত্রায়ন নিয়ে নতুন প্রযুক্তি। সার্ভে ইনস্টিটিউটে চালু হচ্ছে।",
    "job_fields_bn": "জিআইএস/মানচিত্রায়ন প্রকল্প, ভূমি তথ্য ব্যবস্থাপনা"
  }
];

export const INFO_TOPICS: InfoTopic[] = [
  {
    "slug": "diploma-ki",
    "title_bn": "ডিপ্লোমা ইন ইঞ্জিনিয়ারিং কী?",
    "category": "ভর্তি",
    "icon": "cap",
    "body_bn": [
      "ডিপ্লোমা ইন ইঞ্জিনিয়ারিং হলো এসএসসির পর ৪ বছর মেয়াদি কারিগরি শিক্ষাক্রম, যা বাংলাদেশ কারিগরি শিক্ষা বোর্ডের (BTEB) অধীনে সরকারি ও বেসরকারি পলিটেকনিক ইনস্টিটিউটে পড়ানো হয়। মোট ৮টি সেমিস্টার থাকে।",
      "পাস করার পর শিক্ষার্থীরা উপ-সহকারী প্রকৌশলী পর্যায়ের চাকরিতে আবেদন করতে পারে এবং চাইলে DUETসহ বিভিন্ন বিশ্ববিদ্যালয়ে বিএসসি ইঞ্জিনিয়ারিংয়ে ভর্তির সুযোগ পায়।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "admission-eligibility",
    "title_bn": "ভর্তির যোগ্যতা",
    "category": "ভর্তি",
    "icon": "form",
    "body_bn": [
      "সরকারি পলিটেকনিকে ভর্তির জন্য সাধারণত এসএসসি বা সমমানের পরীক্ষায় উত্তীর্ণ হতে হয়। ন্যূনতম জিপিএসহ সব শর্ত প্রতি শিক্ষাবর্ষের ভর্তি বিজ্ঞপ্তিতে (সার্কুলার) নির্ধারণ করা হয় — তাই আবেদনের আগে চলতি বছরের সার্কুলার অবশ্যই দেখে নিতে হবে।",
      "⚠️ গণিতে ন্যূনতম জিপিএর শর্ত নিয়ে বিভিন্ন সূত্রে ভিন্ন ভিন্ন তথ্য পাওয়া যায় (কোথাও গণিতে জিপিএ ২.০০সহ মোট ৩.০০, কোথাও অন্য শর্ত)। এই শর্ত বছরভেদে বদলাতে পারে, তাই কোনো তৃতীয় পক্ষের তথ্যের ওপর ভরসা না করে BTEB ভর্তি পোর্টালের চলতি সার্কুলারই চূড়ান্ত ধরে নিতে হবে।"
    ],
    "source_label": "BTEB ভর্তি পোর্টাল",
    "source_url": "https://btebadmission.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "admission-process",
    "title_bn": "ভর্তির আবেদন প্রক্রিয়া",
    "category": "ভর্তি",
    "icon": "send",
    "body_bn": [
      "সরকারি প্রতিষ্ঠানে ভর্তির আবেদন অনলাইনে BTEB ভর্তি পোর্টালের মাধ্যমে করা হয়। আবেদনের সময় এসএসসির রোল, রেজিস্ট্রেশন নম্বর, বোর্ড ও পাসের বছরসহ তথ্য দিতে হয় এবং পছন্দের প্রতিষ্ঠান/টেকনোলজির তালিকা (চয়েস) দিতে হয়।",
      "আবেদন ফি, সময়সীমা ও ভর্তি পরীক্ষা হবে কিনা — এসব প্রতি বছরের সার্কুলারে জানানো হয়। আবেদনের পর প্রবেশপত্র ও ফলাফলও একই পোর্টালে প্রকাশিত হয়।"
    ],
    "source_label": "BTEB ভর্তি পোর্টাল",
    "source_url": "https://btebadmission.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "admission-confirmation",
    "title_bn": "ভর্তি নিশ্চায়ন ও কাগজপত্র",
    "category": "ভর্তি",
    "icon": "check",
    "body_bn": [
      "মেধা তালিকায় নাম এলে নির্ধারিত সময়ের মধ্যে অনলাইনে ভর্তি নিশ্চায়ন (কনফার্মেশন) করতে হয়, নইলে আসন বাতিল হয়ে যেতে পারে। এরপর প্রতিষ্ঠানে গিয়ে মূল কাগজপত্র জমা দিয়ে ভর্তি সম্পন্ন করতে হয়।",
      "সাধারণত এসএসসির মূল নম্বরপত্র, প্রশংসাপত্রের কপি, জন্ম নিবন্ধন, ছবি ও অভিভাবকের পরিচয়পত্রের কপি লাগে — তবে প্রতিষ্ঠানভেদে তালিকা আলাদা হতে পারে, তাই নিজের প্রতিষ্ঠানের নোটিশ দেখে নেওয়া জরুরি।"
    ],
    "source_label": "BTEB ভর্তি পোর্টাল",
    "source_url": "https://btebadmission.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "shift-system",
    "title_bn": "শিফট ব্যবস্থা (১ম ও ২য় শিফট)",
    "category": "ভর্তি",
    "icon": "clock",
    "body_bn": [
      "অনেক সরকারি পলিটেকনিকে একই টেকনোলজিতে দুটি শিফটে ক্লাস হয় — ১ম শিফট সাধারণত সকালে এবং ২য় শিফট দুপুরের পর। ভর্তির সময়ই শিফট নির্ধারিত হয়ে যায়।",
      "দুই শিফটের পাঠ্যক্রম ও সনদের মান একই; পার্থক্য শুধু ক্লাসের সময়ে।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "semester-system",
    "title_bn": "সেমিস্টার ব্যবস্থা",
    "category": "পড়াশোনা",
    "icon": "calendar",
    "body_bn": [
      "ডিপ্লোমা শিক্ষাক্রমে প্রতি বছর দুটি সেমিস্টার থাকে, প্রতিটি প্রায় ৬ মাসের। মোট ৮ সেমিস্টারে কোর্স শেষ হয়। প্রতিটি সেমিস্টারের শেষে বোর্ডের পর্ব সমাপনী (ফাইনাল) পরীক্ষা হয়।",
      "সেমিস্টারের মাঝে ক্লাস টেস্ট, কুইজ, অ্যাসাইনমেন্ট ও প্র্যাকটিক্যাল মূল্যায়ন (ধারাবাহিক মূল্যায়ন) থাকে, যার নম্বর চূড়ান্ত ফলাফলে যোগ হয়।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "credit-system",
    "title_bn": "ক্রেডিট ব্যবস্থা",
    "category": "পড়াশোনা",
    "icon": "calc",
    "body_bn": [
      "প্রতিটি বিষয়ের একটি নির্দিষ্ট ক্রেডিট মান থাকে — তত্ত্বীয় ও ব্যবহারিক বিষয়ের ক্রেডিট আলাদা হতে পারে। সেমিস্টারের GPA হিসাব হয় ক্রেডিট দিয়ে ভারিত (weighted) গড়ে।",
      "অর্থাৎ বেশি ক্রেডিটের বিষয়ে ভালো গ্রেড পেলে GPA-তে তার প্রভাব বেশি পড়ে।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "gpa-cgpa",
    "title_bn": "GPA ও CGPA হিসাব",
    "category": "পরীক্ষা",
    "icon": "calc",
    "body_bn": [
      "GPA হলো একটি সেমিস্টারের সব বিষয়ের গ্রেড পয়েন্টের ক্রেডিট-ভারিত গড়। CGPA হলো সম্পন্ন সব সেমিস্টারের সামগ্রিক গড়। ডিপ্লোমায় সর্বোচ্চ গ্রেড পয়েন্ট ৪.০০।",
      "কোনো বিষয়ে রেফার্ড (অকৃতকার্য) থাকলে সেই বিষয় পাস না করা পর্যন্ত CGPA চূড়ান্ত হয় না। এই অ্যাপের GPA ক্যালকুলেটরে নিজের হিসাব যাচাই করে নেওয়া যায়, তবে অফিসিয়াল ফলাফলই চূড়ান্ত।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "grading-system",
    "title_bn": "গ্রেডিং পদ্ধতি",
    "category": "পরীক্ষা",
    "icon": "result",
    "body_bn": [
      "BTEB-এর ডিপ্লোমা শিক্ষাক্রমে লেটার গ্রেড ও গ্রেড পয়েন্ট পদ্ধতিতে ফলাফল দেওয়া হয়; সর্বোচ্চ গ্রেড পয়েন্ট ৪.০০। বিষয়ভিত্তিক গ্রেডের সীমা (কত নম্বরে কোন গ্রেড) বোর্ডের প্রবিধানে নির্ধারিত থাকে।",
      "নিজের ফলাফলের গ্রেড ও GPA অফিসিয়াল রেজাল্ট সাইটে দেখা যায়।"
    ],
    "source_label": "BTEB অফিসিয়াল রেজাল্ট সাইট",
    "source_url": "https://result.bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "exam-system",
    "title_bn": "পর্ব সমাপনী পরীক্ষা",
    "category": "পরীক্ষা",
    "icon": "exam",
    "body_bn": [
      "প্রতি সেমিস্টারের শেষে BTEB-এর তত্ত্বাবধানে পর্ব সমাপনী পরীক্ষা অনুষ্ঠিত হয়। তত্ত্বীয় পরীক্ষা সাধারণত নিজ প্রতিষ্ঠান বা নির্ধারিত কেন্দ্রে এবং ব্যবহারিক পরীক্ষা প্রতিষ্ঠানের ল্যাব/ওয়ার্কশপে হয়।",
      "পরীক্ষার রুটিন বোর্ড ও প্রতিষ্ঠানের নোটিশে প্রকাশিত হয়। রুটিন পেলেই এই অ্যাপে পরীক্ষার তারিখ যোগ করে রাখলে কাউন্টডাউন দেখা যাবে।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "form-fillup",
    "title_bn": "ফর্ম ফিলাপ",
    "category": "পরীক্ষা",
    "icon": "form",
    "body_bn": [
      "পর্ব সমাপনী পরীক্ষায় অংশ নিতে প্রতিটি সেমিস্টারে নির্ধারিত সময়ের মধ্যে ফর্ম ফিলাপ করতে হয়। সাধারণত প্রতিষ্ঠানের মাধ্যমে অনলাইনে ফর্ম পূরণ ও ফি জমা দিতে হয়।",
      "ফর্ম ফিলাপের তারিখ ও ফির পরিমাণ বোর্ডের নোটিশে জানানো হয় — দেরি হলে জরিমানাসহ বা বিশেষ অনুমতিতে ফর্ম ফিলাপের সুযোগ থাকতে পারে, তবে শেষ মুহূর্তের ঝুঁকি না নিয়ে আগেই করে ফেলা ভালো।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "admit-card",
    "title_bn": "প্রবেশপত্র (অ্যাডমিট কার্ড)",
    "category": "পরীক্ষা",
    "icon": "card",
    "body_bn": [
      "ফর্ম ফিলাপ সম্পন্ন হলে পরীক্ষার আগে প্রতিষ্ঠান থেকে প্রবেশপত্র সংগ্রহ করতে হয়। প্রবেশপত্রে রোল নম্বর, রেজিস্ট্রেশন নম্বর, পরীক্ষার কেন্দ্র ও বিষয়গুলো উল্লেখ থাকে।",
      "পরীক্ষার হলে প্রবেশপত্র ছাড়া ঢুকতে দেওয়া হয় না, তাই পাওয়ার পর তথ্য মিলিয়ে দেখা এবং ছবি তুলে সংরক্ষণ করা বুদ্ধিমানের কাজ।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "registration",
    "title_bn": "রেজিস্ট্রেশন",
    "category": "পড়াশোনা",
    "icon": "card",
    "body_bn": [
      "ভর্তির পর বোর্ডের কাছে শিক্ষার্থীর রেজিস্ট্রেশন সম্পন্ন হয় এবং একটি রেজিস্ট্রেশন নম্বর দেওয়া হয়, যা পুরো ডিপ্লোমা জীবনে একই থাকে। রেজাল্ট দেখা, ফর্ম ফিলাপসহ সব কাজে রোল ও রেজিস্ট্রেশন নম্বর লাগে।",
      "রেজিস্ট্রেশন কার্ড যত্নে রাখতে হয়; হারিয়ে গেলে প্রতিষ্ঠানের মাধ্যমে বোর্ড থেকে ডুপ্লিকেট তোলার প্রক্রিয়া অনুসরণ করতে হয়।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "result-check",
    "title_bn": "রেজাল্ট দেখার নিয়ম",
    "category": "পরীক্ষা",
    "icon": "result",
    "body_bn": [
      "পর্ব সমাপনী পরীক্ষার ফলাফল BTEB-এর অফিসিয়াল রেজাল্ট সাইটে (result.bteb.gov.bd) প্রকাশিত হয়। সেখানে কারিকুলাম/সেমিস্টার নির্বাচন করে রোল ও রেজিস্ট্রেশন নম্বর দিয়ে ফলাফল দেখা যায়।",
      "এই অ্যাপের রেজাল্ট অংশ সরাসরি অফিসিয়াল সাইটের সঙ্গে যুক্ত — রোল/রেজিস্ট্রেশন কোথাও সংরক্ষণ করা হয় না।"
    ],
    "source_label": "BTEB অফিসিয়াল রেজাল্ট সাইট",
    "source_url": "https://result.bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "referred",
    "title_bn": "রেফার্ড (Referred) কী?",
    "category": "পরীক্ষা",
    "icon": "flag",
    "body_bn": [
      "কোনো বিষয়ে পাস নম্বর না পেলে সেই বিষয়ে 'রেফার্ড' আসে। রেফার্ড বিষয়ে পরবর্তী নির্ধারিত পরীক্ষায় আবার অংশ নিয়ে পাস করতে হয়; ততদিন ওই সেমিস্টারের ফলাফল অসম্পূর্ণ থাকে।",
      "রেফার্ড পরীক্ষার জন্য আলাদা ফর্ম ফিলাপ করতে হয় এবং বোর্ডের নোটিশ অনুযায়ী তারিখ জানানো হয়। রেফার্ড থাকা অবস্থায় পরের সেমিস্টারে ক্লাস করা যায় কিনা তা প্রবিধান ও প্রতিষ্ঠানের নিয়ম অনুযায়ী নির্ধারিত হয়।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "improvement",
    "title_bn": "ইমপ্রুভমেন্ট পরীক্ষা",
    "category": "পরীক্ষা",
    "icon": "spark",
    "body_bn": [
      "কোনো বিষয়ে গ্রেড উন্নত করতে চাইলে নির্দিষ্ট শর্তে ইমপ্রুভমেন্ট পরীক্ষায় অংশ নেওয়ার সুযোগ থাকে। কোন সেমিস্টারে, কয়টি বিষয়ে ও কী শর্তে ইমপ্রুভমেন্ট দেওয়া যায় তা BTEB-এর প্রবিধান ও নোটিশে নির্ধারিত থাকে।",
      "ইমপ্রুভমেন্টের সিদ্ধান্ত নেওয়ার আগে প্রতিষ্ঠানের পরীক্ষা শাখা থেকে বর্তমান নিয়ম জেনে নেওয়া উচিত।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "board-challenge",
    "title_bn": "বোর্ড চ্যালেঞ্জ / পুনঃনিরীক্ষণ",
    "category": "পরীক্ষা",
    "icon": "search",
    "body_bn": [
      "ফলাফলে প্রত্যাশার চেয়ে কম নম্বর এলে উত্তরপত্র পুনঃনিরীক্ষণের (বোর্ড চ্যালেঞ্জ) আবেদন করা যায়। সাধারণত ফল প্রকাশের নির্দিষ্ট সময়ের মধ্যে অনলাইনে আবেদন ও ফি জমা দিতে হয়।",
      "পুনঃনিরীক্ষণে মূলত নম্বর যোগ ও অনুলিখন যাচাই হয়; নম্বর বাড়তেও পারে, নাও বাড়তে পারে। আবেদনের সময়সীমা ও ফি বোর্ডের নোটিশে জানানো হয়।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "dropout-readmission",
    "title_bn": "ড্রপআউট ও পুনঃভর্তি",
    "category": "পড়াশোনা",
    "icon": "back",
    "body_bn": [
      "কোনো কারণে পড়াশোনা বন্ধ হয়ে গেলে প্রবিধান অনুযায়ী নির্দিষ্ট সময়ের মধ্যে পুনঃভর্তির (রিঅ্যাডমিশন) সুযোগ থাকতে পারে। মেয়াদ পেরিয়ে গেলে সাধারণত আর সুযোগ থাকে না।",
      "এমন পরিস্থিতিতে দ্রুত প্রতিষ্ঠানের প্রশাসনিক শাখায় যোগাযোগ করে নিজের অবস্থা অনুযায়ী নিয়ম জেনে নিতে হবে।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "tc-transfer",
    "title_bn": "টিসি / প্রতিষ্ঠান বদলি (Transfer)",
    "category": "পড়াশোনা",
    "icon": "share",
    "body_bn": [
      "এক প্রতিষ্ঠান থেকে অন্য প্রতিষ্ঠানে বদলি (ট্রান্সফার) বোর্ডের নির্ধারিত নিয়ম ও সময়ে সম্ভব হতে পারে, সাধারণত আসন খালি থাকা ও উভয় প্রতিষ্ঠানের সম্মতির ওপর নির্ভর করে।",
      "বদলির আবেদন প্রক্রিয়া ও সময় বোর্ড/অধিদপ্তরের নোটিশ অনুযায়ী হয়। নিজের প্রতিষ্ঠানের অফিস থেকে বর্তমান নিয়ম জেনে নিতে হবে।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "semester-fee",
    "title_bn": "সেমিস্টার ফি ও অন্যান্য ফি",
    "category": "ফি ও টাকা",
    "icon": "wallet",
    "body_bn": [
      "সরকারি পলিটেকনিকে সেমিস্টার ফি, ভর্তি ফি, ফর্ম ফিলাপ ফিসহ বিভিন্ন ফি নির্ধারিত থাকে, যার পরিমাণ সরকারি নির্দেশনা অনুযায়ী নির্ধারিত হয় এবং সময়ে সময়ে বদলাতে পারে।",
      "এই অ্যাপে কোনো ফির পরিমাণ অনুমান করে দেখানো হয় না — নিজের প্রতিষ্ঠানের অফিসিয়াল নোটিশ বা অফিস থেকে নিশ্চিত পরিমাণ জেনে তবেই ফি জমা দিতে হবে। ফি জমার রসিদ অবশ্যই সংরক্ষণ করতে হয়।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "scholarship",
    "title_bn": "উপবৃত্তি (Scholarship)",
    "category": "ফি ও টাকা",
    "icon": "gift",
    "body_bn": [
      "সরকারি পলিটেকনিকের শিক্ষার্থীদের জন্য সরকারি উপবৃত্তি কর্মসূচি রয়েছে, যা সাধারণত মেধা ও আর্থিক অবস্থার ভিত্তিতে দেওয়া হয়। আবেদন প্রতিষ্ঠানের মাধ্যমে নির্ধারিত সময়ে করতে হয়।",
      "উপবৃত্তির পরিমাণ, যোগ্যতা ও আবেদনের তারিখ প্রতি বছর সংশ্লিষ্ট কর্তৃপক্ষের নোটিশে জানানো হয় — প্রতিষ্ঠানের নোটিশ বোর্ড ও অফিসে খোঁজ রাখতে হবে।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "attachment",
    "title_bn": "ইন্ডাস্ট্রিয়াল অ্যাটাচমেন্ট / ইন্টার্নশিপ",
    "category": "পড়াশোনা",
    "icon": "building",
    "body_bn": [
      "ডিপ্লোমা শিক্ষাক্রমের শেষের দিকে (সাধারণত ৮ম সেমিস্টারে) শিক্ষার্থীদের শিল্পপ্রতিষ্ঠান বা সংশ্লিষ্ট কর্মক্ষেত্রে ইন্ডাস্ট্রিয়াল অ্যাটাচমেন্ট/ইন্টার্নশিপ করতে হয়, যা পাঠ্যক্রমের অংশ।",
      "অ্যাটাচমেন্টের প্রতিষ্ঠান নির্বাচন ও মূল্যায়ন নিজ প্রতিষ্ঠানের নির্দেশনা অনুযায়ী হয়। এই সময়ের অভিজ্ঞতা চাকরির ক্ষেত্রে কাজে লাগে, তাই গুরুত্ব দিয়ে করা উচিত।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "project-final",
    "title_bn": "প্রজেক্ট ও ফাইনাল সেমিস্টার",
    "category": "পড়াশোনা",
    "icon": "task",
    "body_bn": [
      "শেষ সেমিস্টারগুলোতে টেকনোলজি অনুযায়ী প্রজেক্ট কাজ থাকে, যেখানে দলগতভাবে বাস্তব সমস্যার সমাধান তৈরি ও উপস্থাপন করতে হয়। প্রজেক্টের মূল্যায়ন চূড়ান্ত ফলাফলে যোগ হয়।",
      "প্রজেক্টের বিষয় নির্বাচন থেকে রিপোর্ট তৈরি পর্যন্ত প্রতিটি ধাপে সুপারভাইজার শিক্ষকের নির্দেশনা মেনে চলতে হয়।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "certificate",
    "title_bn": "সনদপত্র (Certificate) সংগ্রহ",
    "category": "ডকুমেন্ট",
    "icon": "result",
    "body_bn": [
      "সব সেমিস্টার সফলভাবে শেষ করার পর BTEB থেকে ডিপ্লোমা সনদপত্র ও নম্বরপত্র (ট্রান্সক্রিপ্ট) দেওয়া হয়, যা সাধারণত নিজ প্রতিষ্ঠানের মাধ্যমে সংগ্রহ করতে হয়।",
      "সনদ সংগ্রহের সময় প্রতিষ্ঠানের ছাড়পত্র (ক্লিয়ারেন্স), লাইব্রেরির বই ফেরত ও বকেয়া পরিশোধের প্রমাণ লাগতে পারে। সনদ হারিয়ে গেলে বোর্ড থেকে ডুপ্লিকেট তোলার নির্ধারিত প্রক্রিয়া আছে।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "transcript",
    "title_bn": "নম্বরপত্র / ট্রান্সক্রিপ্ট",
    "category": "ডকুমেন্ট",
    "icon": "exam",
    "body_bn": [
      "প্রতি সেমিস্টারের ফলাফলের নম্বরপত্র এবং কোর্স শেষে সামগ্রিক ট্রান্সক্রিপ্ট দেওয়া হয়। চাকরি ও উচ্চশিক্ষার আবেদনে এগুলো প্রয়োজন হয়।",
      "মূল কপি যত্নে রেখে ফটোকপি/স্ক্যান কপি আলাদা করে সংরক্ষণ করা ভালো — এই অ্যাপের ডকুমেন্ট অংশে ছবি তুলে রাখা যায়।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "duet-admission",
    "title_bn": "DUET-এ বিএসসি ভর্তি",
    "category": "ক্যারিয়ার",
    "icon": "cap",
    "body_bn": [
      "ডিপ্লোমা পাস শিক্ষার্থীদের বিএসসি ইঞ্জিনিয়ারিং পড়ার প্রধান সরকারি সুযোগ ঢাকা প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয় (DUET), গাজীপুর। DUET-এ ভর্তি প্রতিযোগিতামূলক ভর্তি পরীক্ষার মাধ্যমে হয় এবং আসন সীমিত।",
      "ভর্তির যোগ্যতা (ন্যূনতম CGPAসহ), পরীক্ষার সিলেবাস ও তারিখ প্রতি বছর DUET-এর ভর্তি বিজ্ঞপ্তিতে প্রকাশিত হয়। ডিপ্লোমা চলাকালীনই ভালো CGPA ধরে রাখা DUET-এর জন্য গুরুত্বপূর্ণ।"
    ],
    "source_label": "ঢাকা প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয় (DUET)",
    "source_url": "https://www.duet.ac.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "bsc-options",
    "title_bn": "বিএসসি পড়ার অন্যান্য সুযোগ",
    "category": "ক্যারিয়ার",
    "icon": "book",
    "body_bn": [
      "DUET ছাড়াও বিভিন্ন সরকারি-বেসরকারি বিশ্ববিদ্যালয়ে ডিপ্লোমাধারীদের জন্য বিএসসি ইঞ্জিনিয়ারিং পড়ার সুযোগ রয়েছে; কিছু বিশ্ববিদ্যালয়ে ক্রেডিট ছাড়/সরাসরি উচ্চ সেমিস্টারে ভর্তির ব্যবস্থা থাকে।",
      "কোন বিশ্ববিদ্যালয়ে কী শর্তে ভর্তি নেওয়া হয় তা প্রতিষ্ঠানভেদে আলাদা — আবেদনের আগে সংশ্লিষ্ট বিশ্ববিদ্যালয়ের অফিসিয়াল ভর্তি বিজ্ঞপ্তি যাচাই করতে হবে।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "govt-jobs",
    "title_bn": "সরকারি চাকরির সুযোগ",
    "category": "ক্যারিয়ার",
    "icon": "building",
    "body_bn": [
      "ডিপ্লোমা ইঞ্জিনিয়ারদের জন্য সরকারি প্রতিষ্ঠানে উপ-সহকারী প্রকৌশলী পদে নিয়োগ হয়, যা সাধারণত বাংলাদেশ সরকারি কর্ম কমিশন (BPSC) ও সংশ্লিষ্ট দপ্তরের বিজ্ঞপ্তির মাধ্যমে হয়।",
      "চাকরির বিজ্ঞপ্তি শুধুমাত্র অফিসিয়াল ওয়েবসাইট ও বিশ্বস্ত সূত্রে যাচাই করে আবেদন করতে হবে — টাকার বিনিময়ে চাকরির প্রতিশ্রুতি প্রতারণা।"
    ],
    "source_label": "বাংলাদেশ সরকারি কর্ম কমিশন (BPSC)",
    "source_url": "https://bpsc.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "private-jobs",
    "title_bn": "বেসরকারি চাকরি ও দক্ষতা",
    "category": "ক্যারিয়ার",
    "icon": "users",
    "body_bn": [
      "শিল্পকারখানা, নির্মাণ, আইটি, টেলিকমসহ নানা খাতে ডিপ্লোমা ইঞ্জিনিয়ারদের চাহিদা রয়েছে। একাডেমিক ফলাফলের পাশাপাশি ব্যবহারিক দক্ষতা, কম্পিউটার/সফটওয়্যার জ্ঞান ও ইংরেজি দক্ষতা চাকরি পেতে সাহায্য করে।",
      "পড়াশোনার পাশাপাশি নিজের টেকনোলজি-সংক্রান্ত সফটওয়্যার (যেমন ড্রয়িং, প্রোগ্রামিং বা ডিজাইন টুল) শেখা ক্যারিয়ারের জন্য বড় বিনিয়োগ।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "documents-needed",
    "title_bn": "গুরুত্বপূর্ণ ডকুমেন্টের তালিকা",
    "category": "ডকুমেন্ট",
    "icon": "folder",
    "body_bn": [
      "ডিপ্লোমা জীবনে বারবার লাগে এমন কাগজপত্র: এসএসসির নম্বরপত্র ও প্রশংসাপত্র, জন্ম নিবন্ধন, জাতীয় পরিচয়পত্র (থাকলে), রেজিস্ট্রেশন কার্ড, প্রবেশপত্র, ফি জমার রসিদ ও ছবি।",
      "সব মূল কাগজের স্ক্যান/ছবি নিরাপদ জায়গায় সংরক্ষণ করে রাখলে হারিয়ে গেলেও কাজ চালানো সহজ হয়।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "library",
    "title_bn": "লাইব্রেরি ও বই ধার",
    "category": "পড়াশোনা",
    "icon": "book",
    "body_bn": [
      "প্রতিষ্ঠানের লাইব্রেরি থেকে নিয়ম অনুযায়ী বই ধার নেওয়া যায়। নির্ধারিত তারিখে বই ফেরত না দিলে জরিমানা হতে পারে এবং সনদ সংগ্রহের সময় ছাড়পত্র আটকে যেতে পারে।",
      "বই নেওয়ার পর ফেরতের তারিখ এই অ্যাপে ডেডলাইন হিসেবে যোগ করে রাখলে ভুলে যাওয়ার ঝুঁকি কমে।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "hostel",
    "title_bn": "হোস্টেল ও আবাসন",
    "category": "সাধারণ",
    "icon": "home",
    "body_bn": [
      "অনেক সরকারি পলিটেকনিকে ছাত্র/ছাত্রী হোস্টেল রয়েছে, তবে আসন সীমিত থাকায় আবেদন ও বরাদ্দ প্রতিষ্ঠানের নিয়ম অনুযায়ী হয়। হোস্টেল না পেলে আশপাশে মেস/বাসা ভাড়া নিতে হয়।",
      "হোস্টেলের ফি ও নিয়ম প্রতিষ্ঠানভেদে আলাদা — ভর্তির পরপরই প্রতিষ্ঠানের অফিস থেকে জেনে নিতে হবে।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "attendance",
    "title_bn": "উপস্থিতি ও ক্লাসের নিয়ম",
    "category": "পড়াশোনা",
    "icon": "check",
    "body_bn": [
      "নিয়মিত ক্লাসে উপস্থিতি ডিপ্লোমা শিক্ষাক্রমে গুরুত্বপূর্ণ; উপস্থিতির হার কম হলে ধারাবাহিক মূল্যায়নের নম্বর ও পরীক্ষায় অংশগ্রহণে প্রভাব পড়তে পারে। ন্যূনতম উপস্থিতির শর্ত প্রবিধান ও প্রতিষ্ঠানের নিয়মে নির্ধারিত থাকে।",
      "অসুস্থতা বা জরুরি কারণে অনুপস্থিত থাকলে বিভাগীয় প্রধানের কাছে আবেদন করে রাখা ভালো।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "practical-khata",
    "title_bn": "প্র্যাকটিক্যাল খাতা ও জবশিট",
    "category": "পড়াশোনা",
    "icon": "pen",
    "body_bn": [
      "ব্যবহারিক ক্লাসের কাজ প্র্যাকটিক্যাল খাতা/জবশিটে লিখে শিক্ষকের সই নিতে হয়। এই খাতার মূল্যায়ন ব্যবহারিক নম্বরের অংশ, তাই প্রতিটি জব সময়মতো সম্পন্ন করে সই নেওয়া জরুরি।",
      "সেমিস্টারের শেষে তাড়াহুড়ো না করে প্রতি সপ্তাহের কাজ সেই সপ্তাহেই শেষ করা সবচেয়ে ভালো অভ্যাস।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "exam-hall-rules",
    "title_bn": "পরীক্ষার হলে করণীয়",
    "category": "পরীক্ষা",
    "icon": "shield",
    "body_bn": [
      "পরীক্ষার হলে প্রবেশপত্র ও প্রয়োজনীয় উপকরণ (কলম, ক্যালকুলেটর অনুমোদিত হলে) নিয়ে সময়ের আগেই পৌঁছাতে হয়। মোবাইল ফোন ও নকলের উপকরণ সম্পূর্ণ নিষিদ্ধ — ধরা পড়লে বোর্ডের নিয়ম অনুযায়ী শাস্তি হতে পারে।",
      "উত্তরপত্রে রোল ও রেজিস্ট্রেশন নম্বর সঠিকভাবে লেখা সবচেয়ে গুরুত্বপূর্ণ।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "notice-sources",
    "title_bn": "অফিসিয়াল নোটিশ কোথায় পাবেন",
    "category": "সাধারণ",
    "icon": "notice",
    "body_bn": [
      "বোর্ডের নোটিশ BTEB-এর ওয়েবসাইটে (bteb.gov.bd), অধিদপ্তরের নোটিশ DTE-এর ওয়েবসাইটে (techedu.gov.bd), ভর্তির তথ্য ভর্তি পোর্টালে (btebadmission.gov.bd) এবং ফলাফল রেজাল্ট সাইটে (result.bteb.gov.bd) প্রকাশিত হয়।",
      "এই অ্যাপে অফিসিয়াল নোটিশগুলো স্বয়ংক্রিয়ভাবে সংগ্রহ করে দেখানো হয়, প্রতিটির সঙ্গে মূল সূত্রের লিংক থাকে। ফেসবুক পোস্ট বা গুজবের ওপর ভরসা না করে মূল লিংকে যাচাই করা উচিত।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "fake-notice",
    "title_bn": "ভুয়া নোটিশ ও প্রতারণা থেকে সাবধান",
    "category": "সাধারণ",
    "icon": "shield",
    "body_bn": [
      "ভর্তি, উপবৃত্তি, চাকরি বা ফলাফল নিয়ে ভুয়া নোটিশ ও প্রতারণামূলক বার্তা প্রায়ই ছড়ায়। কোনো তথ্যে টাকা পাঠাতে বললে বা ব্যক্তিগত তথ্য চাইলে আগে অফিসিয়াল ওয়েবসাইটে যাচাই করতে হবে।",
      "সরকারি ফি সবসময় নির্ধারিত অফিসিয়াল মাধ্যমে জমা দিতে হয় এবং রসিদ নিতে হয়। সন্দেহ হলে প্রতিষ্ঠানের অফিসে সরাসরি জিজ্ঞাসা করা সবচেয়ে নিরাপদ।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "women-polytechnic",
    "title_bn": "মহিলা পলিটেকনিক ইনস্টিটিউট",
    "category": "ভর্তি",
    "icon": "users",
    "body_bn": [
      "ঢাকা, চট্টগ্রাম, খুলনা ও রাজশাহীতে সরকারি মহিলা পলিটেকনিক ইনস্টিটিউট রয়েছে, যেখানে শুধু ছাত্রীরা ভর্তি হতে পারে। এছাড়া অন্যান্য সরকারি পলিটেকনিকেও ছাত্রীরা ভর্তি হতে পারে।",
      "কোন প্রতিষ্ঠানে কোন টেকনোলজি চালু আছে তা ভর্তি সার্কুলারের আসন তালিকায় দেখা যায়।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "private-polytechnic",
    "title_bn": "বেসরকারি পলিটেকনিক",
    "category": "ভর্তি",
    "icon": "building",
    "body_bn": [
      "সরকারি প্রতিষ্ঠানের পাশাপাশি BTEB অনুমোদিত অনেক বেসরকারি পলিটেকনিক ইনস্টিটিউট রয়েছে। বেসরকারিতে ভর্তির আগে প্রতিষ্ঠানটি BTEB অনুমোদিত কিনা এবং সংশ্লিষ্ট টেকনোলজির অনুমোদন আছে কিনা যাচাই করা জরুরি।",
      "বেসরকারি প্রতিষ্ঠানের ফি প্রতিষ্ঠানভেদে আলাদা হয় — ভর্তির আগে মোট খরচ লিখিতভাবে জেনে নিতে হবে।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "technology-choice",
    "title_bn": "টেকনোলজি (বিভাগ) বাছাই",
    "category": "ভর্তি",
    "icon": "grid",
    "body_bn": [
      "টেকনোলজি বাছাইয়ের সময় নিজের আগ্রহ, গণিত-বিজ্ঞানে দক্ষতা এবং ভবিষ্যৎ কাজের ধরন বিবেচনা করা উচিত। শুধু অন্যের কথায় বা 'চাহিদা বেশি' শুনে বিভাগ বাছাই করলে পরে পড়াশোনায় আগ্রহ ধরে রাখা কঠিন হয়।",
      "এই অ্যাপের বিভাগ তালিকায় প্রতিটি টেকনোলজির কাজের ক্ষেত্র সম্পর্কে ধারণা পাওয়া যাবে।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "study-tips",
    "title_bn": "ভালো ফলাফলের অভ্যাস",
    "category": "পড়াশোনা",
    "icon": "spark",
    "body_bn": [
      "ডিপ্লোমায় ভালো ফলাফলের মূল চাবিকাঠি নিয়মিত ক্লাস, প্রতিদিনের পড়া প্রতিদিন শেষ করা এবং প্র্যাকটিক্যাল কাজে গুরুত্ব দেওয়া। ধারাবাহিক মূল্যায়নের নম্বর সহজে তোলা যায়, যা GPA বাড়াতে বড় ভূমিকা রাখে।",
      "পরীক্ষার আগের রাতে সব পড়ার বদলে সেমিস্টারজুড়ে অল্প অল্প করে এগিয়ে থাকলে রেফার্ডের ঝুঁকি অনেক কমে।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "cr-role",
    "title_bn": "ক্লাস রিপ্রেজেন্টেটিভ (CR)",
    "category": "সাধারণ",
    "icon": "user",
    "body_bn": [
      "প্রতিটি গ্রুপে সাধারণত একজন ক্লাস রিপ্রেজেন্টেটিভ (CR) থাকে, যিনি শিক্ষক ও শিক্ষার্থীদের মধ্যে যোগাযোগের মাধ্যম হিসেবে কাজ করেন — নোটিশ পৌঁছে দেওয়া, খাতা জমা নেওয়া ইত্যাদি।",
      "CR-এর মাধ্যমে পাওয়া তথ্যও গুরুত্বপূর্ণ তারিখের ক্ষেত্রে অফিসিয়াল নোটিশে যাচাই করে নেওয়া ভালো।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "lost-documents",
    "title_bn": "কাগজপত্র হারিয়ে গেলে",
    "category": "ডকুমেন্ট",
    "icon": "search",
    "body_bn": [
      "রেজিস্ট্রেশন কার্ড, প্রবেশপত্র বা সনদ হারিয়ে গেলে প্রথমে প্রতিষ্ঠানের অফিসে জানাতে হয়। বোর্ডের নির্ধারিত প্রক্রিয়া ও ফি দিয়ে ডুপ্লিকেট কপি তোলা যায়, যার জন্য সাধারণত আবেদন ও প্রয়োজনীয় প্রমাণ লাগে।",
      "হারানোর আগেই সব কাগজের ছবি/স্ক্যান সংরক্ষণ করে রাখলে প্রক্রিয়াটি অনেক সহজ হয়।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "name-correction",
    "title_bn": "নাম/তথ্য সংশোধন",
    "category": "ডকুমেন্ট",
    "icon": "edit",
    "body_bn": [
      "সনদ বা রেজিস্ট্রেশনে নামের বানানসহ কোনো তথ্য ভুল থাকলে প্রতিষ্ঠানের মাধ্যমে বোর্ডে সংশোধনের আবেদন করতে হয়। সংশোধনের জন্য এসএসসির সনদসহ প্রমাণপত্র লাগে এবং নির্ধারিত সময়সীমা থাকতে পারে।",
      "ভুল চোখে পড়লেই দেরি না করে অফিসে যোগাযোগ করা উচিত, কারণ সনদ প্রকাশের পর সংশোধন কঠিন হতে পারে।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "evening-shift-jobs",
    "title_bn": "পড়াশোনার পাশাপাশি কাজ",
    "category": "ক্যারিয়ার",
    "icon": "wallet",
    "body_bn": [
      "অনেক শিক্ষার্থী পড়াশোনার পাশাপাশি পার্ট-টাইম কাজ বা ফ্রিল্যান্সিং করে। তবে ক্লাস ও প্র্যাকটিক্যালের সময়ের সঙ্গে সংঘর্ষ হলে ফলাফল খারাপ হতে পারে — তাই সময় ব্যবস্থাপনা জরুরি।",
      "নিজের টেকনোলজি-সংক্রান্ত কাজ (ড্রয়িং, ডিজাইন, প্রোগ্রামিং, সার্ভিসিং) করলে আয়ের পাশাপাশি অভিজ্ঞতাও বাড়ে।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "higher-study-abroad",
    "title_bn": "বিদেশে উচ্চশিক্ষা",
    "category": "ক্যারিয়ার",
    "icon": "globe",
    "body_bn": [
      "ডিপ্লোমা শেষে কিছু দেশে সংশ্লিষ্ট বিষয়ে উচ্চশিক্ষা বা ক্রেডিট ট্রান্সফারের সুযোগ থাকতে পারে, তবে শর্ত দেশ ও প্রতিষ্ঠানভেদে সম্পূর্ণ আলাদা।",
      "বিদেশে পড়ার পরিকল্পনা থাকলে সংশ্লিষ্ট দেশের অফিসিয়াল শিক্ষা তথ্য ও বিশ্ববিদ্যালয়ের ওয়েবসাইট থেকে যাচাই করে এগোতে হবে; দালালের প্রতিশ্রুতিতে টাকা দেওয়া ঝুঁকিপূর্ণ।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "entrepreneurship",
    "title_bn": "নিজে ব্যবসা/উদ্যোগ",
    "category": "ক্যারিয়ার",
    "icon": "spark",
    "body_bn": [
      "ডিপ্লোমা শেষে অনেকে নিজের টেকনোলজি-ভিত্তিক ছোট ব্যবসা শুরু করে — যেমন এসি সার্ভিসিং, ওয়ার্কশপ, ডিজাইন/প্রিন্টিং বা নির্মাণ-সহায়ক সেবা।",
      "ব্যবসা শুরুর আগে ট্রেড লাইসেন্সসহ প্রয়োজনীয় অনুমতি ও হিসাব-নিকাশের প্রাথমিক জ্ঞান অর্জন করা উচিত।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "mental-health",
    "title_bn": "মানসিক চাপ ও সাহায্য",
    "category": "সাধারণ",
    "icon": "heart",
    "body_bn": [
      "পড়াশোনা, ফলাফল বা আর্থিক চাপে মানসিকভাবে ভেঙে পড়া অস্বাভাবিক নয়। এমন সময় পরিবার, বন্ধু বা শিক্ষকের সঙ্গে কথা বলা এবং প্রয়োজনে পেশাদার সাহায্য নেওয়া উচিত।",
      "জরুরি প্রয়োজনে জাতীয় জরুরি সেবা ৯৯৯ বা স্বাস্থ্য বাতায়ন ১৬২৬৩ নম্বরে ফোন করা যায়। এই অ্যাপের জরুরি নম্বর অংশে গুরুত্বপূর্ণ হেল্পলাইনগুলো দেওয়া আছে।"
    ],
    "source_label": "জাতীয় জরুরি সেবা",
    "source_url": "https://www.999.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "admission-step-by-step",
    "title_bn": "ধাপে ধাপে সরকারি পলিটেকনিকে ভর্তি",
    "category": "ভর্তি",
    "icon": "send",
    "body_bn": [
      "ধাপ ১ — সার্কুলার পড়ো: প্রতি শিক্ষাবর্ষে BTEB ভর্তি বিজ্ঞপ্তি, ভর্তি নীতিমালা ও অনলাইনে ভর্তি নির্দেশিকা প্রকাশ করে। যোগ্যতা, আবেদন ফি, ভর্তি পরীক্ষা হবে কিনা, সময়সীমা — সবই সেই বছরের সার্কুলারে থাকে। আগের বছরের তথ্য ধরে আবেদন কোরো না।",
      "ধাপ ২ — অনলাইনে আবেদন: BTEB ভর্তি পোর্টালে এসএসসি/সমমানের রোল, রেজিস্ট্রেশন নম্বর, বোর্ড ও পাসের বছর দিয়ে আবেদন করতে হয় এবং পছন্দের প্রতিষ্ঠান ও টেকনোলজির চয়েস সাজাতে হয়। আবেদন ফি পরিশোধের পদ্ধতিও পোর্টাল/সার্কুলারে জানানো হয়।",
      "ধাপ ৩ — ভর্তি পরীক্ষা/মেধা তালিকা: কোনো বছর ভর্তি পরীক্ষা হতে পারে, আবার মেধার ভিত্তিতেও নির্বাচন হতে পারে — পদ্ধতি সার্কুলারেই নির্ধারিত থাকে। পরীক্ষা হলে কেন্দ্রের তালিকা ও প্রবেশপত্র সংক্রান্ত বিজ্ঞপ্তি BTEB ওয়েবসাইটে প্রকাশিত হয়।",
      "ধাপ ৪ — ফলাফল ও নিশ্চায়ন: নির্বাচিত হলে নির্ধারিত সময়ের মধ্যে অনলাইনে টেকনোলজি ও প্রতিষ্ঠান নিশ্চায়ন করতে হয়। সময়মতো নিশ্চায়ন না করলে আসন বাতিল হয়ে পরের পর্যায়ে অন্যের কাছে চলে যেতে পারে।",
      "ধাপ ৫ — প্রতিষ্ঠানে ভর্তি সম্পন্ন: নিশ্চায়নের পর প্রতিষ্ঠানের নোটিশ অনুযায়ী মূল কাগজপত্র জমা ও ভর্তি ফি দিয়ে ভর্তি শেষ করতে হয়। সব রসিদ ও নিশ্চায়নের কপি নিজের কাছে সংরক্ষণ করে রাখো।"
    ],
    "source_label": "BTEB ভর্তি পোর্টাল ও ভর্তির নীতিমালা",
    "source_url": "https://btebadmission.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "admission-migration-phases",
    "title_bn": "মাইগ্রেশন ও পর্যায়ক্রমিক ভর্তি কী?",
    "category": "ভর্তি",
    "icon": "share",
    "body_bn": [
      "সরকারি ডিপ্লোমা ভর্তিতে সাধারণত একাধিক পর্যায়ে (phase) ফলাফল, নিশ্চায়ন ও ভর্তি হয়। কোনো পর্যায়ে আসন খালি থাকলে পরের পর্যায়ে আবার সুযোগ আসতে পারে — BTEB প্রতি বছর এ বিষয়ে আলাদা বিজ্ঞপ্তি দেয়।",
      "মাইগ্রেশন মানে হলো: নিশ্চায়ন করা শিক্ষার্থী তার চয়েস তালিকার ওপরের দিকের পছন্দের প্রতিষ্ঠান/টেকনোলজিতে খালি আসন পেলে স্বয়ংক্রিয়ভাবে সেখানে সরে যাওয়া। মাইগ্রেশন হবে কিনা এবং কোন পর্যায়ে হবে, তা সেই বছরের বিজ্ঞপ্তিতে জানানো হয়।",
      "মাইগ্রেশনে প্রতিষ্ঠান বদলে গেলে নতুন প্রতিষ্ঠানেই ভর্তি সম্পন্ন করতে হয়, তাই প্রতিটি পর্যায়ের ফলাফল ও নোটিশ ভর্তি পোর্টালে নিয়মিত দেখতে হবে।",
      "কোনো পর্যায়ে নাম না এলে হতাশ না হয়ে পরের পর্যায়ের বিজ্ঞপ্তির জন্য অপেক্ষা করো এবং বেসরকারি প্রতিষ্ঠানের ভর্তির সময়সীমাও খেয়াল রাখো — তবে সব তথ্য অফিসিয়াল নোটিশে দেখো।"
    ],
    "source_label": "BTEB ভর্তি পোর্টাল ও ভর্তির নীতিমালা",
    "source_url": "https://btebadmission.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "admission-choice-list",
    "title_bn": "চয়েস তালিকা সাজানোর কৌশল",
    "category": "ভর্তি",
    "icon": "grid",
    "body_bn": [
      "চয়েস তালিকা মানে পছন্দের ক্রম: সবার ওপরে যেই প্রতিষ্ঠান ও টেকনোলজিতে সবচেয়ে বেশি পড়তে চাও, সেটি রাখো। মেধা অনুযায়ী ওপরের দিক থেকে আসন মেলানো হয়, তাই 'পাব না ভেবে' পছন্দের প্রতিষ্ঠান নিচে রাখা ভুল।",
      "শুধু একটি-দুটি চয়েস দিলে আসন না পাওয়ার ঝুঁকি বাড়ে। সার্কুলারে যতগুলো চয়েস দেওয়ার সুযোগ থাকে, বাস্তবসম্মতভাবে ততগুলোই ব্যবহার করো — নিজের জেলা ও আশেপাশের জেলার প্রতিষ্ঠানও রাখো।",
      "টেকনোলজি বাছাইয়ের সময় শুধু নাম নয়, সেই টেকনোলজির চাকরির ক্ষেত্র ও নিজের আগ্রহ ভাবো। একই প্রতিষ্ঠানে ১ম ও ২য় শিফট থাকলে শিফটের বিষয়টিও চয়েসের সময় খেয়াল করো।",
      "আবেদন সাবমিট করার আগে চয়েসের ক্রম আবার পড়ে দেখো এবং আবেদনের কপি/স্ক্রিনশট সংরক্ষণ করো। চয়েস বদলানোর সুযোগ থাকবে কিনা তা সার্কুলারের নির্দেশিকায় দেখো।"
    ],
    "source_label": "BTEB ভর্তি পোর্টাল ও ভর্তির নীতিমালা",
    "source_url": "https://btebadmission.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "direct-third-semester",
    "title_bn": "সরাসরি ৩য়/৪র্থ পর্বে ভর্তি",
    "category": "ভর্তি",
    "icon": "cap",
    "body_bn": [
      "কিছু ক্ষেত্রে ডিপ্লোমা ইন ইঞ্জিনিয়ারিংয়ে ৩য় ও ৪র্থ পর্বের শূন্য আসনে সরাসরি ভর্তির সুযোগ দেওয়া হয় — BTEB এ বিষয়ে বিজ্ঞপ্তি ও ফলাফল প্রকাশ করে।",
      "কারা আবেদন করতে পারবে (যেমন সংশ্লিষ্ট পূর্ববর্তী শিক্ষাগত যোগ্যতা), কোন টেকনোলজিতে কত আসন খালি আছে এবং আবেদনের পদ্ধতি — সবই সেই বিজ্ঞপ্তিতে থাকে। আসন সংখ্যা বছরভেদে বদলায়, তাই পুরনো তথ্যে ভরসা কোরো না।",
      "সরাসরি উচ্চ পর্বে ভর্তি হলে আগের পর্বগুলোর বিষয় ও ক্রেডিটের হিসাব প্রতিষ্ঠান থেকে ভালোভাবে বুঝে নাও, যাতে পরে রেফার্ড বা ক্রেডিট ঘাটতি নিয়ে সমস্যা না হয়।",
      "এই সুযোগের খবর পেতে BTEB ওয়েবসাইটের নোটিশ ও ভর্তি পোর্টাল নিয়মিত দেখো; অফিসিয়াল নোটিশে দেখো ছাড়া কারো কথায় টাকা দিও না।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "semester-credit-detail",
    "title_bn": "সেমিস্টার, ক্রেডিট ও কোর্স স্ট্রাকচার বিস্তারিত",
    "category": "পড়াশোনা",
    "icon": "calendar",
    "body_bn": [
      "ডিপ্লোমা ইন ইঞ্জিনিয়ারিং ৪ বছরে মোট ৮টি পর্ব/সেমিস্টারে ভাগ করা। প্রতিটি পর্বের জন্য BTEB-এর কোর্স স্ট্রাকচারে বিষয়ের তালিকা, তত্ত্বীয় ও ব্যবহারিক ক্রেডিট এবং নম্বর বণ্টন নির্ধারিত থাকে।",
      "ক্রেডিট হলো বিষয়ের ওজন: সাপ্তাহিক ক্লাস/ল্যাব ঘণ্টা ও গুরুত্ব অনুযায়ী প্রতিটি বিষয়ের ক্রেডিট আলাদা। GPA হিসাবের সময় বেশি ক্রেডিটের বিষয়ের গ্রেড বেশি প্রভাব ফেলে।",
      "বর্তমানে ডিপ্লোমা পর্যায়ে প্রবিধান ২০২২ অনুযায়ী কোর্স স্ট্রাকচার ও সিলেবাস চলছে; প্রবিধানে সংশোধনী এলে BTEB বিজ্ঞপ্তি দিয়ে জানায়। নিজের ব্যাচ কোন প্রবিধানের অধীনে, তা প্রতিষ্ঠান থেকে জেনে রাখো।",
      "নিজের টেকনোলজির কোর্স স্ট্রাকচার ও সিলেবাস BTEB ওয়েবসাইটের 'সিলেবাস/কোর্স স্ট্রাকচার/প্রবিধান' পাতা থেকে দেখা যায়। সেমিস্টার শুরুতেই বিষয় ও ক্রেডিটের তালিকা দেখে পড়ার পরিকল্পনা করো।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "syllabus-regulation-2022",
    "title_bn": "প্রবিধান ২০২২ ও সিলেবাস কোথায় পাবে",
    "category": "পড়াশোনা",
    "icon": "book",
    "body_bn": [
      "প্রবিধান (Regulation) হলো ডিপ্লোমা শিক্ষাক্রমের মূল নিয়মকানুন — ভর্তি, পরীক্ষা, গ্রেডিং, রেফার্ড, ইমপ্রুভমেন্টসহ সব নিয়ম এতে থাকে। ডিপ্লোমা ইন ইঞ্জিনিয়ারিংয়ের কোর্স স্ট্রাকচার, সিলেবাস ও প্রবিধান ২০২২ BTEB ওয়েবসাইটে প্রকাশিত আছে।",
      "সিলেবাসে প্রতিটি বিষয়ের অধ্যায় ও শিখনফল দেওয়া থাকে। পরীক্ষার প্রস্তুতিতে বইয়ের পাশাপাশি সিলেবাস ধরে পড়লে কোন অধ্যায় কতটা গুরুত্বপূর্ণ বোঝা যায়।",
      "প্রবিধানের কোনো ধারা সংশোধিত হলে BTEB আলাদা বিজ্ঞপ্তি প্রকাশ করে (যেমন প্রবিধান ২০২২-এর ধারা সংশোধনের বিজ্ঞপ্তি)। তাই নিয়ম নিয়ে দ্বিধা থাকলে সর্বশেষ বিজ্ঞপ্তিসহ প্রবিধান দেখো।",
      "অন্যের মুখে শোনা নিয়মে সিদ্ধান্ত নিও না — রেফার্ড, ইমপ্রুভমেন্ট বা পুনঃভর্তির মতো বিষয়ে প্রবিধান ও চলতি বিজ্ঞপ্তিই চূড়ান্ত।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "academic-calendar",
    "title_bn": "বর্ষপঞ্জি (Academic Calendar) ও বছর পরিকল্পনা",
    "category": "পড়াশোনা",
    "icon": "calendar",
    "body_bn": [
      "BTEB প্রতি বছর ডিপ্লোমা ইন ইঞ্জিনিয়ারিং শিক্ষাক্রমের বর্ষপঞ্জি প্রকাশ করে, যাতে ক্লাস, ফর্ম ফিলাপ, পরীক্ষা ও ফলাফলের সম্ভাব্য সময়সূচি থাকে।",
      "বর্ষপঞ্জি দেখে পুরো বছরের পরিকল্পনা করা যায়: কখন ফর্ম ফিলাপের টাকা জোগাড় করতে হবে, কখন পরীক্ষা, কখন ছুটি। তবে তারিখ বদলাতে পারে, তাই চূড়ান্ত তারিখের জন্য আলাদা বিজ্ঞপ্তি দেখতে হবে।",
      "নিজের প্রতিষ্ঠানের ক্লাস রুটিন ও ছুটির তালিকা বর্ষপঞ্জির সঙ্গে মিলিয়ে এই অ্যাপে ডেডলাইন যোগ করে রাখলে কোনো গুরুত্বপূর্ণ তারিখ মিস হবে না।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "exam-conduct-detail",
    "title_bn": "পরীক্ষার আচরণবিধি: যা করলে বিপদ",
    "category": "পরীক্ষা",
    "icon": "shield",
    "body_bn": [
      "পর্ব সমাপনী পরীক্ষা BTEB-এর নিয়মে হয়। পরীক্ষার হলে মোবাইল ফোন ও অননুমোদিত কাগজপত্র/নোট নেওয়া সম্পূর্ণ নিষিদ্ধ; ধরা পড়লে বহিষ্কারসহ শাস্তি হতে পারে এবং সেই পরীক্ষা বাতিল হয়ে যেতে পারে।",
      "প্রবেশপত্র ও রেজিস্ট্রেশন কার্ড ছাড়া পরীক্ষায় বসা যায় না। উত্তরপত্রে রোল/রেজিস্ট্রেশন নম্বর ভুল লিখলে ফলাফল স্থগিত বা ভুল হতে পারে, তাই প্রথমেই মিলিয়ে লেখো।",
      "অন্যের খাতা দেখা, কথা বলা বা পরীক্ষকের নির্দেশ অমান্য করলেও ব্যবস্থা নেওয়া হতে পারে। অনুপস্থিত ও বহিষ্কৃত পরীক্ষার্থীদের তথ্য প্রতিষ্ঠান বোর্ডে পাঠায়।",
      "কোনো কারণে পরীক্ষা দিতে না পারলে সঙ্গে সঙ্গে বিভাগীয় প্রধান/অধ্যক্ষের অফিসে জানাও এবং লিখিত আবেদন ও প্রমাণ সংরক্ষণ করো; পরের সুযোগ প্রবিধান ও বিজ্ঞপ্তি অনুযায়ী হবে।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "referred-improvement-detail",
    "title_bn": "রেফার্ড বনাম ইমপ্রুভমেন্ট: কোনটা কখন",
    "category": "পরীক্ষা",
    "icon": "flag",
    "body_bn": [
      "রেফার্ড মানে কোনো বিষয়ে অকৃতকার্য (ফেল) — সেই বিষয়ে আবার পরীক্ষা দিয়ে পাস করতেই হবে, নইলে সনদ পাওয়া যাবে না। ইমপ্রুভমেন্ট মানে পাস করা বিষয়ে গ্রেড ভালো করার জন্য আবার পরীক্ষা দেওয়া।",
      "দুটো ক্ষেত্রেই নির্ধারিত সময়ে ফর্ম ফিলাপ করে পরের পর্ব সমাপনী পরীক্ষার সঙ্গে সেই বিষয়ে পরীক্ষা দিতে হয়। কয়টি বিষয়ে ইমপ্রুভমেন্ট দেওয়া যাবে এবং গ্রেড কীভাবে গণনা হবে, তা প্রবিধান ২০২২ ও চলতি বিজ্ঞপ্তিতে দেখো।",
      "রেফার্ড থাকলে পরের সেমিস্টারে ক্লাস করা গেলেও (প্রবিধানের শর্ত অনুযায়ী) রেফার্ডের বিষয়গুলো আগে ক্লিয়ার করা জরুরি, নইলে শেষ পর্বে গিয়ে সনদ আটকে যায়।",
      "ফলাফল প্রকাশের পরপরই নিজের রেফার্ড/ইমপ্রুভমেন্টের বিষয়ের তালিকা লিখে রাখো এবং ফর্ম ফিলাপের বিজ্ঞপ্তির জন্য BTEB ও প্রতিষ্ঠানের নোটিশ খেয়াল করো।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "probation-dropout-detail",
    "title_bn": "প্রবেশন, ড্রপআউট ও পুনঃভর্তির সতর্কতা",
    "category": "পড়াশোনা",
    "icon": "back",
    "body_bn": [
      "একাধিক বিষয়ে রেফার্ড বা খুব কম GPA হলে প্রবিধান অনুযায়ী শিক্ষার্থীর অগ্রগতি আটকে যেতে পারে — একে সাধারণভাবে প্রবেশন/ঝুঁকিপূর্ণ অবস্থা বলা হয়। ঠিক কোন শর্তে কী হবে, তা প্রবিধান ২০২২-এ নির্ধারিত; সংখ্যা নিয়ে অন্যের কথায় ভরসা না করে প্রবিধান ও বিভাগ থেকে জেনে নাও।",
      "দীর্ঘদিন ক্লাসে অনুপস্থিত থাকলে বা ফর্ম ফিলাপ না করলে শিক্ষার্থী ড্রপআউট হিসেবে গণ্য হতে পারে। আবার পড়তে চাইলে পুনঃভর্তির (readmission) জন্য BTEB বিজ্ঞপ্তি অনুযায়ী আবেদন করতে হয় — সরকারি ও বেসরকারি প্রতিষ্ঠানের জন্য আলাদা বিজ্ঞপ্তি প্রকাশিত হয়।",
      "পুনঃভর্তির অনুমোদন প্রতিষ্ঠানের অধ্যক্ষের সুপারিশ ও বোর্ডের অনুমোদনের ওপর নির্ভর করে এবং নির্দিষ্ট সময়ের মধ্যেই আবেদন করতে হয়।",
      "অসুস্থতা বা পারিবারিক কারণে বিরতি নিতে হলে আগেই প্রতিষ্ঠানে লিখিতভাবে জানিয়ে রাখো, যাতে পরে পুনঃভর্তির সময় প্রমাণ থাকে।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "scholarship-process-detail",
    "title_bn": "উপবৃত্তি: তথ্য এন্ট্রি, হালনাগাদ ও যাচাই",
    "category": "ফি ও টাকা",
    "icon": "gift",
    "body_bn": [
      "কারিগরি শিক্ষা প্রতিষ্ঠানের শিক্ষার্থীদের উপবৃত্তি ও শিক্ষা উপকরণ ক্রয় সহায়তা কারিগরি ও মাদ্রাসা শিক্ষা বিভাগের নির্দেশিকা অনুযায়ী DTE-এর মাধ্যমে দেওয়া হয়। সব প্রতিষ্ঠান ও সব শিক্ষার্থী স্বয়ংক্রিয়ভাবে এর আওতায় আসে না — প্রতিষ্ঠানকে কার্যক্রমে অন্তর্ভুক্ত থাকতে হয়।",
      "প্রতি অর্থবছরে DTE বিজ্ঞপ্তি দিয়ে নতুন শিক্ষার্থীর তথ্য এন্ট্রি ও বিদ্যমান শিক্ষার্থীর তথ্য হালনাগাদের সময় জানায়। তথ্য এন্ট্রি/হালনাগাদ সাধারণত প্রতিষ্ঠানের মাধ্যমে হয়, তাই প্রতিষ্ঠানের নোটিশ ও অফিসের নির্দেশনা অনুসরণ করো।",
      "নিজের নাম, মোবাইল নম্বর ও ব্যাংক/মোবাইল ব্যাংকিং তথ্য ভুল থাকলে টাকা পেতে সমস্যা হতে পারে। তথ্য দেওয়ার সময় বানান ও নম্বর মিলিয়ে দাও এবং কোনো পরিবর্তন হলে প্রতিষ্ঠানকে জানাও।",
      "উপবৃত্তির পরিমাণ ও যোগ্যতার শর্ত নির্দেশিকা ও চলতি বিজ্ঞপ্তিতে থাকে — অফিসিয়াল নোটিশে দেখো। উপবৃত্তি পাইয়ে দেওয়ার নামে কেউ টাকা চাইলে তা প্রতারণা; DTE বা প্রতিষ্ঠানের অফিসে যাচাই করো।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "scholarship-types",
    "title_bn": "বৃত্তি ও আর্থিক সহায়তা খোঁজার সঠিক নিয়ম",
    "category": "ফি ও টাকা",
    "icon": "wallet",
    "body_bn": [
      "সরকারি উপবৃত্তি ছাড়াও বিভিন্ন সময়ে মেধাবৃত্তি, বিশেষ সহায়তা বা প্রতিষ্ঠানভিত্তিক ফি-ছাড়ের সুযোগ থাকতে পারে — কিন্তু প্রতিটির শর্ত ও আবেদন পদ্ধতি আলাদা বিজ্ঞপ্তিতে জানানো হয়।",
      "খোঁজার সঠিক জায়গা: নিজের প্রতিষ্ঠানের নোটিশ বোর্ড ও অফিস, DTE ওয়েবসাইট (techedu.gov.bd) এবং BTEB ওয়েবসাইট (bteb.gov.bd)। ফেসবুক পোস্ট বা অপরিচিত লিংক থেকে আবেদন কোরো না।",
      "আবেদনের সময় সাধারণত ফলাফলের কপি, আয়ের প্রমাণ বা অভিভাবকের তথ্য লাগতে পারে — তালিকা বিজ্ঞপ্তিতেই থাকে। কাগজপত্র আগে থেকে গুছিয়ে রাখলে সময়মতো আবেদন করা যায়।",
      "কোনো বৃত্তির জন্য ব্যক্তিগত মোবাইল নম্বরে টাকা পাঠাতে বললে থামো এবং অফিসিয়াল সূত্রে যাচাই করো।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "attachment-detail",
    "title_bn": "ইন্ডাস্ট্রিয়াল অ্যাটাচমেন্ট: ৮ম পর্ব, IA নম্বর ও রিপোর্ট",
    "category": "পড়াশোনা",
    "icon": "building",
    "body_bn": [
      "ডিপ্লোমা ইন ইঞ্জিনিয়ারিংয়ে ৮ম পর্বে ইন্ডাস্ট্রিয়াল অ্যাটাচমেন্ট (বাস্তব প্রশিক্ষণ) থাকে — শিল্প/প্রতিষ্ঠানে গিয়ে হাতে-কলমে কাজ শেখার এই পর্বের তথ্য প্রতিষ্ঠান BTEB-কে পাঠায়।",
      "অ্যাটাচমেন্টের নম্বর IA (Industrial Attachment/বাস্তব প্রশিক্ষণ) হিসেবে অনলাইনে বোর্ডে পাঠানো হয় এবং চূড়ান্ত ফলাফলে যোগ হয়। তাই উপস্থিতি, কাজের ডায়েরি/লগবুক ও রিপোর্ট যত্ন করে তৈরি করো।",
      "কোথায় অ্যাটাচমেন্ট হবে, কতদিন চলবে এবং রিপোর্টের ফরম্যাট কী — এসব প্রতিষ্ঠান ও বিভাগ থেকে জানানো হয়; টেকনোলজিভেদে নির্দেশিকা আলাদা হতে পারে।",
      "অ্যাটাচমেন্টের প্রতিষ্ঠানে ভালো আচরণ ও কাজের প্রমাণ (ছবি, সনদ/প্রত্যয়নপত্র) ভবিষ্যতে চাকরির আবেদনেও কাজে লাগে, তাই সংরক্ষণ করে রাখো।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "duet-admission-detail",
    "title_bn": "DUET-এ বিএসসি ভর্তি: যোগ্যতা ও পরীক্ষা বিস্তারিত",
    "category": "ক্যারিয়ার",
    "icon": "cap",
    "body_bn": [
      "DUET (ঢাকা প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়, গাজীপুর) শুধু ডিপ্লোমা ইন ইঞ্জিনিয়ারিং পাস করা শিক্ষার্থীদের বিএসসি ইঞ্জিনিয়ারিং/বি.আর্ক পড়ার সুযোগ দেয়। ভর্তি হয় প্রতিযোগিতামূলক ভর্তি পরীক্ষার মাধ্যমে।",
      "যোগ্যতা: BTEB বা সমমানের বোর্ড থেকে ডিপ্লোমা ইন ইঞ্জিনিয়ারিং পাস থাকতে হবে এবং DUET-এর বিভাগ অনুযায়ী নির্দিষ্ট টেকনোলজির ডিপ্লোমা লাগে — যেমন সিভিল বিভাগের জন্য সিভিল-সংশ্লিষ্ট টেকনোলজি। কোন বিভাগে কোন টেকনোলজি চলবে, তা ভর্তি বিজ্ঞপ্তিতে দেখো।",
      "DUET-এ সাধারণত ১ম বর্ষ ২য় সেমিস্টারে ভর্তি নেওয়া হয় (ডিপ্লোমা পটভূমির কারণে ১ম সেমিস্টার অব্যাহতি)। আসন সংখ্যা, ন্যূনতম CGPA ও আবেদনের তারিখ প্রতি বছরের ভর্তি বিজ্ঞপ্তিতে থাকে — অফিসিয়াল নোটিশে দেখো।",
      "ভর্তি বিজ্ঞপ্তি, যোগ্য প্রার্থীর তালিকা ও পরীক্ষার সময়সূচি DUET ওয়েবসাইটের Admission Notices পাতায় প্রকাশিত হয়। প্রস্তুতির জন্য ডিপ্লোমার মূল বিষয়গুলোর পাশাপাশি গণিত, পদার্থ, রসায়ন ও ইংরেজির ভিত্তি মজবুত করো।"
    ],
    "source_label": "DUET ভর্তি বিজ্ঞপ্তি (ঢাকা প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়)",
    "source_url": "https://duet.ac.bd/notice/admission-notices",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "job-sectors-detail",
    "title_bn": "টেকনোলজি অনুযায়ী চাকরির ক্ষেত্র",
    "category": "ক্যারিয়ার",
    "icon": "users",
    "body_bn": [
      "ডিপ্লোমা শেষে চাকরির ক্ষেত্র টেকনোলজি অনুযায়ী আলাদা: সিভিলদের নির্মাণ ও অবকাঠামো, ইলেকট্রিক্যালদের বিদ্যুৎ ও শিল্পকারখানা, কম্পিউটারদের আইটি ও সফটওয়্যার সাপোর্ট, মেকানিক্যালদের উৎপাদন ও রক্ষণাবেক্ষণ — এভাবে প্রতিটি টেকনোলজির নিজস্ব খাত আছে।",
      "সরকারি খাতের পাশাপাশি বেসরকারি শিল্প, নির্মাণ প্রতিষ্ঠান, বিদ্যুৎ বিতরণ, টেলিকম, গার্মেন্টস ও সেবা খাতে ডিপ্লোমাধারীদের চাহিদা থাকে। অ্যাটাচমেন্টের অভিজ্ঞতা ও ব্যবহারিক দক্ষতা এখানে বড় ভূমিকা রাখে।",
      "নিজের টেকনোলজির চাকরির ক্ষেত্র এই অ্যাপের বিভাগ (টেকনোলজি) অংশে দেখা যায়। পড়ার সময় থেকেই সেই খাতের প্রয়োজনীয় সফটওয়্যার ও দক্ষতা শিখতে থাকো।",
      "চাকরির বিজ্ঞপ্তি সবসময় সংশ্লিষ্ট প্রতিষ্ঠানের অফিসিয়াল ওয়েবসাইটে যাচাই করো; টাকা দিয়ে চাকরি পাইয়ে দেওয়ার প্রতিশ্রুতি প্রতারণা।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "govt-job-eligibility-detail",
    "title_bn": "সরকারি চাকরি: যোগ্যতা ও আবেদন যাচাই",
    "category": "ক্যারিয়ার",
    "icon": "building",
    "body_bn": [
      "ডিপ্লোমা ইন ইঞ্জিনিয়ারিং পাস করলে সরকারি চাকরিতে উপ-সহকারী প্রকৌশলী ও সমমানের পদে আবেদন করা যায়। বিভিন্ন মন্ত্রণালয়, অধিদপ্তর, সিটি কর্পোরেশন, পৌরসভা ও স্বায়ত্তশাসিত প্রতিষ্ঠানে এই পদে নিয়োগ হয়।",
      "প্রতিটি নিয়োগ বিজ্ঞপ্তিতে শিক্ষাগত যোগ্যতা (কোন টেকনোলজি), বয়সসীমা, গ্রেড/বেতন স্কেল ও আবেদন পদ্ধতি আলাদাভাবে উল্লেখ থাকে। এক বিজ্ঞপ্তির শর্ত অন্য বিজ্ঞপ্তিতে প্রযোজ্য নাও হতে পারে — আবেদনের আগে পুরো বিজ্ঞপ্তি পড়ো।",
      "আবেদনের সময় সাধারণত সনদ, ট্রান্সক্রিপ্ট, ছবি ও পরিচয়পত্রের তথ্য লাগে এবং লিখিত/মৌখিক পরীক্ষা হয়। মূল কাগজপত্র যাচাইয়ের সময় দেখাতে হয়, তাই সব ডকুমেন্ট ঠিকঠাক রাখো।",
      "নিয়োগের খবর সংশ্লিষ্ট প্রতিষ্ঠানের অফিসিয়াল ওয়েবসাইটে যাচাই করো। কেউ টাকার বিনিময়ে সরকারি চাকরির গ্যারান্টি দিলে তা প্রতারণা — সাবধান থাকো।"
    ],
    "source_label": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "source_url": "https://techedu.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "certificate-transcript-testimonial",
    "title_bn": "সনদ, সাময়িক সনদ, ট্রান্সক্রিপ্ট ও প্রশংসাপত্র",
    "category": "ডকুমেন্ট",
    "icon": "result",
    "body_bn": [
      "সব পর্বের ফলাফল চূড়ান্ত হলে BTEB মূল সনদপত্র (Certificate) ও নম্বরপত্র/ট্রান্সক্রিপ্ট দেয়, যা প্রতিষ্ঠানের মাধ্যমে সংগ্রহ করতে হয়। BTEB ৮ম পর্বের শিক্ষার্থীদের সাময়িক সনদ ও নম্বরপত্র প্রাপ্তি নিয়ে বিজ্ঞপ্তি প্রকাশ করে।",
      "সাময়িক সনদ (Provisional Certificate) মূল সনদ আসার আগে চাকরি বা উচ্চশিক্ষায় আবেদনের কাজে ব্যবহার করা যায়, যেখানে তা গ্রহণযোগ্য।",
      "প্রশংসাপত্র/চারিত্রিক সনদ (Testimonial) প্রতিষ্ঠান থেকে দেওয়া হয় — এতে শিক্ষার্থীর আচরণ ও অধ্যয়নের তথ্য থাকে। চাকরি ও ভর্তিতে প্রায়ই এটি লাগে।",
      "সনদ সংগ্রহের আগে লাইব্রেরি ছাড়পত্র ও বকেয়া ফি পরিশোধের বিষয়টি প্রতিষ্ঠান থেকে জেনে নাও। মূল সনদের স্ক্যান কপি নিরাপদে সংরক্ষণ করো, কিন্তু মূল কপি কাউকে দিয়ে দিও না।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "certificate-verification-correction",
    "title_bn": "সনদ সত্যায়ন ও শিক্ষার্থী তথ্য সংশোধন",
    "category": "ডকুমেন্ট",
    "icon": "check",
    "body_bn": [
      "BTEB-এর ই-সেবার মাধ্যমে শিক্ষার্থী তথ্য সংশোধন (রেজিস্ট্রেশন কার্ড, প্রবেশপত্র, সনদপত্র ও নম্বরপত্রে নাম/তথ্যের ভুল) সংক্রান্ত সেবা দেওয়া হয়। ভুল ধরা পড়লে দেরি না করে প্রতিষ্ঠানের মাধ্যমে আবেদন করো।",
      "বিদেশগামী নাগরিকদের জন্য সার্টিফিকেট সত্যায়নের সেবাও BTEB-এর ই-সেবায় উল্লেখ আছে। বিদেশে চাকরি/পড়াশোনার জন্য সত্যায়ন লাগলে অফিসিয়াল পদ্ধতি অনুসরণ করো।",
      "সংশোধনের জন্য সাধারণত এসএসসির সনদ, জন্ম নিবন্ধনসহ প্রমাণপত্র লাগে — প্রয়োজনীয় কাগজের তালিকা ই-সেবা/প্রতিষ্ঠান থেকে জেনে নাও। ফি থাকলে তা অফিসিয়াল পদ্ধতিতেই পরিশোধ করো।",
      "নাম বা জন্মতারিখের ভুল সনদে থেকে গেলে চাকরি ও পাসপোর্টসহ সব জায়গায় সমস্যা হয়, তাই রেজিস্ট্রেশনের সময়ই তথ্য মিলিয়ে নেওয়া সবচেয়ে ভালো।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "tc-migration-detail",
    "title_bn": "বদলি ভর্তি (TC/Transfer) ধাপে ধাপে",
    "category": "পড়াশোনা",
    "icon": "share",
    "body_bn": [
      "এক পলিটেকনিক থেকে অন্য পলিটেকনিকে বদলি হতে চাইলে BTEB-এর বদলি সংক্রান্ত বিজ্ঞপ্তি অনুযায়ী আবেদন করতে হয়। প্রতি বছর ডিপ্লোমা পর্যায়ের শিক্ষার্থীদের বদলির বিজ্ঞপ্তি প্রকাশিত হয়; টেকনোলজিভেদে আলাদা বিজ্ঞপ্তিও হতে পারে।",
      "বদলি সাধারণত একই টেকনোলজি ও একই পর্বে, গন্তব্য প্রতিষ্ঠানে আসন খালি থাকা সাপেক্ষে হয়। অনুমোদন ছাড়া নিজে নিজে প্রতিষ্ঠান বদলালে রেজিস্ট্রেশন ও ফলাফলে জটিলতা তৈরি হয়।",
      "ধাপগুলো সাধারণত এমন: বর্তমান প্রতিষ্ঠানে আবেদন → অধ্যক্ষের সুপারিশ/ছাড়পত্র → বোর্ডের অনুমোদন → নতুন প্রতিষ্ঠানে ভর্তি সম্পন্ন। সময়সীমা ও শর্ত বিজ্ঞপ্তিতে থাকে — অফিসিয়াল নোটিশে দেখো।",
      "বদলির আগে নতুন প্রতিষ্ঠানে হোস্টেল, শিফট ও যাতায়াতের বিষয়গুলো যাচাই করে নাও, যাতে পরে আবার সমস্যায় পড়তে না হয়।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "board-challenge-detail",
    "title_bn": "পুনঃনিরীক্ষণ (বোর্ড চ্যালেঞ্জ) ধাপে ধাপে",
    "category": "পরীক্ষা",
    "icon": "search",
    "body_bn": [
      "ফলাফলে ভুল আছে মনে হলে BTEB-এর পুনঃনিরীক্ষণ (Re-scrutiny) প্রক্রিয়ায় আবেদন করা যায়। ফলাফল প্রকাশের বিজ্ঞপ্তির সঙ্গেই পুনঃনিরীক্ষণের নিয়ম ও সময়সীমা জানানো হয়।",
      "পুনঃনিরীক্ষণে উত্তরপত্র আবার যাচাই/পুনর্মূল্যায়ন করা হয় এবং প্রয়োজনে সংশোধিত ফলাফল প্রকাশিত হয়। ফল বদলাবেই এমন নিশ্চয়তা নেই — নম্বর যোগে ভুল বা অনমূল্যায়িত অংশ থাকলেই সাধারণত পরিবর্তন আসে।",
      "আবেদন ও ফি জমা দেওয়ার পদ্ধতি বিজ্ঞপ্তিতে থাকে; কোনো কোনো ক্ষেত্রে ফি সোনালী সেবা গেটওয়ের মাধ্যমে পাঠানো হয়। ফি-এর পরিমাণ অফিসিয়াল নোটিশে দেখো।",
      "সময়সীমা খুব কম থাকে, তাই ফলাফল পাওয়ার দিনই সিদ্ধান্ত নাও এবং আবেদনের প্রমাণ সংরক্ষণ করো। সংশোধিত ফলাফল BTEB ওয়েবসাইট ও অফিসিয়াল রেজাল্ট সাইটে প্রকাশিত হয়।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "form-fillup-detail",
    "title_bn": "ফর্ম ফিলাপ ধাপে ধাপে (অনলাইন)",
    "category": "পরীক্ষা",
    "icon": "form",
    "body_bn": [
      "প্রতি পর্ব সমাপনী পরীক্ষার আগে BTEB ফর্ম ফিলাপের বিজ্ঞপ্তি দেয়। এখন ফর্ম ফিলাপ, প্রবেশপত্র এবং TC/PC/PF ও IA নম্বর অনলাইনে পাঠানো হয় — প্রতিষ্ঠানের মাধ্যমে এই কাজ সম্পন্ন হয়।",
      "ধাপগুলো: বিজ্ঞপ্তি দেখা → প্রতিষ্ঠানে ফি জমা (পরিমাণ বিজ্ঞপ্তি/প্রতিষ্ঠানের নোটিশে) → নিজের তথ্য (নাম, রোল, রেজিস্ট্রেশন, বিষয়) যাচাই → রসিদ সংরক্ষণ। রেফার্ড/ইমপ্রুভমেন্টের বিষয় থাকলে সেগুলো ফর্মে আছে কিনা অবশ্যই মিলিয়ে নাও।",
      "নির্ধারিত সময়ের মধ্যে ফর্ম ফিলাপ না করলে সেই পর্বের পরীক্ষায় বসা যায় না। সময় বাড়ানো হলে BTEB আলাদা বিজ্ঞপ্তি দেয়, কিন্তু তার ওপর নির্ভর করে দেরি কোরো না।",
      "ফর্ম ফিলাপের পর প্রবেশপত্র পেলে নাম, ছবি, রোল, রেজিস্ট্রেশন ও বিষয়ের তালিকা মিলিয়ে দেখো; ভুল থাকলে সঙ্গে সঙ্গে প্রতিষ্ঠানকে জানাও।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "admit-registration-card-detail",
    "title_bn": "প্রবেশপত্র ও রেজিস্ট্রেশন কার্ড: পার্থক্য ও ডুপ্লিকেট",
    "category": "পরীক্ষা",
    "icon": "card",
    "body_bn": [
      "রেজিস্ট্রেশন কার্ড হলো BTEB-তে শিক্ষার্থী হিসেবে নিবন্ধনের প্রমাণ — এতে রেজিস্ট্রেশন নম্বর থাকে এবং পুরো ডিপ্লোমা জীবনে এটি লাগে। প্রবেশপত্র (Admit Card) প্রতি পর্বের পরীক্ষার জন্য আলাদাভাবে দেওয়া হয়।",
      "পরীক্ষার হলে সাধারণত দুটোই সঙ্গে রাখতে হয়। প্রবেশপত্রে পরীক্ষার বিষয় ও সময়সূচির তথ্য থাকে; ভুল থাকলে পরীক্ষার আগেই প্রতিষ্ঠান থেকে সংশোধন করিয়ে নাও।",
      "রেজিস্ট্রেশন কার্ড হারিয়ে গেলে ডুপ্লিকেট রেজিস্ট্রেশনের জন্য BTEB বিজ্ঞপ্তি অনুযায়ী প্রতিষ্ঠানের মাধ্যমে আবেদন করতে হয়। প্রবেশপত্র হারালে প্রতিষ্ঠান থেকে আবার সংগ্রহের ব্যবস্থা করো।",
      "দুটি কার্ডেরই ছবি/স্ক্যান নিজের কাছে সংরক্ষণ করে রাখো, যাতে নম্বর ভুলে গেলে বা হারালে দ্রুত ব্যবস্থা নেওয়া যায়।"
    ],
    "source_label": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "source_url": "https://bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "gpa-cgpa-rules-detail",
    "title_bn": "GPA/CGPA নিয়ম, TC-PC-PF ও নম্বর সংশোধন",
    "category": "পরীক্ষা",
    "icon": "calc",
    "body_bn": [
      "প্রতিটি বিষয়ের নম্বর কয়েকটি অংশে ভাগ থাকে: TC (তত্ত্বীয় ধারাবাহিক মূল্যায়ন), PC (ব্যবহারিক ধারাবাহিক মূল্যায়ন), PF (ব্যবহারিক চূড়ান্ত) এবং IA (বাস্তব প্রশিক্ষণ)। প্রতিষ্ঠান এই নম্বর অনলাইনে BTEB-তে পাঠায়।",
      "GPA হিসাব হয় বিষয়ের গ্রেড পয়েন্ট ও ক্রেডিটের ভারিত গড়ে; CGPA হলো সব পর্বের সামগ্রিক হিসাব। সর্বোচ্চ গ্রেড পয়েন্ট ৪.০০। কোনো বিষয়ে রেফার্ড থাকলে তা পাস না করা পর্যন্ত চূড়ান্ত CGPA সম্পূর্ণ হয় না।",
      "কোনো নম্বর বাদ পড়লে (missing) প্রতিষ্ঠান BTEB-এর নির্ধারিত পদ্ধতিতে তা পাঠাতে পারে — এ বিষয়ে বোর্ড বিজ্ঞপ্তি দেয়। ফলাফলে 'অসম্পূর্ণ' বা নম্বর অনুপস্থিত দেখলে প্রথমে প্রতিষ্ঠানের পরীক্ষা শাখায় যোগাযোগ করো।",
      "নিজের GPA এই অ্যাপের ক্যালকুলেটরে যাচাই করা যায়, তবে অফিসিয়াল ফলাফলই চূড়ান্ত। গ্রেডের সীমা ও হিসাবের বিস্তারিত নিয়ম প্রবিধান ২০২২-এ আছে।"
    ],
    "source_label": "BTEB অফিসিয়াল রেজাল্ট সাইট",
    "source_url": "https://result.bteb.gov.bd",
    "verified_at": "2026-12-27"
  },
  {
    "slug": "result-types-detail",
    "title_bn": "ফলাফলের ধরন: নিয়মিত, অনিয়মিত ও সংশোধিত",
    "category": "পরীক্ষা",
    "icon": "result",
    "body_bn": [
      "নিয়মিত (Regular) মানে নির্ধারিত পর্বের সব বিষয়ে প্রথমবার পরীক্ষা দেওয়া। অনিয়মিত (Irregular) মানে আগের পর্বের রেফার্ড/বকেয়া বিষয়ে পরে পরীক্ষা দেওয়া।",
      "ফলাফল প্রকাশের পর পুনঃনিরীক্ষণ বা নম্বর সংশোধনের কারণে সংশোধিত (Revised/Correction) ফলাফল প্রকাশিত হতে পারে। তাই ফলাফল দেখার সময় সর্বশেষ সংশোধিত তালিকাটি দেখছো কিনা নিশ্চিত হও।",
      "অফিসিয়াল ফলাফল BTEB ওয়েবসাইট ও result.bteb.gov.bd-তে প্রকাশিত হয়। এই অ্যাপে রোল/রেজিস্ট্রেশন দিয়ে অফিসিয়াল সাইটেই ফলাফল দেখা যায়; তথ্য অ্যাপে সংরক্ষণ হয় না।",
      "ফলাফলের স্ক্রিনশট/কপি সংরক্ষণ করে রাখো এবং রেফার্ড থাকলে পরের ফর্ম ফিলাপের বিজ্ঞপ্তির জন্য প্রস্তুত থাকো।"
    ],
    "source_label": "BTEB অফিসিয়াল রেজাল্ট সাইট",
    "source_url": "https://result.bteb.gov.bd",
    "verified_at": "2026-12-27"
  }
];

export const FAQS: Faq[] = [
  {
    "question_bn": "ডিপ্লোমা করতে কত বছর লাগে?",
    "answer_bn": "সাধারণত ৪ বছর, মোট ৮টি সেমিস্টার। রেফার্ড থাকলে সেই বিষয় পাস করতে অতিরিক্ত সময় লাগতে পারে।"
  },
  {
    "question_bn": "এসএসসির পরই কি ভর্তি হওয়া যায়?",
    "answer_bn": "হ্যাঁ, এসএসসি বা সমমানের পরীক্ষায় উত্তীর্ণ হলেই আবেদন করা যায়। ন্যূনতম জিপিএসহ শর্ত প্রতি বছরের ভর্তি সার্কুলারে থাকে।"
  },
  {
    "question_bn": "গণিতে কত জিপিএ লাগে?",
    "answer_bn": "এই শর্ত নিয়ে বিভিন্ন সূত্রে ভিন্ন তথ্য পাওয়া যায় এবং বছরভেদে বদলাতে পারে। চলতি বছরের BTEB ভর্তি সার্কুলারই চূড়ান্ত — আবেদনের আগে সেটি দেখে নিন।"
  },
  {
    "question_bn": "সরকারি পলিটেকনিকে ভর্তি পরীক্ষা হয় কি?",
    "answer_bn": "ভর্তি পদ্ধতি (পরীক্ষা/মেধা তালিকা) প্রতি বছরের সার্কুলারে নির্ধারণ করা হয়। আবেদনের আগে সার্কুলার পড়ে নিন।"
  },
  {
    "question_bn": "১ম শিফট আর ২য় শিফটের মধ্যে পার্থক্য কী?",
    "answer_bn": "শুধু ক্লাসের সময়ে পার্থক্য — ১ম শিফট সকালে, ২য় শিফট দুপুরের পর। পাঠ্যক্রম ও সনদের মান একই।"
  },
  {
    "question_bn": "রেফার্ড এলে কী হয়?",
    "answer_bn": "ওই বিষয়ে পরবর্তী নির্ধারিত পরীক্ষায় আবার অংশ নিয়ে পাস করতে হয়। ততদিন ফলাফল অসম্পূর্ণ থাকে এবং CGPA চূড়ান্ত হয় না।"
  },
  {
    "question_bn": "রেফার্ড থাকলে পরের সেমিস্টারে ওঠা যায় কি?",
    "answer_bn": "প্রবিধান ও প্রতিষ্ঠানের নিয়ম অনুযায়ী নির্ধারিত হয়। নিজের প্রতিষ্ঠানের পরীক্ষা শাখা থেকে জেনে নিন।"
  },
  {
    "question_bn": "GPA আর CGPA-র পার্থক্য কী?",
    "answer_bn": "GPA একটি সেমিস্টারের ফলাফল, CGPA সব সেমিস্টারের সামগ্রিক গড়। সর্বোচ্চ মান ৪.০০।"
  },
  {
    "question_bn": "রেজাল্ট কোথায় দেখব?",
    "answer_bn": "BTEB-এর অফিসিয়াল রেজাল্ট সাইট result.bteb.gov.bd-তে রোল ও রেজিস্ট্রেশন নম্বর দিয়ে। এই অ্যাপ থেকেও সরাসরি দেখা যায়।"
  },
  {
    "question_bn": "বোর্ড চ্যালেঞ্জ কখন করা যায়?",
    "answer_bn": "ফল প্রকাশের পর বোর্ডের নোটিশে দেওয়া নির্দিষ্ট সময়ের মধ্যে অনলাইনে আবেদন করতে হয়।"
  },
  {
    "question_bn": "ফর্ম ফিলাপ মিস হলে কী হবে?",
    "answer_bn": "দেরিতে ফর্ম ফিলাপের সুযোগ থাকলে জরিমানা লাগতে পারে; সুযোগ না থাকলে ওই সেমিস্টারের পরীক্ষা দেওয়া যায় না। তারিখ মিস না করাই ভালো।"
  },
  {
    "question_bn": "প্রবেশপত্র হারিয়ে গেলে?",
    "answer_bn": "প্রতিষ্ঠানের পরীক্ষা শাখায় জানান; যাচাই করে ডুপ্লিকেট দেওয়ার ব্যবস্থা থাকতে পারে। ছবি তুলে রাখলে প্রক্রিয়া সহজ হয়।"
  },
  {
    "question_bn": "রেজিস্ট্রেশন নম্বর কোথায় পাব?",
    "answer_bn": "রেজিস্ট্রেশন কার্ডে থাকে এবং প্রবেশপত্রেও উল্লেখ থাকে। এটি পুরো ডিপ্লোমা জীবনে একই থাকে।"
  },
  {
    "question_bn": "উপবৃত্তি কারা পায়?",
    "answer_bn": "সাধারণত মেধা ও আর্থিক অবস্থার ভিত্তিতে দেওয়া হয়। আবেদনের সময় ও শর্ত প্রতিষ্ঠানের নোটিশে জানানো হয়।"
  },
  {
    "question_bn": "সেমিস্টার ফি কত?",
    "answer_bn": "ফির পরিমাণ সরকারি নির্দেশনা অনুযায়ী নির্ধারিত হয় এবং বদলাতে পারে। নিজের প্রতিষ্ঠানের অফিসিয়াল নোটিশ থেকে নিশ্চিত পরিমাণ জেনে নিন — অনুমানের ওপর ফি জমা দেবেন না।"
  },
  {
    "question_bn": "প্রতিষ্ঠান বদলি (টিসি) করা যায় কি?",
    "answer_bn": "বোর্ডের নিয়ম ও আসন খালি থাকা সাপেক্ষে নির্দিষ্ট সময়ে সম্ভব হতে পারে। প্রতিষ্ঠানের অফিস থেকে বর্তমান নিয়ম জানুন।"
  },
  {
    "question_bn": "ইন্টার্নশিপ/অ্যাটাচমেন্ট কখন হয়?",
    "answer_bn": "সাধারণত শেষ সেমিস্টারে (৮ম) শিল্পপ্রতিষ্ঠান বা সংশ্লিষ্ট কর্মক্ষেত্রে করতে হয়, যা পাঠ্যক্রমের অংশ।"
  },
  {
    "question_bn": "ডিপ্লোমার পর বিএসসি করা যায় কি?",
    "answer_bn": "হ্যাঁ। DUETসহ বিভিন্ন বিশ্ববিদ্যালয়ে ডিপ্লোমাধারীদের জন্য বিএসসি ইঞ্জিনিয়ারিংয়ের সুযোগ রয়েছে; শর্ত প্রতিষ্ঠানভেদে আলাদা।"
  },
  {
    "question_bn": "DUET-এ ভর্তি কীভাবে হয়?",
    "answer_bn": "প্রতিযোগিতামূলক ভর্তি পরীক্ষার মাধ্যমে। যোগ্যতা ও তারিখ প্রতি বছর DUET-এর বিজ্ঞপ্তিতে প্রকাশিত হয়।"
  },
  {
    "question_bn": "সরকারি চাকরিতে কোন পদে আবেদন করা যায়?",
    "answer_bn": "মূলত উপ-সহকারী প্রকৌশলী পদে। নিয়োগ বিজ্ঞপ্তি BPSC ও সংশ্লিষ্ট দপ্তরের অফিসিয়াল ওয়েবসাইটে প্রকাশিত হয়।"
  },
  {
    "question_bn": "সনদপত্র কখন পাওয়া যায়?",
    "answer_bn": "সব সেমিস্টার শেষ ও ফলাফল চূড়ান্ত হওয়ার পর প্রতিষ্ঠানের মাধ্যমে BTEB-এর সনদ সংগ্রহ করতে হয়।"
  },
  {
    "question_bn": "সনদ হারিয়ে গেলে কী করব?",
    "answer_bn": "প্রতিষ্ঠানের মাধ্যমে বোর্ডে ডুপ্লিকেট সনদের আবেদন করতে হয়। স্ক্যান কপি থাকলে প্রক্রিয়া সহজ হয়।"
  },
  {
    "question_bn": "নামে ভুল থাকলে সংশোধন করা যায় কি?",
    "answer_bn": "হ্যাঁ, প্রতিষ্ঠানের মাধ্যমে বোর্ডে আবেদন করে সংশোধন করা যায়। ভুল দেখলেই দ্রুত অফিসে যোগাযোগ করুন।"
  },
  {
    "question_bn": "হোস্টেল পাওয়া যাবে কি?",
    "answer_bn": "অনেক প্রতিষ্ঠানে হোস্টেল আছে, তবে আসন সীমিত। ভর্তির পর প্রতিষ্ঠানের নিয়ম অনুযায়ী আবেদন করতে হয়।"
  },
  {
    "question_bn": "মহিলা পলিটেকনিক কোথায় কোথায় আছে?",
    "answer_bn": "ঢাকা, চট্টগ্রাম, খুলনা ও রাজশাহীতে সরকারি মহিলা পলিটেকনিক ইনস্টিটিউট রয়েছে। অন্যান্য সরকারি পলিটেকনিকেও ছাত্রীরা পড়তে পারে।"
  },
  {
    "question_bn": "বেসরকারি পলিটেকনিকে ভর্তি নিরাপদ কি?",
    "answer_bn": "প্রতিষ্ঠান ও টেকনোলজি BTEB অনুমোদিত কিনা যাচাই করে ভর্তি হলে নিরাপদ। মোট খরচ আগেই লিখিতভাবে জেনে নিন।"
  },
  {
    "question_bn": "ক্লাসে উপস্থিতি কতটা জরুরি?",
    "answer_bn": "খুবই জরুরি — ধারাবাহিক মূল্যায়নের নম্বর ও পরীক্ষায় অংশগ্রহণে প্রভাব পড়তে পারে।"
  },
  {
    "question_bn": "প্র্যাকটিক্যাল খাতায় সই না নিলে?",
    "answer_bn": "ব্যবহারিক নম্বর কমতে পারে। প্রতিটি জব শেষ করে সময়মতো শিক্ষকের সই নেওয়া উচিত।"
  },
  {
    "question_bn": "অফিসিয়াল নোটিশ কোথায় যাচাই করব?",
    "answer_bn": "bteb.gov.bd, techedu.gov.bd ও btebadmission.gov.bd — এই অফিসিয়াল ওয়েবসাইটগুলোতে। এই অ্যাপের নোটিশেও মূল লিংক দেওয়া থাকে।"
  },
  {
    "question_bn": "কেউ টাকা চাইলে কী করব?",
    "answer_bn": "ভর্তি/উপবৃত্তি/চাকরির নামে ব্যক্তিগত নম্বরে টাকা পাঠাবেন না। আগে অফিসিয়াল ওয়েবসাইট ও প্রতিষ্ঠানের অফিসে যাচাই করুন।"
  },
  {
    "question_bn": "এই অ্যাপে আমার রোল/রেজিস্ট্রেশন সংরক্ষণ হয় কি?",
    "answer_bn": "না। রেজাল্ট দেখার সময় রোল/রেজিস্ট্রেশন শুধু অফিসিয়াল সাইটে পাঠানো হয়, অ্যাপে সংরক্ষণ করা হয় না। নিজে চাইলে রেজাল্ট সেভ করে রাখতে পারেন।"
  },
  {
    "question_bn": "ফি জমার রসিদ কেন রাখব?",
    "answer_bn": "ভবিষ্যতে বকেয়া নিয়ে প্রশ্ন উঠলে রসিদই প্রমাণ। ছবি তুলে এই অ্যাপের ডকুমেন্ট অংশে রেখে দিন।"
  },
  {
    "question_bn": "মাইগ্রেশন হলে কি আগের প্রতিষ্ঠানেই ভর্তি হতে হবে?",
    "answer_bn": "না। মাইগ্রেশনে চয়েসের ওপরের প্রতিষ্ঠান/টেকনোলজি পেলে সেখানেই ভর্তি সম্পন্ন করতে হয়। প্রতিটি পর্যায়ের ফলাফল ভর্তি পোর্টালে দেখো। (সূত্র: BTEB ভর্তি পোর্টাল, btebadmission.gov.bd, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "question_bn": "সরাসরি ৩য় পর্বে ভর্তি হওয়া যায় কি?",
    "answer_bn": "শূন্য আসন থাকলে BTEB বিজ্ঞপ্তি দিয়ে ৩য়/৪র্থ পর্বে সরাসরি ভর্তির সুযোগ দিতে পারে। যোগ্যতা ও আসন সেই বিজ্ঞপ্তিতেই থাকে। (সূত্র: BTEB, bteb.gov.bd, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "question_bn": "প্রবিধান ২০২২ কোথায় পাব?",
    "answer_bn": "BTEB ওয়েবসাইটের 'সিলেবাস/কোর্স স্ট্রাকচার/প্রবিধান' পাতায় ডিপ্লোমা ইন ইঞ্জিনিয়ারিংয়ের কোর্স স্ট্রাকচার, সিলেবাস ও প্রবিধান ২০২২ প্রকাশিত আছে। (সূত্র: BTEB, bteb.gov.bd, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "question_bn": "বর্ষপঞ্জি কেন দরকার?",
    "answer_bn": "BTEB-এর বর্ষপঞ্জিতে ক্লাস, ফর্ম ফিলাপ ও পরীক্ষার সম্ভাব্য সময় থাকে — বছর পরিকল্পনায় কাজে লাগে। চূড়ান্ত তারিখ আলাদা বিজ্ঞপ্তিতে আসে। (সূত্র: BTEB, bteb.gov.bd, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "question_bn": "পরীক্ষার হলে মোবাইল ধরা পড়লে কী হবে?",
    "answer_bn": "বহিষ্কারসহ শাস্তি হতে পারে এবং পরীক্ষা বাতিল হতে পারে। মোবাইল ও নোট হলে নেওয়া সম্পূর্ণ নিষিদ্ধ। (সূত্র: BTEB, bteb.gov.bd, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "question_bn": "রেফার্ড আর ইমপ্রুভমেন্টের পার্থক্য কী?",
    "answer_bn": "রেফার্ড মানে ফেল করা বিষয়ে আবার পরীক্ষা দিয়ে পাস করতেই হবে; ইমপ্রুভমেন্ট মানে পাস করা বিষয়ে গ্রেড ভালো করতে আবার পরীক্ষা। শর্ত প্রবিধানে দেখো। (সূত্র: BTEB, bteb.gov.bd, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "question_bn": "ড্রপআউট হলে আবার ভর্তি হওয়া যায় কি?",
    "answer_bn": "পুনঃভর্তির বিজ্ঞপ্তি অনুযায়ী আবেদন করা যায়; অনুমোদন অধ্যক্ষের সুপারিশ ও বোর্ডের সিদ্ধান্তের ওপর নির্ভর করে। (সূত্র: BTEB, bteb.gov.bd, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "question_bn": "উপবৃত্তির তথ্য হালনাগাদ না করলে কী হবে?",
    "answer_bn": "তথ্য ভুল/পুরনো থাকলে উপবৃত্তির টাকা পেতে সমস্যা হতে পারে। প্রতি অর্থবছরে DTE-এর বিজ্ঞপ্তি অনুযায়ী প্রতিষ্ঠানের মাধ্যমে তথ্য এন্ট্রি/হালনাগাদ করো। (সূত্র: DTE, techedu.gov.bd, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "question_bn": "অ্যাটাচমেন্টের নম্বর কি ফলাফলে যোগ হয়?",
    "answer_bn": "হ্যাঁ, IA (বাস্তব প্রশিক্ষণ) নম্বর অনলাইনে বোর্ডে পাঠানো হয় এবং চূড়ান্ত ফলাফলে যোগ হয়। (সূত্র: BTEB, bteb.gov.bd, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "question_bn": "DUET-এ কোন সেমিস্টারে ভর্তি নেওয়া হয়?",
    "answer_bn": "সাধারণত ১ম বর্ষ ২য় সেমিস্টারে; ডিপ্লোমা পটভূমির কারণে ১ম সেমিস্টার অব্যাহতি দেওয়া হয়। বিস্তারিত ভর্তি বিজ্ঞপ্তিতে দেখো। (সূত্র: DUET, duet.ac.bd, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "question_bn": "DUET-এ যেকোনো টেকনোলজি থেকে যেকোনো বিভাগে আবেদন করা যায় কি?",
    "answer_bn": "না, বিভাগ অনুযায়ী নির্দিষ্ট টেকনোলজির ডিপ্লোমা লাগে। কোন বিভাগে কোন টেকনোলজি চলবে তা ভর্তি বিজ্ঞপ্তিতে থাকে। (সূত্র: DUET, duet.ac.bd, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "question_bn": "সাময়িক সনদ দিয়ে চাকরিতে আবেদন করা যায় কি?",
    "answer_bn": "যেখানে গ্রহণযোগ্য, সেখানে মূল সনদ আসার আগে সাময়িক সনদ ও নম্বরপত্র দিয়ে আবেদন করা যায়। নিয়োগ বিজ্ঞপ্তির শর্ত দেখো। (সূত্র: BTEB, bteb.gov.bd, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "question_bn": "সনদে নামের বানান ভুল থাকলে কী করব?",
    "answer_bn": "BTEB-এর ই-সেবায় শিক্ষার্থী তথ্য সংশোধনের সেবা আছে; প্রতিষ্ঠানের মাধ্যমে প্রমাণপত্রসহ আবেদন করো। (সূত্র: BTEB, bteb.gov.bd, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "question_bn": "বিদেশে যাওয়ার জন্য সনদ সত্যায়ন কোথায় হয়?",
    "answer_bn": "BTEB-এর ই-সেবায় বিদেশগামী নাগরিকদের সার্টিফিকেট সত্যায়নের সেবা উল্লেখ আছে; অফিসিয়াল পদ্ধতি অনুসরণ করো। (সূত্র: BTEB, bteb.gov.bd, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "question_bn": "রেজিস্ট্রেশন কার্ড হারিয়ে গেলে?",
    "answer_bn": "ডুপ্লিকেট রেজিস্ট্রেশনের বিজ্ঞপ্তি অনুযায়ী প্রতিষ্ঠানের মাধ্যমে আবেদন করতে হয়। কার্ডের স্ক্যান কপি আগে থেকে রেখে দাও। (সূত্র: BTEB, bteb.gov.bd, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "question_bn": "ফলাফলে নম্বর বাদ পড়লে (missing) কী করব?",
    "answer_bn": "প্রথমে প্রতিষ্ঠানের পরীক্ষা শাখায় জানাও; বাদ পড়া TC/PC/PF/IA/GPA নম্বর পাঠানোর পদ্ধতি নিয়ে BTEB বিজ্ঞপ্তি দেয়। (সূত্র: BTEB, bteb.gov.bd, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "question_bn": "সংশোধিত ফলাফল মানে কী?",
    "answer_bn": "পুনঃনিরীক্ষণ বা নম্বর সংশোধনের পর প্রকাশিত হালনাগাদ ফলাফল। সবসময় সর্বশেষ সংশোধিত তালিকা দেখো। (সূত্র: BTEB, bteb.gov.bd, যাচাই ২০২৬-১২-২৭)"
  }
];

export const GLOSSARY: GlossaryTerm[] = [
  {
    "term_bn": "BTEB",
    "meaning_bn": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড — ডিপ্লোমা শিক্ষাক্রম, পরীক্ষা ও সনদের দায়িত্বে থাকা বোর্ড।"
  },
  {
    "term_bn": "DTE",
    "meaning_bn": "কারিগরি শিক্ষা অধিদপ্তর — সরকারি পলিটেকনিকসহ কারিগরি প্রতিষ্ঠানগুলোর প্রশাসনিক অধিদপ্তর।"
  },
  {
    "term_bn": "সেমিস্টার",
    "meaning_bn": "প্রায় ৬ মাসের শিক্ষা পর্ব; ডিপ্লোমায় মোট ৮টি সেমিস্টার।"
  },
  {
    "term_bn": "ক্রেডিট",
    "meaning_bn": "বিষয়ের ওজন/মান নির্দেশক সংখ্যা; GPA হিসাব ক্রেডিট দিয়ে ভারিত হয়।"
  },
  {
    "term_bn": "GPA",
    "meaning_bn": "একটি সেমিস্টারের গ্রেড পয়েন্টের গড় (সর্বোচ্চ ৪.০০)।"
  },
  {
    "term_bn": "CGPA",
    "meaning_bn": "সব সেমিস্টারের সামগ্রিক গ্রেড পয়েন্টের গড়।"
  },
  {
    "term_bn": "রেফার্ড",
    "meaning_bn": "কোনো বিষয়ে অকৃতকার্য হয়ে আবার পরীক্ষা দেওয়ার অবস্থা।"
  },
  {
    "term_bn": "ইমপ্রুভমেন্ট",
    "meaning_bn": "গ্রেড উন্নত করতে নির্দিষ্ট শর্তে আবার পরীক্ষা দেওয়ার সুযোগ।"
  },
  {
    "term_bn": "ফর্ম ফিলাপ",
    "meaning_bn": "পর্ব সমাপনী পরীক্ষায় অংশ নেওয়ার জন্য নির্ধারিত ফর্ম পূরণ ও ফি জমা।"
  },
  {
    "term_bn": "প্রবেশপত্র",
    "meaning_bn": "পরীক্ষার হলে ঢোকার অনুমতিপত্র (অ্যাডমিট কার্ড)।"
  },
  {
    "term_bn": "রেজিস্ট্রেশন নম্বর",
    "meaning_bn": "বোর্ডের দেওয়া স্থায়ী শিক্ষার্থী নম্বর, পুরো ডিপ্লোমা জীবনে একই থাকে।"
  },
  {
    "term_bn": "রোল নম্বর",
    "meaning_bn": "পরীক্ষার জন্য দেওয়া নম্বর; সেমিস্টারভেদে বদলাতে পারে।"
  },
  {
    "term_bn": "ধারাবাহিক মূল্যায়ন",
    "meaning_bn": "সেমিস্টার চলাকালীন ক্লাস টেস্ট, কুইজ, অ্যাসাইনমেন্ট ইত্যাদির নম্বর।"
  },
  {
    "term_bn": "পর্ব সমাপনী পরীক্ষা",
    "meaning_bn": "সেমিস্টারের শেষে বোর্ডের তত্ত্বাবধানে অনুষ্ঠিত ফাইনাল পরীক্ষা।"
  },
  {
    "term_bn": "বোর্ড চ্যালেঞ্জ",
    "meaning_bn": "ফলাফলের উত্তরপত্র পুনঃনিরীক্ষণের আবেদন।"
  },
  {
    "term_bn": "টিসি (Transfer Certificate)",
    "meaning_bn": "এক প্রতিষ্ঠান থেকে অন্য প্রতিষ্ঠানে বদলির ছাড়পত্র।"
  },
  {
    "term_bn": "উপবৃত্তি",
    "meaning_bn": "শিক্ষার্থীদের জন্য সরকারি আর্থিক সহায়তা কর্মসূচি।"
  },
  {
    "term_bn": "অ্যাটাচমেন্ট",
    "meaning_bn": "শিল্পপ্রতিষ্ঠানে বাস্তব কাজের অভিজ্ঞতা অর্জনের পাঠ্যক্রম-অংশ (ইন্টার্নশিপ)।"
  },
  {
    "term_bn": "ট্রান্সক্রিপ্ট",
    "meaning_bn": "সব সেমিস্টারের ফলাফলের সামগ্রিক নম্বরপত্র।"
  },
  {
    "term_bn": "সনদপত্র",
    "meaning_bn": "কোর্স সফলভাবে শেষের প্রমাণপত্র (Certificate)।"
  },
  {
    "term_bn": "শিফট",
    "meaning_bn": "ক্লাসের সময়ভাগ — ১ম শিফট সকালে, ২য় শিফট দুপুরের পর।"
  },
  {
    "term_bn": "টেকনোলজি",
    "meaning_bn": "ডিপ্লোমার বিভাগ/বিষয়শাখা (যেমন সিভিল, ইলেকট্রিক্যাল)।"
  },
  {
    "term_bn": "CR",
    "meaning_bn": "ক্লাস রিপ্রেজেন্টেটিভ — শিক্ষক ও শিক্ষার্থীদের মধ্যে যোগাযোগের দায়িত্বে থাকা শিক্ষার্থী।"
  },
  {
    "term_bn": "জবশিট",
    "meaning_bn": "ব্যবহারিক ক্লাসের কাজের বিবরণ লেখার পাতা/খাতা।"
  },
  {
    "term_bn": "DUET",
    "meaning_bn": "ঢাকা প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়, গাজীপুর — ডিপ্লোমাধারীদের বিএসসির প্রধান সরকারি সুযোগ।"
  },
  {
    "term_bn": "উপ-সহকারী প্রকৌশলী",
    "meaning_bn": "ডিপ্লোমা ইঞ্জিনিয়ারদের সরকারি চাকরির প্রধান পদ।"
  },
  {
    "term_bn": "সার্কুলার",
    "meaning_bn": "ভর্তি/নিয়োগ/পরীক্ষা সংক্রান্ত অফিসিয়াল বিজ্ঞপ্তি।"
  },
  {
    "term_bn": "নিশ্চায়ন",
    "meaning_bn": "মেধা তালিকায় নির্বাচিত হওয়ার পর ভর্তি নিশ্চিত করার প্রক্রিয়া।"
  },
  {
    "term_bn": "TC",
    "meaning_bn": "Theory Continuous — তত্ত্বীয় বিষয়ের ধারাবাহিক মূল্যায়নের নম্বর, যা প্রতিষ্ঠান অনলাইনে BTEB-তে পাঠায়। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "PC",
    "meaning_bn": "Practical Continuous — ব্যবহারিক বিষয়ের ধারাবাহিক মূল্যায়নের নম্বর। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "PF",
    "meaning_bn": "Practical Final — ব্যবহারিক চূড়ান্ত পরীক্ষার নম্বর। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "IA",
    "meaning_bn": "Industrial Attachment — বাস্তব প্রশিক্ষণ/অ্যাটাচমেন্টের নম্বর, চূড়ান্ত ফলাফলে যোগ হয়। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "প্রবিধান",
    "meaning_bn": "ডিপ্লোমা শিক্ষাক্রমের মূল নিয়মকানুন; বর্তমানে প্রবিধান ২০২২ চলছে। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "কোর্স স্ট্রাকচার",
    "meaning_bn": "প্রতি পর্বের বিষয়, ক্রেডিট ও নম্বর বণ্টনের তালিকা। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "মাইগ্রেশন",
    "meaning_bn": "ভর্তিতে চয়েসের ওপরের পছন্দের প্রতিষ্ঠান/টেকনোলজিতে খালি আসনে সরে যাওয়া। (সূত্র: BTEB ভর্তি পোর্টাল, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "মেধা তালিকা",
    "meaning_bn": "মেধার ক্রম অনুযায়ী নির্বাচিত প্রার্থীদের তালিকা। (সূত্র: BTEB ভর্তি পোর্টাল, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "সাময়িক সনদ",
    "meaning_bn": "মূল সনদ আসার আগে দেওয়া অস্থায়ী সনদ (Provisional Certificate)। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "প্রশংসাপত্র",
    "meaning_bn": "প্রতিষ্ঠান থেকে দেওয়া আচরণ ও অধ্যয়নের প্রত্যয়নপত্র (Testimonial)। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "পুনঃনিরীক্ষণ",
    "meaning_bn": "ফলাফলের উত্তরপত্র আবার যাচাইয়ের আবেদন প্রক্রিয়া (Re-scrutiny)। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "পুনর্মূল্যায়ন",
    "meaning_bn": "উত্তরপত্র নতুন করে মূল্যায়ন করা (Re-evaluation)। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "নিয়মিত পরীক্ষার্থী",
    "meaning_bn": "নির্ধারিত পর্বের সব বিষয়ে প্রথমবার পরীক্ষা দেওয়া শিক্ষার্থী। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "অনিয়মিত পরীক্ষার্থী",
    "meaning_bn": "আগের পর্বের রেফার্ড/বকেয়া বিষয়ে পরে পরীক্ষা দেওয়া শিক্ষার্থী। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "সংশোধিত ফলাফল",
    "meaning_bn": "পুনঃনিরীক্ষণ/নম্বর সংশোধনের পর প্রকাশিত হালনাগাদ ফলাফল। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "বর্ষপঞ্জি",
    "meaning_bn": "শিক্ষাবর্ষের ক্লাস, ফর্ম ফিলাপ ও পরীক্ষার সম্ভাব্য সময়সূচি (Academic Calendar)। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "ই-সেবা",
    "meaning_bn": "BTEB-এর অনলাইন সেবা — তথ্য সংশোধন, সনদ সত্যায়নসহ বিভিন্ন সেবা। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "সত্যায়ন",
    "meaning_bn": "সনদের সত্যতা অফিসিয়ালভাবে প্রত্যয়ন করা, বিদেশগামীদের জন্য প্রায়ই লাগে। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "পুনঃভর্তি",
    "meaning_bn": "ড্রপআউটের পর বিজ্ঞপ্তি অনুযায়ী আবার ভর্তি হওয়া (Readmission)। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  },
  {
    "term_bn": "বদলি ভর্তি",
    "meaning_bn": "এক প্রতিষ্ঠান থেকে অন্য প্রতিষ্ঠানে একই টেকনোলজি/পর্বে স্থানান্তর (Transfer)। (সূত্র: BTEB, যাচাই ২০২৬-১২-২৭)"
  }
];

export const CHECKLISTS: Checklist[] = [
  {
    "key": "admission-documents",
    "title_bn": "ভর্তির কাগজপত্র",
    "icon": "form",
    "items": [
      {
        "key": "admission-documents-1",
        "label_bn": "এসএসসির মূল নম্বরপত্র"
      },
      {
        "key": "admission-documents-2",
        "label_bn": "এসএসসির প্রশংসাপত্রের ফটোকপি"
      },
      {
        "key": "admission-documents-3",
        "label_bn": "জন্ম নিবন্ধনের কপি"
      },
      {
        "key": "admission-documents-4",
        "label_bn": "পাসপোর্ট সাইজ ছবি (প্রতিষ্ঠানের নোটিশ অনুযায়ী সংখ্যা)"
      },
      {
        "key": "admission-documents-5",
        "label_bn": "অভিভাবকের জাতীয় পরিচয়পত্রের কপি"
      },
      {
        "key": "admission-documents-6",
        "label_bn": "ভর্তি নিশ্চায়নের কপি/প্রিন্ট"
      },
      {
        "key": "admission-documents-7",
        "label_bn": "ভর্তি ফি জমার রসিদ"
      }
    ]
  },
  {
    "key": "form-fillup",
    "title_bn": "ফর্ম ফিলাপের আগে",
    "icon": "exam",
    "items": [
      {
        "key": "form-fillup-1",
        "label_bn": "বোর্ডের ফর্ম ফিলাপ নোটিশ দেখা (তারিখ ও ফি)"
      },
      {
        "key": "form-fillup-2",
        "label_bn": "আগের সেমিস্টারের বকেয়া আছে কিনা যাচাই"
      },
      {
        "key": "form-fillup-3",
        "label_bn": "রোল ও রেজিস্ট্রেশন নম্বর মিলিয়ে নেওয়া"
      },
      {
        "key": "form-fillup-4",
        "label_bn": "ফি জমা দিয়ে রসিদ সংরক্ষণ"
      },
      {
        "key": "form-fillup-5",
        "label_bn": "ফর্মের কপি/স্ক্রিনশট রেখে দেওয়া"
      },
      {
        "key": "form-fillup-6",
        "label_bn": "প্রবেশপত্র সংগ্রহের তারিখ নোট করা"
      }
    ]
  },
  {
    "key": "exam-day",
    "title_bn": "পরীক্ষার দিন",
    "icon": "card",
    "items": [
      {
        "key": "exam-day-1",
        "label_bn": "প্রবেশপত্র (অ্যাডমিট কার্ড)"
      },
      {
        "key": "exam-day-2",
        "label_bn": "কলম ও প্রয়োজনীয় উপকরণ"
      },
      {
        "key": "exam-day-3",
        "label_bn": "অনুমোদিত ক্যালকুলেটর (প্রযোজ্য হলে)"
      },
      {
        "key": "exam-day-4",
        "label_bn": "পরীক্ষা কেন্দ্র ও আসন নম্বর আগে থেকে জানা"
      },
      {
        "key": "exam-day-5",
        "label_bn": "সময়ের অন্তত ৩০ মিনিট আগে পৌঁছানো"
      },
      {
        "key": "exam-day-6",
        "label_bn": "মোবাইল ফোন হলে না নেওয়া"
      }
    ]
  },
  {
    "key": "referred-clearance",
    "title_bn": "রেফার্ড ক্লিয়ারেন্স",
    "icon": "flag",
    "items": [
      {
        "key": "referred-clearance-1",
        "label_bn": "রেফার্ড বিষয়ের তালিকা নিশ্চিত করা"
      },
      {
        "key": "referred-clearance-2",
        "label_bn": "রেফার্ড পরীক্ষার ফর্ম ফিলাপের নোটিশ দেখা"
      },
      {
        "key": "referred-clearance-3",
        "label_bn": "ফর্ম ফিলাপ ও ফি জমা"
      },
      {
        "key": "referred-clearance-4",
        "label_bn": "বিষয়ের সিলেবাস অনুযায়ী প্রস্তুতি"
      },
      {
        "key": "referred-clearance-5",
        "label_bn": "প্রবেশপত্র সংগ্রহ"
      },
      {
        "key": "referred-clearance-6",
        "label_bn": "ফলাফল প্রকাশের পর CGPA আপডেট হয়েছে কিনা যাচাই"
      }
    ]
  },
  {
    "key": "certificate-collection",
    "title_bn": "সনদ সংগ্রহ",
    "icon": "result",
    "items": [
      {
        "key": "certificate-collection-1",
        "label_bn": "সব সেমিস্টারের ফলাফল চূড়ান্ত কিনা যাচাই"
      },
      {
        "key": "certificate-collection-2",
        "label_bn": "লাইব্রেরির বই ফেরত ও ছাড়পত্র"
      },
      {
        "key": "certificate-collection-3",
        "label_bn": "বকেয়া ফি পরিশোধের রসিদ"
      },
      {
        "key": "certificate-collection-4",
        "label_bn": "প্রতিষ্ঠানের নির্ধারিত আবেদন/ফর্ম পূরণ"
      },
      {
        "key": "certificate-collection-5",
        "label_bn": "মূল সনদ ও ট্রান্সক্রিপ্ট সংগ্রহ"
      },
      {
        "key": "certificate-collection-6",
        "label_bn": "সনদের স্ক্যান কপি নিরাপদে সংরক্ষণ"
      }
    ]
  },
  {
    "key": "stipend-info-update",
    "title_bn": "উপবৃত্তির তথ্য এন্ট্রি/হালনাগাদ",
    "icon": "gift",
    "items": [
      {
        "key": "stipend-info-update-1",
        "label_bn": "DTE ও প্রতিষ্ঠানের উপবৃত্তি বিজ্ঞপ্তি পড়া"
      },
      {
        "key": "stipend-info-update-2",
        "label_bn": "নাম ও মোবাইল নম্বর সঠিক আছে কিনা যাচাই"
      },
      {
        "key": "stipend-info-update-3",
        "label_bn": "ব্যাংক/মোবাইল ব্যাংকিং তথ্য মিলিয়ে দেওয়া"
      },
      {
        "key": "stipend-info-update-4",
        "label_bn": "প্রতিষ্ঠানের অফিসে তথ্য এন্ট্রি/হালনাগাদ নিশ্চিত করা"
      },
      {
        "key": "stipend-info-update-5",
        "label_bn": "অফিসিয়াল নোটিশে যাচাই (সূত্র: DTE techedu.gov.bd, যাচাই ২০২৬-১২-২৭)"
      }
    ]
  },
  {
    "key": "duet-admission-prep",
    "title_bn": "DUET ভর্তি প্রস্তুতি",
    "icon": "cap",
    "items": [
      {
        "key": "duet-admission-prep-1",
        "label_bn": "DUET Admission Notices পাতায় ভর্তি বিজ্ঞপ্তি দেখা"
      },
      {
        "key": "duet-admission-prep-2",
        "label_bn": "নিজের টেকনোলজি কোন বিভাগে চলবে যাচাই"
      },
      {
        "key": "duet-admission-prep-3",
        "label_bn": "সনদ, ট্রান্সক্রিপ্ট ও প্রশংসাপত্র গুছিয়ে রাখা"
      },
      {
        "key": "duet-admission-prep-4",
        "label_bn": "আবেদনের তারিখ ও পরীক্ষার সময়সূচি নোট করা"
      },
      {
        "key": "duet-admission-prep-5",
        "label_bn": "অফিসিয়াল নোটিশে যাচাই (সূত্র: DUET duet.ac.bd, যাচাই ২০২৬-১২-২৭)"
      }
    ]
  }
];

// Emergency numbers verified 2026-12-27 against official BD listings
// (bangladesh.gov.bd / police.gov.bd / DGHS). Fire Service hotline: 102.
export const EMERGENCY: EmergencyNumber[] = [
  {
    "label_bn": "জাতীয় জরুরি সেবা (পুলিশ, ফায়ার সার্ভিস, অ্যাম্বুলেন্স)",
    "number": "999",
    "icon": "shield",
    "note_bn": "২৪ ঘণ্টা, টোল-ফ্রি"
  },
  {
    "label_bn": "ফায়ার সার্ভিস ও সিভিল ডিফেন্স",
    "number": "102",
    "icon": "bell",
    "note_bn": "আগুন ও উদ্ধার কাজের হটলাইন"
  },
  {
    "label_bn": "স্বাস্থ্য বাতায়ন (ডাক্তারের পরামর্শ)",
    "number": "16263",
    "icon": "heart",
    "note_bn": "২৪ ঘণ্টা স্বাস্থ্য পরামর্শ"
  },
  {
    "label_bn": "নারী ও শিশু নির্যাতন প্রতিরোধ হেল্পলাইন",
    "number": "109",
    "icon": "users",
    "note_bn": "২৪ ঘণ্টা, টোল-ফ্রি"
  },
  {
    "label_bn": "শিশু হেল্পলাইন",
    "number": "1098",
    "icon": "heart",
    "note_bn": "শিশু সুরক্ষা সংক্রান্ত"
  },
  {
    "label_bn": "সরকারি তথ্য ও সেবা (জাতীয় কল সেন্টার)",
    "number": "333",
    "icon": "phone",
    "note_bn": "সরকারি সেবার তথ্য ও অভিযোগ"
  }
];

// dte.gov.bd could not be verified as the DTE website (official site is
// techedu.gov.bd), so it is deliberately not listed.
export const OFFICIAL_LINKS: OfficialLink[] = [
  {
    "label_bn": "বাংলাদেশ কারিগরি শিক্ষা বোর্ড (BTEB)",
    "url": "https://bteb.gov.bd",
    "icon": "building"
  },
  {
    "label_bn": "BTEB অফিসিয়াল রেজাল্ট",
    "url": "https://result.bteb.gov.bd",
    "icon": "result"
  },
  {
    "label_bn": "কারিগরি শিক্ষা অধিদপ্তর (DTE)",
    "url": "https://techedu.gov.bd",
    "icon": "building"
  },
  {
    "label_bn": "BTEB ভর্তি পোর্টাল",
    "url": "https://btebadmission.gov.bd",
    "icon": "form"
  },
  {
    "label_bn": "DUET (ঢাকা প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়)",
    "url": "https://www.duet.ac.bd",
    "icon": "cap"
  }
];
