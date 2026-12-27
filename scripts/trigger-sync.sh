#!/bin/bash
# Trigger পলি সাথী production sync endpoints hourly (Vercel Hobby cron is daily-only).
# Institute batch size is auto-sized server-side from the registry total
# (every approved institute checked at least daily); no ?batch= needed.
set -u
ENV_FILE="$HOME/workspace/poli-sathi-app/.env.local"
SECRET=$(grep '^CRON_SECRET=' "$ENV_FILE" | cut -d= -f2- | tr -d '"')
for ep in official-notices institute-notices; do
  code=$(curl -s --max-time 280 -o /tmp/poli-sync-$ep.json -w '%{http_code}' -H "Authorization: Bearer $SECRET" "https://poli-sathi.vercel.app/api/cron/$ep")
  summary=$(python3 - "$ep" <<'PY' 2>/dev/null || head -c 300 /tmp/poli-sync-$ep.json
import json, sys
ep = sys.argv[1]
try:
    d = json.load(open(f"/tmp/poli-sync-{ep}.json"))
except Exception:
    print("(unparseable response)"); raise SystemExit
if ep == "institute-notices":
    st = d.get("status", {})
    print(f"checked={d.get('checked')}/{d.get('total')} batch={d.get('batchSize')} "
          f"notices={d.get('totalNotices')} ok={st.get('ok')} "
          f"unreachable={st.get('unreachable')} pending={st.get('pending')} "
          f"instituteNotices={st.get('instituteNotices')}")
else:
    print(f"upserted={d.get('totalUpserted')} " +
          " ".join(f"{r.get('source')}={r.get('fetched')}" for r in d.get("results", [])))
PY
)
  echo "$ep HTTP $code $summary"
done
