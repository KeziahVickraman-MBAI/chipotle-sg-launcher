"use client";
/**
 * TrialReturnScatter — the core chart of the app.
 *
 *   x = trial share   (how many first orders include the item)
 *   y = 21-day return (how many of the people who started with it came back)
 *
 * Two dashed reference lines split the plot at the segment's thresholds,
 * giving four labelled quadrants. Only mains are plotted (sides have no
 * return rate). The hidden favourite is drawn larger, in the accent colour,
 * with a ring and a direct label; small samples are hollow.
 */
import {
  ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  ReferenceLine, ReferenceArea, Tooltip,
} from "recharts";
import ScatterTooltip from "./ScatterTooltip";
import { QUADRANTS } from "@/lib/quadrants";
import type { TrialItem, TrialSegment } from "@/lib/types";

type Props = {
  segment: TrialSegment;
  axis: { x_max: number; y_max: number }; // fixed so axes don't jump between segments
};

const asPct = (v: number) => `${Math.round(v * 100)}%`;

/** Evenly spaced ticks from 0 to max, e.g. ticks(0.3, 0.05) -> [0, 0.05, …, 0.3]. */
const ticks = (max: number, step: number) =>
  Array.from({ length: Math.round(max / step) + 1 }, (_, i) => +(i * step).toFixed(2));

export default function TrialReturnScatter({ segment, axis }: Props) {
  const { thresholds, hidden_favourite } = segment;
  const points = segment.items.filter((i) => i.category === "main" && i.return_rate !== null);

  // Items worth a direct label: the hidden favourite plus the biggest
  // door opener and keeper. Everything else is in the tooltip and table.
  const biggest = (q: TrialItem["quadrant"]) =>
    points.filter((p) => p.quadrant === q).sort((a, b) => b.trial_share - a.trial_share)[0]?.item;
  const labelled = new Set([hidden_favourite, biggest("door_opener"), biggest("keeper")]);

  // Custom dot renderer. Recharts gives us the pixel position (cx, cy) and
  // the original data row (payload).
  function Dot(props: unknown) {
    const { cx = 0, cy = 0, payload } = props as { cx?: number; cy?: number; payload: TrialItem };
    const isHero = payload.item === hidden_favourite;
    const colour = isHero ? "var(--c-accent)" : "var(--c-primary)";
    const r = isHero ? 9 : 6;
    const onRight = payload.trial_share > axis.x_max * 0.5;
    return (
      <g>
        {/* 2px surface-coloured ring keeps overlapping dots distinct */}
        <circle cx={cx} cy={cy} r={r + 2} fill="var(--c-surface)" />
        <circle
          cx={cx} cy={cy} r={r}
          fill={payload.small_sample ? "var(--c-surface)" : colour}
          stroke={colour} strokeWidth={2}
        />
        {isHero && <circle cx={cx} cy={cy} r={r + 5} fill="none" stroke={colour} strokeWidth={1.5} />}
        {labelled.has(payload.item) && (
          // Points near the right edge get their label on the left so the
          // text isn't clipped.
          <text
            x={onRight ? cx - r - 8 : cx + r + 8} y={cy + 4}
            textAnchor={onRight ? "end" : "start"}
            fontSize={12} fontWeight={isHero ? 700 : 500}
            fill="var(--c-text)"
          >
            {payload.item}
          </text>
        )}
      </g>
    );
  }

  // Quadrant boxes: each spans from a threshold to the axis edge.
  const tx = thresholds.trial_share;
  const ty = thresholds.return_rate;
  const boxes = [
    { q: "hidden_favourite", x1: 0, x2: tx, y1: ty, y2: axis.y_max, pos: "insideTopLeft" },
    { q: "keeper", x1: tx, x2: axis.x_max, y1: ty, y2: axis.y_max, pos: "insideTopRight" },
    { q: "fading", x1: 0, x2: tx, y1: 0, y2: ty, pos: "insideBottomLeft" },
    { q: "door_opener", x1: tx, x2: axis.x_max, y1: 0, y2: ty, pos: "insideBottomRight" },
  ] as const;

  return (
    <div className="h-[380px] w-full sm:h-[440px]">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart
          margin={{ top: 16, right: 24, bottom: 32, left: 8 }}
          // The item table below is the accessible alternative, so skip
          // Recharts' built-in (unlabelled) keyboard layer.
          accessibilityLayer={false}
        >
          {boxes.map((b) => (
            <ReferenceArea
              key={b.q}
              x1={b.x1} x2={b.x2} y1={b.y1} y2={b.y2}
              // Tint only the hidden-favourite quadrant so the eye goes there.
              fill={b.q === "hidden_favourite" ? "var(--c-quad)" : "transparent"}
              fillOpacity={1}
              stroke="none"
              label={{
                value: QUADRANTS[b.q].label,
                position: b.pos,
                fill: "var(--c-muted)",
                fontSize: 12,
                fontWeight: 600,
              }}
            />
          ))}
          <CartesianGrid stroke="var(--c-border)" strokeDasharray="0" vertical={false} />
          <XAxis
            type="number" dataKey="trial_share" domain={[0, axis.x_max]} ticks={ticks(axis.x_max, 0.05)}
            tickFormatter={asPct} tick={{ fill: "var(--c-muted)", fontSize: 12 }}
            stroke="var(--c-border)"
            label={{ value: "Trial share: % of first orders with the item →", position: "insideBottom", offset: -18, fill: "var(--c-muted)", fontSize: 12 }}
          />
          <YAxis
            type="number" dataKey="return_rate" domain={[0, axis.y_max]} ticks={ticks(axis.y_max, 0.2)}
            tickFormatter={asPct} tick={{ fill: "var(--c-muted)", fontSize: 12 }}
            stroke="var(--c-border)" width={56}
            label={{ value: "21-day return →", angle: -90, position: "insideLeft", offset: 4, fill: "var(--c-muted)", fontSize: 12, dy: 50 }}
          />
          <ReferenceLine x={tx} stroke="var(--c-muted)" strokeDasharray="4 4" />
          <ReferenceLine y={ty} stroke="var(--c-muted)" strokeDasharray="4 4" />
          <Tooltip content={<ScatterTooltip />} cursor={false} />
          <Scatter data={points} shape={Dot} isAnimationActive={false} />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
