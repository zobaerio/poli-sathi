"use client";
// প্রতিষ্ঠান — all government institutes from the seed registry, merged
// with live DB rows (collector status etc.) when configured.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { INSTITUTES } from "@/lib/seed-data";
import { supabaseBrowser } from "@/lib/supabase/client";
import type { Institute } from "@/lib/types";
import { bnNum } from "@/lib/bangla";
import { Icon, IconBadge } from "@/components/icons";
import { Empty } from "@/components/ui";

export default function InstitutesPage() {
  const [search, setSearch] = useState("");
  const [division, setDivision] = useState("all");
  const [dbRows, setDbRows] = useState<Institute[]>([]);

  useEffect(() => {
    const sb = supabaseBrowser();
    if (!sb) return;
    sb.from("institutes")
      .select("*")
      .eq("approved", true)
      .then(({ data }) => {
        if (data) setDbRows(data as Institute[]);
      });
  }, []);

  const institutes = useMemo(() => {
    const byId = new Map(INSTITUTES.map((i) => [i.id, i]));
    for (const row of dbRows) byId.set(row.id, row);
    return [...byId.values()].sort((a, b) => a.name_bn.localeCompare(b.name_bn, "bn"));
  }, [dbRows]);

  const divisions = useMemo(
    () => [...new Set(institutes.map((i) => i.division))].sort((a, b) => a.localeCompare(b, "bn")),
    [institutes],
  );

  const filtered = institutes.filter((i) => {
    if (division !== "all" && i.division !== division) return false;
    if (
      search &&
      !`${i.name_bn} ${i.name_en} ${i.district} ${i.division}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  return (
    <div>
      <header className="hero" style={{ marginBottom: 16 }}>
        <h1 className="h-title" style={{ fontSize: 26 }}>সরকারি প্রতিষ্ঠান</h1>
        <p style={{ margin: "6px 0 0", opacity: 0.92 }}>
          সারা দেশের {bnNum(institutes.length)}টি সরকারি পলিটেকনিক ও কারিগরি প্রতিষ্ঠান — নোটিশ,
          ফি আর যোগাযোগের তথ্যসহ।
        </p>
      </header>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="প্রতিষ্ঠান বা জেলা খুঁজো…"
        aria-label="প্রতিষ্ঠান খুঁজো"
      />
      <div className="scroll-x" style={{ marginTop: 10 }}>
        <button
          className={`chip ${division === "all" ? "chip-on" : ""}`}
          style={{ cursor: "pointer", padding: "8px 14px" }}
          onClick={() => setDivision("all")}
        >
          সব বিভাগ
        </button>
        {divisions.map((d) => (
          <button
            key={d}
            className={`chip ${division === d ? "chip-on" : ""}`}
            style={{ cursor: "pointer", padding: "8px 14px" }}
            onClick={() => setDivision(d)}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="small muted" style={{ margin: "8px 0 12px" }}>
        {bnNum(filtered.length)}টি প্রতিষ্ঠান দেখানো হচ্ছে
      </div>

      {filtered.length ? (
        filtered.map((inst, i) => (
          <Link
            key={inst.id}
            href={`/institutes/${inst.id}`}
            className="card fadein"
            style={{ display: "block", marginBottom: 10 }}
          >
            <div className="row" style={{ alignItems: "flex-start" }}>
              <IconBadge name="building" i={i} size={48} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 16, lineHeight: 1.4 }}>{inst.name_bn}</div>
                <div className="small muted">{inst.name_en}</div>
                <div className="row" style={{ gap: 6, marginTop: 6, flexWrap: "wrap" }}>
                  <span className="chip">
                    <Icon name="pin" size={13} /> {inst.district} · {inst.division} বিভাগ
                  </span>
                  <span className="chip chip-green">
                    {inst.type === "government" ? "সরকারি" : "বেসরকারি"}
                  </span>
                  {inst.collector_status === "ok" && (
                    <span className="chip chip-on">নোটিশ সংগ্রহ চলছে</span>
                  )}
                </div>
              </div>
              <Icon name="chev" size={20} />
            </div>
          </Link>
        ))
      ) : (
        <Empty icon="building" title="কোনো প্রতিষ্ঠান মিলল না" sub="নাম বা জেলা বদলে খুঁজে দেখো।" />
      )}
    </div>
  );
}
