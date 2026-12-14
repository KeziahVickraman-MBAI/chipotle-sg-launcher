"use client";
/**
 * SiteExplorer — keeps the map and the cards in sync. Selecting a pin
 * highlights its card (and vice versa) and draws its cannibalisation lines.
 */
import { useState } from "react";
import SingaporeMap from "./SingaporeMap";
import SiteCard from "./SiteCard";
import SiteLegend from "./SiteLegend";
import { netNew } from "@/lib/format";
import type { SitesData } from "@/lib/types";

export default function SiteExplorer({ data }: { data: SitesData }) {
  // Flagship first, then candidates from most to least net new demand.
  const ordered = [...data.sites].sort((a, b) =>
    a.status !== b.status ? (a.status === "flagship" ? -1 : 1) : netNew(b) - netNew(a),
  );
  const [selectedId, setSelectedId] = useState(ordered[1]?.id ?? ordered[0].id);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <figure className="min-w-0 self-start rounded-lg border border-line bg-surface p-4 lg:sticky lg:top-32">
        <SingaporeMap data={data} selectedId={selectedId} onSelect={setSelectedId} />
        <SiteLegend />
        <figcaption className="mt-2 text-xs text-muted">
          Numbers above pins are net new {data.unit_label} per day. Select a pin or card to see which of our outlets it takes from.
        </figcaption>
      </figure>
      <div className="min-w-0 space-y-3">
        <h2 className="text-base font-semibold">Sites, ranked by net new demand</h2>
        {ordered.map((s) => (
          <SiteCard
            key={s.id}
            site={s}
            unitLabel={data.unit_label}
            selected={s.id === selectedId}
            onSelect={() => setSelectedId(s.id)}
          />
        ))}
      </div>
    </div>
  );
}
