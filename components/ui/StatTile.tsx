/**
 * StatTile — one big number with a label underneath (and an optional hint).
 * Use it when the number itself is the message; a chart would add nothing.
 */
type Props = {
  label: string;
  value: string; // already formatted (see lib/format.ts)
  hint?: string;
};

export default function StatTile({ label, value, hint }: Props) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <div className="font-display text-3xl font-semibold tabular">{value}</div>
      <div className="mt-1 text-sm text-ink">{label}</div>
      {hint && <div className="mt-1 text-xs text-muted">{hint}</div>}
    </div>
  );
}
