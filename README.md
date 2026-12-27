# পলি সাথী (Poli Sathi) — Standalone App

বাংলাদেশের পলিটেকনিক ছাত্রদের জন্য: সরকারি নোটিশ, রেজাল্ট, নিজের প্রতিষ্ঠানের ফি,
ফর্ম ফিলাপের সাহায্য (৳২০ সার্ভিস চার্জ), ছাত্রদের চ্যাট, A-to-Z তথ্য ভান্ডার,
ডেডলাইন রিমাইন্ডার, GPA হিসাব — পুরোপুরি বাংলায়, ফোন-ফার্স্ট।

## Run locally
```bash
npm install
cp .env.example .env.local   # fill Supabase + VAPID + CRON_SECRET (optional for UI preview)
npm run dev
```
Without env vars the app runs in honest preview mode: info/institutes from seed data,
personal features in localStorage, fee service inactive, no fake data.

## Production
See `docs/GO-LIVE.md` (Supabase project → migrations → env → Vercel → cron →
first main-admin setup → fee activation) and `docs/PLAY-STORE.md` for Google Play.

Architecture: `ARCHITECTURE.md`. Database: `supabase/README.md`.
