/**
 * TagLegend — swatch + name for each comment tag. Shared by the chart
 * and the example quotes so the colours always mean the same thing.
 */
import { TAGS } from "@/lib/tags";

export default function TagLegend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
      {TAGS.map((t) => (
        <li key={t.id} className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-sm" style={{ background: t.colour }} aria-hidden="true" />
          <span>
            <span className="font-medium text-ink">{t.label}</span> · {t.meaning}
          </span>
        </li>
      ))}
    </ul>
  );
}
