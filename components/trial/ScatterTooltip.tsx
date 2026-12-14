/**
 * ScatterTooltip — the hover card for one menu item on the scatter chart.
 * Recharts passes `active` and `payload`; payload[0].payload is our data row.
 */
import { pct, int } from "@/lib/format";
import { QUADRANTS } from "@/lib/quadrants";
import type { TrialItem } from "@/lib/types";

type Props = {
  active?: boolean;
  payload?: readonly { payload?: TrialItem }[];
};

export default function ScatterTooltip({ active, payload }: Props) {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;

  return (
    <div className="rounded-md border border-line bg-surface px-3 py-2 text-xs shadow-sm">
      <div className="mb-1 font-semibold text-ink">{item.item}</div>
      <div className="tabular text-muted">Trial share: <span className="text-ink">{pct(item.trial_share, 1)}</span></div>
      <div className="tabular text-muted">21-day return: <span className="text-ink">{pct(item.return_rate, 1)}</span></div>
      <div className="tabular text-muted">
        n = {int(item.n_eligible)} eligible
        {item.small_sample && " · small sample"}
      </div>
      {item.quadrant !== null && (
        <div className="mt-1 text-muted">{QUADRANTS[item.quadrant].label}</div>
      )}
    </div>
  );
}
