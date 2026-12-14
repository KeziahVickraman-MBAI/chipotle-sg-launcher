/**
 * QuadrantLegend — explains the four quadrants and the dot styles in words,
 * so the chart never relies on colour alone.
 */
import { QUADRANTS, QUADRANT_ORDER } from "@/lib/quadrants";

export default function QuadrantLegend({ smallN }: { smallN: number }) {
  return (
    <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
      <dl className="grid gap-2">
        {QUADRANT_ORDER.map((q) => (
          <div key={q}>
            <dt className="inline font-semibold">{QUADRANTS[q].label}: </dt>
            <dd className="inline text-muted">{QUADRANTS[q].meaning}</dd>
          </div>
        ))}
      </dl>
      <ul className="grid gap-2 text-muted">
        <li className="flex items-center gap-2">
          <svg width="22" height="22" aria-hidden="true">
            <circle cx="11" cy="11" r="6" fill="var(--c-accent)" />
            <circle cx="11" cy="11" r="10" fill="none" stroke="var(--c-accent)" strokeWidth="1.5" />
          </svg>
          Ringed: this segment&apos;s hidden favourite
        </li>
        <li className="flex items-center gap-2">
          <svg width="22" height="22" aria-hidden="true"><circle cx="11" cy="11" r="6" fill="var(--c-primary)" /></svg>
          Other mains
        </li>
        <li className="flex items-center gap-2">
          <svg width="22" height="22" aria-hidden="true"><circle cx="11" cy="11" r="6" fill="var(--c-surface)" stroke="var(--c-primary)" strokeWidth="2" /></svg>
          Hollow: small sample (fewer than {smallN} customers)
        </li>
        <li className="flex items-center gap-2">
          <svg width="22" height="22" aria-hidden="true"><line x1="2" y1="11" x2="20" y2="11" stroke="var(--c-muted)" strokeDasharray="4 4" /></svg>
          Dashed lines: the segment&apos;s middle trial share and average return rate
        </li>
      </ul>
    </div>
  );
}
