// Shared domain types. Table/column names match supabase/migrations exactly.
export type Profile = {
  id: string; display_name: string; institute_id: string | null; institute_name: string;
  department: string; semester: number; shift: string; group_name: string;
  roll: string | null; phone: string | null; show_in_directory: boolean; created_at: string;
};
export type Institute = {
  id: string; name_bn: string; name_en: string; district: string; division: string;
  type: "government" | "private"; website: string | null; notice_url: string | null;
  phone: string | null; email: string | null; address: string | null;
  departments: string[]; verified_at: string | null; source: string | null;
  collector_status: "pending" | "ok" | "unreachable" | "no_website";
  last_checked_at: string | null; approved: boolean;
};
export type Deadline = {
  id: string; user_id: string; title: string; category: string; due_date: string;
  note: string | null; done: boolean; created_at: string;
};
export type OfficialNotice = {
  id: string; source: "bteb" | "dte" | "admission" | "institute"; institute_id: string | null;
  title: string; key_fact: string | null; important_date: string | null; category: string;
  audience: string | null; published_at: string | null; url: string; pdf_url: string | null;
  dedupe_key: string; hidden: boolean; created_at: string;
};
export type StudentInfo = {
  id: string; user_id: string; author_name: string; author_institute: string;
  title: string; category: string; details: string; source_url: string;
  relevant_date: string | null; created_at: string;
};
export type FeeDirectoryEntry = {
  id: string; institute_id: string | null; institute_name: string; fee_type: string;
  semester: number | null; session: string | null; amount: number; source_url: string | null;
  status: "pending" | "verified" | "rejected"; submitted_by: string | null;
  verified_at: string | null; created_at: string;
};
export type FeeOrder = {
  id: string; user_id: string; order_code: string; student_name: string; roll: string;
  phone: string; contact_number: string | null; institute_name: string; department: string; semester: number;
  shift: string; group_name: string; fee_type: string; fee_amount: number;
  service_charge: number; total: number; payment_method: string; sender_number: string;
  trx_id: string; screenshot_path: string | null; note: string | null;
  status: "verifying" | "received" | "paid" | "cancelled_refund"; receipt_path: string | null;
  admin_note: string | null; created_at: string; updated_at: string;
  payment_received_at: string | null; fee_paid_at: string | null;
  refunded_at: string | null; refund_reason: string | null;
};
export type FeeServiceConfig = {
  id: number; active: boolean; service_charge: number;
  bkash_number: string | null; nagad_number: string | null;
};
export type ChatMessage = {
  id: string; room_key: string; sender_id: string; sender_name: string;
  sender_institute: string; sender_semester: number; body: string; created_at: string;
};
export type SavedResult = {
  id: string; user_id: string; curriculum: string; session: string | null;
  payload: unknown; created_at: string;
};
export type AppNotification = {
  id: string; user_id: string; kind: string; title: string; body: string;
  link: string | null; read: boolean; created_at: string;
};
export const DEADLINE_CATEGORIES = [
  { key: "semester_fee", label: "সেমিস্টার ফি", icon: "wallet" },
  { key: "form_fillup", label: "ফর্ম ফিলাপ", icon: "form" },
  { key: "final_exam", label: "ফাইনাল পরীক্ষা", icon: "exam" },
  { key: "admit_card", label: "অ্যাডমিট কার্ড", icon: "card" },
  { key: "result", label: "রেজাল্ট", icon: "result" },
  { key: "practical", label: "প্র্যাকটিক্যাল খাতা/জবশিট সই", icon: "pen" },
  { key: "library", label: "লাইব্রেরির বই ফেরত", icon: "book" },
  { key: "assignment", label: "অ্যাসাইনমেন্ট", icon: "task" },
  { key: "scholarship", label: "উপবৃত্তি", icon: "gift" },
  { key: "other", label: "অন্যান্য", icon: "bell" },
] as const;
export const FEE_TYPES = [
  { key: "registration", label: "রেজিস্ট্রেশন ফি" },
  { key: "form_fillup", label: "ফর্ম ফিলাপ ফি" },
  { key: "semester", label: "সেমিস্টার ফি" },
  { key: "other", label: "অন্যান্য ফি" },
] as const;
export const feeTypeLabel = (k: string) => FEE_TYPES.find((f) => f.key === k)?.label ?? k;
