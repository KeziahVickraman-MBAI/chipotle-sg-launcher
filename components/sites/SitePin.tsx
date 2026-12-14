/**
 * SitePin — one candidate (or flagship) site on the schematic map.
 * Shows net new demand above the pin and a short name below. It behaves
 * like a button: click, Enter or Space selects it.
 */
import type { Site } from "@/lib/types";
import { netNew, signed } from "@/lib/format";

type Props = {
  site: Site;
  unitLabel: string;
  selected: boolean;
  onSelect: () => void;
};

export default function SitePin({ site: s, unitLabel, selected, onSelect }: Props) {
  const colour = s.status === "flagship" ? "var(--c-accent)" : "var(--c-primary)";
  const net = netNew(s);

  return (
    <g
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`${s.name}, net ${signed(net)} ${unitLabel} per day`}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(); }
      }}
      className="cursor-pointer"
    >
      {/* invisible larger hit area for touch */}
      <circle cx={s.x} cy={s.y} r={26} fill="transparent" />
      <circle cx={s.x} cy={s.y} r={selected ? 14 : 11} fill={colour} stroke="var(--c-surface)" strokeWidth={3} />
      {selected && <circle cx={s.x} cy={s.y} r={21} fill="none" stroke={colour} strokeWidth={2} />}
      <text x={s.x} y={s.y - 26} textAnchor="middle" fontSize={20} fontWeight={selected ? 700 : 600} fill="var(--c-text)">
        {signed(net)}
      </text>
      <text x={s.x} y={s.y + 42} textAnchor="middle" fontSize={15} fill="var(--c-muted)">
        {s.short}
      </text>
    </g>
  );
}
