// Unit tests for owner-email gate in src/lib/admin/owner.ts (pure function
// extracted from source so no Next/Supabase imports are needed).
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("../src/lib/admin/owner.ts", import.meta.url), "utf8");
const email = src.match(/OWNER_EMAIL = "([^"]+)"/)[1];
const fnSrc = src.match(/export function isOwnerUser\([\s\S]*?\n\}/)[0]
  .replace("export function", "function")
  .replace(/: \{[^}]*\} \| null \| undefined/, "")
  .replace("): boolean", ")");
const isOwnerUser = new Function("OWNER_EMAIL", `${fnSrc}; return isOwnerUser;`)(email);
const cases = [
  [{ email: "zobaerhasan431@gmail.com", email_confirmed_at: "2026-12-27T00:00:00Z" }, true, "owner verified (Google)"],
  [{ email: "ZobaerHasan431@Gmail.com", email_confirmed_at: "2026-12-27T00:00:00Z" }, true, "owner case-insensitive"],
  [{ email: "zobaerhasan431@gmail.com" }, false, "owner unverified denied"],
  [{ email: "zobaerhasan431@gmail.com", email_confirmed_at: null, confirmed_at: null }, false, "owner null-confirmed denied"],
  [{ email: "someone@gmail.com", email_confirmed_at: "2026-12-27T00:00:00Z" }, false, "non-owner denied"],
  [{ email: "zobaerhasan431@gmail.com.evil.com", email_confirmed_at: "x" }, false, "lookalike denied"],
  [null, false, "null denied"],
  [{}, false, "empty denied"],
];
let fail = 0;
for (const [input, want, label] of cases) {
  const got = isOwnerUser(input);
  console.log(`${got === want ? "PASS" : "FAIL"} ${label}: ${got}`);
  if (got !== want) fail++;
}
process.exit(fail ? 1 : 0);
