/**
 * ScatterDot — how one menu item is drawn on the trial-vs-return scatter.
 *
 * Recharts calls this for every point and passes the pixel position
 * (cx, cy) plus the original data row (payload). We add our own props:
 *   hero      — is this the segment's hidden favourite? (accent colour, ring)
 *   labelled  — should the item name be printed next to the dot?
 *               (non-hero labels are hidden on phones to avoid overlaps)
 *   flipLabel — put the label on the left (for dots near the right edge)
 * Small samples are drawn hollow.
 */
import type { TrialItem } from "@/lib/types";

type Props = {
  cx?: number;
  cy?: number;
  payload?: TrialItem;
  hero: boolean;
  labelled: boolean;
  flipLabel: boolean;
};

export default function ScatterDot({ cx = 0, cy = 0, payload, hero, labelled, flipLabel }: Props) {
  if (!payload) return null;
  const colour = hero ? "var(--c-accent)" : "var(--c-primary)";
  const r = hero ? 9 : 6;

  return (
    <g>
      {/* 2px surface-coloured ring keeps overlapping dots distinct */}
      <circle cx={cx} cy={cy} r={r + 2} fill="var(--c-surface)" />
      <circle
        cx={cx} cy={cy} r={r}
        fill={payload.small_sample ? "var(--c-surface)" : colour}
        stroke={colour} strokeWidth={2}
      />
      {hero && <circle cx={cx} cy={cy} r={r + 5} fill="none" stroke={colour} strokeWidth={1.5} />}
      {labelled && (
        <text
          x={flipLabel ? cx - r - 8 : cx + r + 8} y={cy + 4}
          textAnchor={flipLabel ? "end" : "start"}
          fontSize={12} fontWeight={hero ? 700 : 500}
          fill="var(--c-text)"
          // On phones only the hero keeps its label; the rest would collide.
          className={hero ? undefined : "max-sm:hidden"}
        >
          {payload.item}
        </text>
      )}
    </g>
  );
}
