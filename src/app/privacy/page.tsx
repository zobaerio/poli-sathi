import type { Metadata } from "next";
import Link from "next/link";
import { Icon, IconBadge } from "@/components/icons";

export const metadata: Metadata = {
  title: "প্রাইভেসি পলিসি — পলি সাথী",
  description: "পলি সাথী কোন তথ্য নেয়, কেন নেয়, আর তোমার তথ্য কীভাবে সুরক্ষিত থাকে।",
};

/* Effective date: 27 December 2026 (today at launch build). */
const EFFECTIVE_BN = "২৭ ডিসেম্বর ২০২৬";
const EFFECTIVE_EN = "27 December 2026";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card" style={{ marginTop: 12 }}>
      <h2 style={{ margin: "0 0 8px", fontSize: 17.5 }}>{title}</h2>
      <div className="small" style={{ lineHeight: 1.85 }}>{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className="fadein">
      <div className="hero" style={{ padding: "22px 18px" }}>
        <div className="row">
          <IconBadge name="shield" i={0} size={54} />
          <div>
            <h1 style={{ margin: 0, fontSize: 23 }}>প্রাইভেসি পলিসি</h1>
            <div className="small" style={{ opacity: 0.9 }}>
              Privacy Policy · কার্যকর: {EFFECTIVE_BN} · Effective: {EFFECTIVE_EN}
            </div>
          </div>
        </div>
        <p className="small" style={{ margin: "14px 0 0", opacity: 0.95 }}>
          পলি সাথী বাংলাদেশের পলিটেকনিক ছাত্রদের জন্য। তোমার তথ্য আমরা বিক্রি করি না,
          বিজ্ঞাপনের জন্য ব্যবহার করি না। নিচে সহজ বাংলায় সব বলা আছে, তারপর ইংরেজিতে একই কথা।
        </p>
      </div>

      <Section title="১. আমরা কোন তথ্য নিই">
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          <li><b>প্রোফাইল:</b> নাম, ইনস্টিটিউট, ডিপার্টমেন্ট, সেমিস্টার, শিফট/গ্রুপ — লগইন করে তুমি নিজে দিলে।</li>
          <li><b>লগইন তথ্য:</b> ইমেইল (Google দিয়ে লগইন করলে Google থেকে পাওয়া নাম/ইমেইল)। পাসওয়ার্ড আমরা দেখি না বা রাখি না।</li>
          <li><b>চ্যাট মেসেজ:</b> তুমি যে মেসেজ পাঠাও, সেটা রুমের অন্য ছাত্ররা দেখতে পায়।</li>
          <li><b>ডেডলাইন ও সেভ করা তথ্য:</b> তুমি নিজে যা সেভ করো।</li>
          <li><b>ফি অর্ডার (শুধু অর্ডার করলে):</b> নাম, রোল, ফোন নম্বর, ইনস্টিটিউট/ডিপার্টমেন্ট/সেমিস্টার,
            পেমেন্টের তথ্য (কোন নম্বর থেকে পাঠালে, ট্রানজ্যাকশন আইডি, স্ক্রিনশট দিলে সেটা)।
            এগুলো শুধু তোমার ফি জমা দেওয়ার কাজেই লাগে।</li>
          <li><b>নোটিফিকেশন:</b> পুশ চালু করলে ব্রাউজারের পুশ ঠিকানা (subscription) সেভ হয়, যাতে খবর পাঠানো যায়।</li>
          <li><b>ডকুমেন্ট:</b> তুমি নিজে আপলোড করলে (যেমন পেমেন্ট স্ক্রিনশট বা রসিদ) সেটা তোমার অ্যাকাউন্টে থাকে।</li>
        </ul>
      </Section>

      <Section title="২. রোল / রেজিস্ট্রেশন নম্বর ও রেজাল্ট">
        রেজাল্ট দেখার সময় তুমি যে রোল/রেজিস্ট্রেশন নম্বর দাও, সেটা শুধু বোর্ডের
        অফিসিয়াল সাইটে (result.bteb.gov.bd) রেজাল্ট খোঁজার জন্য ব্যবহার হয় —
        <b> আমরা সেটা সেভ করি না, লগও রাখি না।</b> একমাত্র ব্যতিক্রম: তুমি নিজে
        &ldquo;রেজাল্ট সেভ করো&rdquo; চাপলে সেই রেজাল্ট তোমার অ্যাকাউন্টে সেভ থাকে,
        যাতে পরে আবার দেখতে পারো। বোর্ডের সিকিউরিটি কোড তুমি নিজে টাইপ করো; আমরা সেটা এড়িয়ে যাই না।
      </Section>

      <Section title="৩. চ্যাট ও ছাত্র তালিকা">
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          <li>ছাত্র তালিকায় তুমি তখনই দেখা যাবে, যখন তুমি নিজে &ldquo;ছাত্র তালিকায় আমাকে দেখাও&rdquo; চালু করবে। যেকোনো সময় বন্ধ করা যায়।</li>
          <li>তালিকা ও চ্যাটে শুধু নাম, ইনস্টিটিউট, ডিপার্টমেন্ট ও সেমিস্টার দেখা যায়। <b>ফোন নম্বর ও রোল কখনোই দেখানো হয় না।</b></li>
          <li>কাউকে ব্লক করলে সে তোমাকে ব্যক্তিগত মেসেজ পাঠাতে পারবে না। খারাপ মেসেজ রিপোর্ট করা যায়; রিপোর্ট গোপন থাকে।</li>
          <li>নিজের মেসেজ তুমি নিজেই মুছে ফেলতে পারো।</li>
        </ul>
      </Section>

      <Section title="৪. ফি অর্ডারের তথ্য কে দেখতে পায়">
        ফি অর্ডারের তথ্য (রোল, ফোন, পেমেন্ট তথ্য) শুধু তুমি আর পলি সাথীর অ্যাডমিন দেখতে পায় —
        ফি জমা ও যাচাইয়ের কাজের জন্য। অন্য কোনো ছাত্র বা বাইরের কেউ দেখতে পায় না।
        অর্ডার সম্পন্ন হওয়ার পরও হিসাবের প্রয়োজনে রেকর্ড থাকতে পারে; মুছে ফেলতে চাইলে নিচের যোগাযোগে জানাও।
      </Section>

      <Section title="৫. তথ্য বিক্রি ও শেয়ার">
        আমরা তোমার তথ্য <b>বিক্রি করি না</b> এবং বিজ্ঞাপনদাতাদের দিই না।
        অ্যাপ চালাতে যেসব সার্ভিস লাগে (যেমন ডেটাবেস/হোস্টিং সার্ভিস Supabase ও Vercel),
        তথ্য শুধু তাদের সার্ভারে সংরক্ষিত থাকে। আইনি বাধ্যবাধকতা থাকলে কর্তৃপক্ষকে তথ্য দিতে হতে পারে।
        সরকারি নোটিশগুলো BTEB, DTE ও ইনস্টিটিউটের প্রকাশ্য ওয়েবসাইট থেকে নেওয়া; সেখানে কোনো ব্যক্তিগত তথ্য নেই।
      </Section>

      <Section title="৬. তথ্য মুছে ফেলা ও অ্যাকাউন্ট বন্ধ">
        তোমার অ্যাকাউন্ট ও সব তথ্য মুছে ফেলতে চাইলে আমাদের ইমেইল করো — যাচাই করে মুছে দেওয়া হবে।
        <div className="card" style={{ marginTop: 10, background: "var(--surface2)" }}>
          <b>যোগাযোগ (তথ্য মুছে ফেলা / প্রশ্ন):</b>{" "}
          <span className="chip chip-amber">TODO-OWNER: এখানে মালিকের আসল ইমেইল বসাতে হবে</span>
          <div className="small muted" style={{ marginTop: 6 }}>
            (Play Store-এ দেওয়ার আগে এই ইমেইলটি বসানো বাধ্যতামূলক — এখন এটি প্লেসহোল্ডার।)
          </div>
        </div>
      </Section>

      <Section title="৭. শিশুদের তথ্য">
        পলি সাথী পলিটেকনিক ছাত্রদের জন্য তৈরি; ১৩ বছরের নিচের শিশুদের জন্য নয়।
        আমরা জেনেশুনে শিশুদের তথ্য সংগ্রহ করি না। কোনো শিশুর তথ্য এসে গেছে মনে হলে যোগাযোগ করো, মুছে দেওয়া হবে।
      </Section>

      <Section title="৮. নিরাপত্তা ও পরিবর্তন">
        তথ্য সুরক্ষিত সার্ভারে (Supabase) থাকে, প্রত্যেক ছাত্র শুধু নিজের তথ্যই দেখতে পায় এমন নিয়ম (row-level security) চালু আছে।
        তবু ইন্টারনেটে ১০০% নিরাপত্তার গ্যারান্টি কেউ দিতে পারে না — পাসওয়ার্ড/OTP কাউকে দিও না।
        এই পলিসি বদলালে এই পেজেই নতুন তারিখসহ জানানো হবে।
      </Section>

      <div className="spread" style={{ margin: "26px 0 4px" }}>
        <h2 style={{ margin: 0, fontSize: 20 }}>Privacy Policy (English)</h2>
        <span className="chip">Effective: {EFFECTIVE_EN}</span>
      </div>
      <p className="small muted" style={{ marginTop: 0 }}>
        Poli Sathi is an app for polytechnic students in Bangladesh. We do not sell your data
        and do not use it for advertising.
      </p>

      <Section title="1. Data we collect">
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          <li><b>Profile:</b> name, institute, department, semester, shift/group — provided by you after login.</li>
          <li><b>Login:</b> email (and name/email from Google if you sign in with Google). We never see or store your password.</li>
          <li><b>Chat messages</b> you send are visible to other students in the same room.</li>
          <li><b>Deadlines and saved items</b> you create.</li>
          <li><b>Fee orders (only if you order):</b> name, roll, phone number, institute/department/semester,
            and payment details (sender number, transaction ID, screenshot if you upload one) — used only to submit your fee.</li>
          <li><b>Push notifications:</b> if you enable them, your browser push subscription is stored so we can send alerts.</li>
          <li><b>Documents</b> you upload (e.g. payment screenshots, receipts) stay in your account.</li>
        </ul>
      </Section>

      <Section title="2. Roll / registration number and results">
        The roll/registration number you type for a result lookup is used only to query the
        board&apos;s official site (result.bteb.gov.bd). <b>We do not store or log it</b> — unless you
        explicitly tap &ldquo;save result&rdquo;, in which case the result is saved to your account.
        You type the board&apos;s security code yourself; we do not bypass it.
      </Section>

      <Section title="3. Chat and student directory">
        You appear in the student directory only if you turn on &ldquo;show me in the student
        directory&rdquo;; you can turn it off at any time. The directory and chat show only name,
        institute, department and semester — <b>never phone number or roll</b>. Blocking a student
        stops their direct messages; reports are confidential; you can delete your own messages.
      </Section>

      <Section title="4. Who sees fee-order data">
        Fee-order data (roll, phone, payment details) is visible only to you and the Poli Sathi
        admin, for submitting and verifying your fee. No other student or third party can see it.
        Records may be kept after completion for accounting; contact us to request deletion.
      </Section>

      <Section title="5. Sale and sharing of data">
        We <b>do not sell</b> your data and do not share it with advertisers. Data is stored with the
        infrastructure providers needed to run the app (Supabase for database/auth, Vercel for hosting).
        We may disclose data if legally required. Official notices come from the public websites of
        BTEB, DTE and institutes and contain no personal data.
      </Section>

      <Section title="6. Deletion and account closure">
        To delete your account and all your data, email us and we will verify and delete it.
        <div className="card" style={{ marginTop: 10, background: "var(--surface2)" }}>
          <b>Contact (deletion / questions):</b>{" "}
          <span className="chip chip-amber">TODO-OWNER: insert the owner&apos;s real email here</span>
          <div className="small muted" style={{ marginTop: 6 }}>
            (This email must be filled in before Play Store submission — it is a placeholder for now.)
          </div>
        </div>
      </Section>

      <Section title="7. Children">
        Poli Sathi is built for polytechnic students and is not directed at children under 13.
        We do not knowingly collect data from children; contact us if you believe a child&apos;s
        data was submitted and we will delete it.
      </Section>

      <Section title="8. Security and changes">
        Data lives on secured servers (Supabase) with row-level security so each student can access
        only their own data. No internet service can guarantee 100% security — never share your
        password or OTP. Changes to this policy will be posted on this page with a new effective date.
      </Section>

      <Link href="/" className="btn btn-ghost" style={{ width: "100%", marginTop: 16 }}>
        <Icon name="home" size={18} /> হোমে ফিরো
      </Link>
    </div>
  );
}
