// Fee service public/student API.
// GET  -> public-safe config (payment numbers ONLY while active), verified fee
//         directory, and the signed-in student's own orders (+ receipt links).
// POST -> multipart = create fee order; JSON {kind:"fee-submission"} = propose
//         a fee-directory entry (stays pending until admin approval).
// The total is always computed server-side: fee_amount + config.service_charge.
// Order PII is returned only to the order owner here; admin access goes
// through /api/admin with session + permission checks.
import { NextResponse, type NextRequest } from "next/server";
import { randomBytes } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase/server";
import { FEE_TYPES, type FeeServiceConfig } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BUCKET = "fee-screenshots";
const PHONE_RE = /^01[3-9]\d{8}$/;
const INACTIVE: FeeServiceConfig = {
  id: 1, active: false, service_charge: 20, bkash_number: null, nagad_number: null,
};

const err = (message: string, status = 400) => NextResponse.json({ error: message }, { status });
const str = (v: unknown, max = 200): string =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

async function getConfig(db: SupabaseClient): Promise<FeeServiceConfig> {
  const { data } = await db.from("fee_service_config").select("*").eq("id", 1).maybeSingle();
  return (data as FeeServiceConfig) ?? INACTIVE;
}

/** Numbers are exposed only while the service is active. */
function publicConfig(c: FeeServiceConfig): FeeServiceConfig {
  return c.active ? c : { ...c, bkash_number: null, nagad_number: null };
}

async function currentUserId(): Promise<string | null> {
  const sb = await supabaseServer();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data.user?.id ?? null;
}

export async function GET() {
  const db = supabaseAdmin();
  if (!db) {
    // Unconfigured DB: honest inactive state, no numbers, no invented fees.
    return NextResponse.json({ configured: false, config: INACTIVE, directory: [], my_orders: [] });
  }
  const config = publicConfig(await getConfig(db));
  const { data: directory } = await db
    .from("fee_directory")
    .select("id,institute_id,institute_name,fee_type,semester,session,amount,source_url,verified_at,created_at")
    .eq("status", "verified")
    .order("institute_name", { ascending: true })
    .limit(1000);
  let myOrders: Record<string, unknown>[] = [];
  const userId = await currentUserId();
  if (userId) {
    const { data } = await db
      .from("fee_orders").select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(100);
    myOrders = await Promise.all(
      ((data ?? []) as Record<string, unknown>[]).map(async (o) => {
        let receiptUrl: string | null = null;
        if (o.receipt_path) {
          const { data: signed } = await db.storage
            .from(BUCKET).createSignedUrl(o.receipt_path as string, 3600);
          receiptUrl = signed?.signedUrl ?? null;
        }
        const { screenshot_path: _s, receipt_path: _r, ...rest } = o;
        return { ...rest, receipt_url: receiptUrl };
      }),
    );
  }
  return NextResponse.json({
    configured: true, config, directory: directory ?? [], my_orders: myOrders,
  });
}

function makeOrderCode(): string {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const rand = Array.from(randomBytes(6), (n) => alphabet[n % alphabet.length]).join("");
  return `PS-${ymd}-${rand}`;
}

async function createOrder(req: NextRequest, db: SupabaseClient, userId: string) {
  const config = await getConfig(db);
  if (!config.active) return err("ফি সার্ভিস এখনো চালু হয়নি। শীঘ্রই চালু হচ্ছে।", 403);

  const form = await req.formData().catch(() => null);
  if (!form) return err("ফর্ম ঠিকমতো পাওয়া যায়নি। আবার চেষ্টা করো।");
  const f = (k: string, max = 200) => str(form.get(k), max);

  const studentName = f("student_name", 100);
  const roll = f("roll", 30);
  const registration = f("registration", 40);
  const phone = f("phone", 20).replace(/[\s-]/g, "");
  const instituteName = f("institute_name", 160);
  const department = f("department", 100);
  const semester = Number(form.get("semester"));
  const shift = f("shift", 40);
  const groupName = f("group_name", 40);
  const feeType = f("fee_type", 40);
  const paymentMethod = f("payment_method", 20);
  const senderNumber = f("sender_number", 20).replace(/[\s-]/g, "");
  const contactNumber = (f("contact_number", 20) || phone).replace(/[\s-]/g, "");
  const trxId = f("trx_id", 30).toUpperCase();
  const note = f("note", 500);
  const directoryEntryId = f("directory_entry_id", 60);

  if (!studentName) return err("তোমার নাম দাও।");
  if (!roll) return err("রোল নম্বর দাও।");
  if (!Number.isInteger(semester) || semester < 1 || semester > 8) return err("সেমিস্টার বেছে নাও।");
  if (!instituteName) return err("প্রতিষ্ঠান বেছে নাও।");
  if (!PHONE_RE.test(contactNumber)) return err("যে নম্বরে মেসেজ/নোটিফিকেশন পেতে চাও সেটি ঠিক নয় (১১ সংখ্যার নম্বর দাও)।");
  if (!department) return err("ডিপার্টমেন্ট দাও।");
  if (!FEE_TYPES.some((t) => t.key === feeType)) return err("ফির ধরন বেছে নাও।");
  if (paymentMethod !== "bkash" && paymentMethod !== "nagad") return err("পেমেন্ট মাধ্যম (বিকাশ/নগদ) বেছে নাও।");
  if (paymentMethod === "bkash" && !config.bkash_number) return err("বিকাশে পেমেন্ট এখন পাওয়া যাচ্ছে না। নগদ বেছে নাও।");
  if (paymentMethod === "nagad" && !config.nagad_number) return err("নগদে পেমেন্ট এখন পাওয়া যাচ্ছে না। বিকাশ বেছে নাও।");
  if (!PHONE_RE.test(senderNumber)) return err("যে নম্বর থেকে টাকা পাঠিয়েছো সেটি ঠিক নয় (১১ সংখ্যার নম্বর দাও)।");
  if (!/^[A-Z0-9]{6,30}$/.test(trxId)) return err("TrxID ঠিকমতো দাও (পেমেন্টের মেসেজে থাকে)।");

  // Fee amount: from the verified directory when referenced, else manual.
  let feeAmount = Number(form.get("fee_amount"));
  let manualAmount = true;
  if (directoryEntryId) {
    const { data: entry } = await db
      .from("fee_directory").select("amount,status,institute_name,fee_type")
      .eq("id", directoryEntryId).maybeSingle();
    if (entry && entry.status === "verified") {
      feeAmount = entry.amount as number;
      manualAmount = false;
    }
  }
  if (!Number.isInteger(feeAmount) || feeAmount <= 0 || feeAmount > 200000)
    return err("ফির পরিমাণ ঠিকমতো দাও।");
  const serviceCharge = config.service_charge;
  const total = feeAmount + serviceCharge; // client-sent total is ignored

  // Duplicate TrxID (case-insensitive) is rejected before any upload.
  const { data: dup } = await db
    .from("fee_orders").select("id").ilike("trx_id", trxId).limit(1);
  if (dup && dup.length > 0)
    return err("এই TrxID দিয়ে আগেই একটি অর্ডার করা হয়েছে। ভুল হলে যোগাযোগ করো।", 409);

  // Screenshot is optional; TrxID + sender number are the payment proof.
  const screenshot = form.get("screenshot");
  const hasScreenshot = screenshot instanceof File && screenshot.size > 0;
  const orderCode = makeOrderCode();
  let screenshotPath: string | null = null;
  if (hasScreenshot) {
    if (screenshot.size > 5 * 1024 * 1024) return err("স্ক্রিনশট ৫ MB-এর বেশি হতে পারবে না।");
    const ext = (screenshot.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!["jpg", "jpeg", "png", "webp"].includes(ext))
      return err("স্ক্রিনশট শুধু ছবি (JPG/PNG/WEBP) হতে হবে।");
    screenshotPath = `${userId}/${orderCode}.${ext}`;
    const up = await db.storage.from(BUCKET).upload(
      screenshotPath, await screenshot.arrayBuffer(),
      { contentType: screenshot.type || "image/jpeg" },
    );
    if (up.error) return err("স্ক্রিনশট আপলোড করা গেল না। আবার চেষ্টা করো।", 500);
  }

  const fullNote = [
    note,
    registration ? `রেজিস্ট্রেশন: ${registration}` : "",
    manualAmount ? "[ফির পরিমাণ নিজে দেওয়া — ডিরেক্টরিতে যাচাই করা নেই]" : "",
  ].filter(Boolean).join(" · ") || null;

  const row: Record<string, unknown> = {
    user_id: userId, order_code: orderCode, student_name: studentName, roll,
    registration_number: registration || null,
    phone: contactNumber, contact_number: contactNumber,
    institute_name: instituteName, department, semester,
    shift, group_name: groupName, fee_type: feeType,
    fee_amount: feeAmount, service_charge: serviceCharge, total,
    payment_method: paymentMethod, sender_number: senderNumber, trx_id: trxId,
    screenshot_path: screenshotPath, note: fullNote, status: "verifying",
  };
  let ins = await db.from("fee_orders").insert(row).select("*").single();
  if (ins.error && /registration_number|contact_number/.test(ins.error.message)) {
    delete row.registration_number;
    delete row.contact_number;
    ins = await db.from("fee_orders").insert(row).select("*").single();
  }
  if (ins.error || !ins.data) {
    if (screenshotPath) await db.storage.from(BUCKET).remove([screenshotPath]);
    if (ins.error?.code === "23505")
      return err("এই TrxID দিয়ে আগেই একটি অর্ডার করা হয়েছে। ভুল হলে যোগাযোগ করো।", 409);
    return err("অর্ডার করা গেল না। আবার চেষ্টা করো।", 500);
  }

  await db.from("notifications").insert({
    user_id: userId, kind: "fee_order",
    title: "অর্ডার পেয়েছি ✅",
    body: `অর্ডার কোড ${orderCode} — পেমেন্ট যাচাই চলছে। ফি পরিশোধ হলে এখানেই জানিয়ে দেওয়া হবে।`,
    link: "/fee",
  });

  const { screenshot_path: _s, receipt_path: _r, ...order } = ins.data as Record<string, unknown>;
  return NextResponse.json({ order }, { status: 201 });
}

async function submitFeeEntry(req: NextRequest, db: SupabaseClient, userId: string) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const instituteName = str(b.institute_name, 160);
  const feeType = str(b.fee_type, 40);
  const amount = Number(b.amount);
  const semester = b.semester == null || b.semester === "" ? null : Number(b.semester);
  const session = str(b.session, 40) || null;
  const sourceUrl = str(b.source_url, 500) || null;
  if (!instituteName) return err("প্রতিষ্ঠান বেছে নাও।");
  if (!FEE_TYPES.some((t) => t.key === feeType)) return err("ফির ধরন বেছে নাও।");
  if (!Number.isInteger(amount) || amount <= 0 || amount > 200000)
    return err("ফির পরিমাণ ঠিকমতো দাও।");
  if (semester !== null && (!Number.isInteger(semester) || semester < 1 || semester > 8))
    return err("সেমিস্টার ঠিক নয়।");
  if (sourceUrl && !/^https?:\/\//i.test(sourceUrl))
    return err("সোর্স লিংকটি ঠিক নয় (https:// দিয়ে শুরু হতে হবে)।");
  const { error } = await db.from("fee_directory").insert({
    institute_id: str(b.institute_id, 60) || null,
    institute_name: instituteName, fee_type: feeType, semester, session,
    amount, source_url: sourceUrl, status: "pending", submitted_by: userId,
  });
  if (error) return err("তথ্য জমা দেওয়া গেল না। আবার চেষ্টা করো।", 500);
  return NextResponse.json({
    ok: true,
    message: "ধন্যবাদ! তথ্যটি যাচাইয়ের জন্য জমা হয়েছে। অ্যাডমিন অনুমোদন করলেই সবার জন্য দেখা যাবে।",
  }, { status: 201 });
}

export async function POST(req: NextRequest) {
  const db = supabaseAdmin();
  if (!db) return err("সার্ভিস এখনো চালু হয়নি। শীঘ্রই চালু হচ্ছে।", 503);
  const userId = await currentUserId();
  if (!userId) return err("আগে লগইন করো, তারপর অর্ডার করো।", 401);
  const contentType = req.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    // Peek at kind without consuming twice: clone for the handler.
    const peek = await req.clone().json().catch(() => ({})) as Record<string, unknown>;
    if (peek.kind === "fee-submission") return submitFeeEntry(req, db, userId);
    return err("অনুরোধটি ঠিক নয়।");
  }
  return createOrder(req, db, userId);
}
