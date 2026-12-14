"use client";
/**
 * TrialReturnExplorer — the interactive part of the Trial to Favourite page.
 * It holds one piece of state (the selected segment) and passes that
 * segment's data down to the chart, legend and table.
 */
import { useState } from "react";
import SegmentToggle from "@/components/ui/SegmentToggle";
import ChartFrame from "@/components/ui/ChartFrame";
import TrialReturnScatter from "./TrialReturnScatter";
import QuadrantLegend from "./QuadrantLegend";
import ItemTable from "./ItemTable";
import { pct, int } from "@/lib/format";
import { SEGMENT_HELP, SEGMENT_PLURAL } from "@/lib/quadrants";
import type { SegmentId, TrialReturnData } from "@/lib/types";

export default function TrialReturnExplorer({ data }: { data: TrialReturnData }) {
  const [segmentId, setSegmentId] = useState<SegmentId>("all");
  const segment = data.segments.find((s) => s.id === segmentId) ?? data.segments[0];
  const hero = segment.items.find((i) => i.item === segment.hidden_favourite);

  // One sentence that states the finding, so the chart is optional reading.
  const finding = hero && hero.return_rate !== null
    ? <>Among <strong className="text-ink">{SEGMENT_PLURAL[segment.id]}</strong>, the hidden favourite is the{" "}
        <strong className="text-accent">{hero.item}</strong>: {pct(hero.trial_share)} of first orders include it,
        but {pct(hero.return_rate)} of customers whose first main it was come back within 21 days
        (segment average {pct(segment.return_rate)}).</>
    : <>No clear hidden favourite in this segment.</>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <SegmentToggle
          label="Customer segment"
          value={segmentId}
          onChange={setSegmentId}
          options={data.segments.map((s) => ({ id: s.id, label: s.label }))}
        />
        <p className="text-sm text-muted">
          {SEGMENT_HELP[segment.id]} {int(segment.customers)} customers, {int(segment.eligible)} eligible for the return check.
        </p>
      </div>

      {/* aria-live announces the new finding when the segment changes */}
      <ChartFrame
        title="Trial share vs 21-day return, by first main ordered"
        summary={<span aria-live="polite">{finding}</span>}
        caption={<>Mains only. Each dot is a menu item; hover or tap for details. Axes are fixed across segments so you can compare them.</>}
      >
        <TrialReturnScatter segment={segment} axis={data.axis} />
        <QuadrantLegend smallN={data.small_sample_n} />
      </ChartFrame>

      <section aria-labelledby="item-table-heading" className="rounded-lg border border-line bg-surface p-4 sm:p-5">
        <h2 id="item-table-heading" className="mb-3 text-base font-semibold">
          Every item: {SEGMENT_PLURAL[segment.id]}
        </h2>
        <ItemTable items={segment.items} hiddenFavourite={segment.hidden_favourite} />
      </section>
    </div>
  );
}
