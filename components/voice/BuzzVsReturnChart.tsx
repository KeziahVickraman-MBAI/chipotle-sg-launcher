"use client";
/**
 * BuzzVsReturnChart — does online buzz predict who comes back?
 *
 * Two side-by-side bar panels share the same item order:
 *   left  = buzz share (item's share of all comments that name an item)
 *   right = 21-day return rate (from the order data)
 * They are separate panels on purpose: the two numbers measure different
 * things, so they should not share one axis.
 * The hidden favourite is drawn in the accent colour in both panels.
 */
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, LabelList } from "recharts";
import type { VoiceItem } from "@/lib/types";

type Props = {
  items: VoiceItem[];
  hiddenFavourite: string | null;
};

const asPct = (v: unknown) => (typeof v === "number" ? `${Math.round(v * 100)}%` : "");

export default function BuzzVsReturnChart({ items, hiddenFavourite }: Props) {
  // Mains only (the side has no return rate), sorted by buzz.
  const rows = items
    .filter((i) => i.category === "main" && i.return_rate !== null && i.buzz_share !== null)
    .sort((a, b) => (b.buzz_share ?? 0) - (a.buzz_share ?? 0));
  const height = rows.length * 34 + 40;

  const panel = (key: "buzz_share" | "return_rate", title: string, colour: string, showNames: boolean) => (
    <div>
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">{title}</h3>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 40, bottom: 4, left: 0 }} barCategoryGap={8}>
            <XAxis type="number" domain={[0, "dataMax"]} hide />
            <YAxis
              type="category" dataKey="item" hide={!showNames} width={showNames ? 140 : 0}
              tick={{ fill: "var(--c-text)", fontSize: 12 }} stroke="var(--c-border)"
            />
            <Tooltip
              cursor={{ fill: "var(--c-quad)" }}
              formatter={(v) => asPct(v)}
              contentStyle={{ background: "var(--c-surface)", border: "1px solid var(--c-border)", borderRadius: 6, fontSize: 12 }}
              labelStyle={{ color: "var(--c-text)", fontWeight: 600 }}
              itemStyle={{ color: "var(--c-text)" }}
            />
            <Bar dataKey={key} name={title} radius={[0, 4, 4, 0]} isAnimationActive={false}>
              {rows.map((r) => (
                <Cell key={r.item} fill={r.item === hiddenFavourite ? "var(--c-accent)" : colour} />
              ))}
              {/* Direct value labels: text colour, not the bar colour */}
              <LabelList dataKey={key} position="right" formatter={asPct} fill="var(--c-text)" fontSize={12} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-[1.35fr_1fr] gap-2 sm:gap-6">
      {panel("buzz_share", "Buzz share", "var(--c-series-2)", true)}
      {panel("return_rate", "21-day return", "var(--c-primary)", false)}
    </div>
  );
}
