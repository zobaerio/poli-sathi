# পলি সাথী — Google Play Store readiness

App: Next.js PWA at **https://poli-sathi.vercel.app** (repo `zobaerio/poli-sathi`).
Privacy policy URL for the listing: **https://poli-sathi.vercel.app/privacy**
(fill the TODO-OWNER contact email on that page before submitting).

## TWA (Bubblewrap) vs Capacitor

| | TWA via Bubblewrap | Capacitor |
|---|---|---|
| What it is | Thin Android wrapper that opens the live PWA full-screen (Chrome Custom Tab tech) | Native shell with the web app bundled / loaded, plus native plugins |
| Updates | Instant — deploy the website, app updates itself; no Play review per change | Web changes can ship via live URL, but shell/plugin changes need a new AAB + review |
| Push | Web Push works (same as PWA) | FCM native push — more reliable on Android, needs Firebase + server changes |
| Offline | Service worker cache (already built: `public/sw.js`) | Bundled assets + service worker |
| Native APIs | Limited (no contacts, limited file access) | Full plugin ecosystem (filesystem, share, etc.) |
| Build effort | Low: Bubblewrap CLI generates the Android project from the manifest | Higher: Android Studio project, plugin config, signing upkeep |
| Risk | Needs Digital Asset Links verification; if it fails, a browser URL bar shows | Heavier app, more maintenance; still a WebView under review scrutiny |
| Cost | Free | Free (open source) |

**Recommended path: TWA with Bubblewrap first.** The app is already a PWA
(manifest + service worker + icons). TWA gives a Play Store presence with
near-zero extra maintenance and instant web updates — important while features
are still moving. Revisit Capacitor only if native push reliability or native
APIs become a real blocker (e.g. closed-app push complaints).

## assetlinks.json (required for TWA)

Placeholder created at `public/.well-known/assetlinks.json` — it is served at
`https://poli-sathi.vercel.app/.well-known/assetlinks.json`.
Before building the TWA, replace BOTH TODO values:

1. `package_name` — the Android package name chosen in Bubblewrap
   (suggested: `bd.polisathi.app`; must be unique on Play, cannot change later).
2. `sha256_cert_fingerprints` — SHA-256 of the **Play app-signing key**:
   Play Console → your app → Setup → App integrity → App signing key certificate.
   (Also add the upload-key fingerprint if you test sideloaded builds.)
   Bubblewrap can print/verify this; Google's Statement List Tester validates the file.

If assetlinks is wrong, the TWA shows a browser address bar — test on a real
phone before submitting.

## Play Console steps

1. Create a Google Play Console developer account — **$25 one-time** fee.
   Identity verification may take a few days; start early.
2. Create the app (name: পলি সাথী, default language: Bangla `bn-BD` if offered,
   otherwise English with Bangla listing text; type: App; Free).
3. **Closed testing first (mandatory for new personal accounts):**
   Google requires new personal developer accounts to run a closed test with
   **at least 12 testers opted in for 14 continuous days** before production
   access is granted. Plan for this: recruit 12+ real polytechnic students
   (classmates), upload the AAB to the Closed testing track, share the opt-in
   link, keep them opted in 14 days, then apply for production access
   (answer Google's questions about the test honestly).
4. Build the AAB with Bubblewrap (`bubblewrap init --manifest https://poli-sathi.vercel.app/manifest.webmanifest`,
   then `bubblewrap build`), sign with an upload key, keep the keystore backed
   up safely (losing it = painful reset process).
5. Complete store listing, data safety, content rating, target audience,
   ads declaration (no ads), and app access (provide a test login if reviewers
   need one — chat/profile are behind login).
6. Submit for review; fix any policy feedback; then production release.

## Required listing assets checklist

- [ ] App icon **512×512 PNG** (32-bit, no transparency issues) — base exists at `public/icons/icon-512.png`; verify it looks right at small sizes.
- [ ] Feature graphic **1024×500 PNG/JPG** (no text too close to edges).
- [ ] Phone screenshots: at least 2, ideally 4–8, taken at **360px-wide** phone size (the design target) — home, notices, chat, deadlines, result, fee. Real app screens only, no fake data.
- [ ] Short description (≤80 chars) + full description (≤4000 chars), Bangla first.
- [ ] Privacy policy URL: `https://poli-sathi.vercel.app/privacy` (TODO-OWNER email filled).
- [ ] App category (Education), contact email, website URL.
- [ ] Content rating questionnaire (chat = user-generated content → answer honestly; expect Teen-ish rating; mention report/block moderation).
- [ ] Data safety form (draft below).
- [ ] Target audience: 13+ / students (not directed at children).

## Data-safety form — draft answers (based on actual app behaviour)

- **Does your app collect or share user data?** Yes, collects; does not share for advertising; no sale.
- **Data types collected:**
  - Personal info: Name, Email address (account/profile). Phone number + roll — only when the user places a fee order.
  - Messages: chat messages (in-app messages).
  - App activity / app info: deadlines and saved items the user creates; push subscription token (device identifier for notifications).
  - Files: documents/screenshots the user uploads (e.g. payment screenshot).
- **Is data encrypted in transit?** Yes (HTTPS everywhere; Supabase/Vercel).
- **Can users request deletion?** Yes — via the contact email in the privacy policy (fill TODO-OWNER first). Mark "data deletion" accordingly; if a web deletion-request URL is asked, use the privacy page URL.
- **Data shared with third parties:** No sharing for ads/analytics. Infrastructure processors only (Supabase, Vercel) — declare per form guidance as service providers, not "sharing" for their own use.
- **Result lookup roll/registration:** not collected/stored (transient query to result.bteb.gov.bd only) — do not declare as collected; saved results are user-saved content.
- **Location, contacts, health, financial info (bank/card):** not collected. Fee payment is manual bKash/Nagad outside the app; the app records sender number + TrxID only → declare under personal info / other user-provided info honestly.
- **Ads:** No ads. **In-app purchases:** None through Play (fee service is paid outside Play Billing — check current Play payments policy before launch; if Google requires Play Billing for the service charge, that is a launch blocker to resolve, not to hide).

## Target API / 16 KB page size (generic notes)

- Google raises the **target API level** requirement roughly yearly (new apps/updates must target a recent Android version). Bubblewrap updates handle this — always build with the latest Bubblewrap and check Play Console's deadline notices.
- **16 KB memory page size:** newer Android devices use 16 KB pages; apps with native `.so` libraries must be 16 KB-aligned. A pure TWA ships almost no native code, so risk is low, but verify the generated AAB passes Play Console's 16 KB check at upload time.
- Keep the PWA Lighthouse-installable (manifest, icons, service worker, HTTPS) — Bubblewrap/TWA quality checks depend on it.
