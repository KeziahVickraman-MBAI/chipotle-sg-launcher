"use client";
/**
 * TagStackedBar — one horizontal bar per menu item, split into the three
 * comment tags. Items are sorted by total comments, and comments that don't
 * name an item (e.g. "queue at jewel was insane") get their own last row.
 */
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { TAGS } from "@/lib/tags";
import type { TagId, VoiceItem } from "@/lib/types";

type Props = {
  items: VoiceItem[];
  noItem: Record<TagId, number>;
};

type Row = { name: string } & Record<TagId, number>;

export default function TagStackedBar({ items, noItem }: Props) {
  const rows: Row[] = [
    ...items.map((i) => ({ name: i.item, first_reaction: i.first_reaction, return_signal: i.return_signal, price_queue: i.price_queue })),
    { name: "No item mentioned", ...noItem },
  ];

  return (
    // Height grows with the number of rows so bars never get squashed.
    <div style={{ height: rows.length * 34 + 40 }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 0 }} barCategoryGap={6} accessibilityLayer={false}>
          <CartesianGrid stroke="var(--c-border)" horizontal={false} />
          <XAxis type="number" allowDecimals={false} tick={{ fill: "var(--c-muted)", fontSize: 12 }} stroke="var(--c-border)" />
          <YAxis type="category" dataKey="name" width={170} tick={{ fill: "var(--c-text)", fontSize: 12 }} stroke="var(--c-border)" />
          <Tooltip
            cursor={{ fill: "var(--c-quad)" }}
            contentStyle={{ background: "var(--c-surface)", border: "1px solid var(--c-border)", borderRadius: 6, fontSize: 12 }}
            labelStyle={{ color: "var(--c-text)", fontWeight: 600 }}
            itemStyle={{ color: "var(--c-text)" }}
          />
          {TAGS.map((t, i) => (
            <Bar
              key={t.id}
              dataKey={t.id}
              name={t.label}
              stackId="tags"
              fill={t.colour}
              // A 2px surface-coloured stroke leaves a gap between segments.
              stroke="var(--c-surface)"
              strokeWidth={2}
              // Round only the far end of the last segment.
              radius={i === TAGS.length - 1 ? [0, 4, 4, 0] : 0}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
