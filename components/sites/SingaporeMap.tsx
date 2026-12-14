"use client";
/**
 * SingaporeMap — a schematic (NOT to scale) SVG map of Singapore.
 *
 * Layers, drawn bottom to top:
 *   1. island outline (a hand-drawn path stored in sites.json)
 *   2. demand clusters (soft circles; bigger = more demand)
 *   3. the brand's own outlets (squares)
 *   4. lines from each candidate to the outlets it would take sales from
 *   5. site pins (buttons; click or focus to select)
 *
 * No map tiles or external services: everything is plain SVG.
 */
import type { SitesData } from "@/lib/types";
import { netNew, signed } from "@/lib/format";

type Props = {
  data: SitesData;
  selectedId: string;
  onSelect: (id: string) => void;
};

export default function SingaporeMap({ data, selectedId, onSelect }: Props) {
  const outletById = Object.fromEntries(data.outlets.map((o) => [o.id, o]));
  const selected = data.sites.find((s) => s.id === selectedId);

  return (
    <svg
      viewBox={data.map.viewBox}
      className="h-auto w-full"
      role="group"
      aria-label="Schematic map of Singapore showing demand clusters, our outlets and candidate sites. Not to scale."
    >
      {/* 1. Island + Sentosa */}
      <path d={data.map.island_path} fill="var(--c-quad)" stroke="var(--c-border)" strokeWidth={2} />
      <ellipse cx={395} cy={420} rx={28} ry={9} fill="var(--c-quad)" stroke="var(--c-border)" strokeWidth={2} />
      {data.map.labels.map((l) => (
        <text key={l.text} x={l.x} y={l.y} fontSize={18} fill="var(--c-muted)" textAnchor="middle">
          {l.text}
        </text>
      ))}

      {/* 2. Demand clusters: opacity scales with the demand index */}
      {data.clusters.map((c) => (
        <circle key={c.id} cx={c.x} cy={c.y} r={c.r} fill="var(--c-series-2)" fillOpacity={0.08 + c.demand_index / 500} />
      ))}

      {/* 4. Cannibalisation lines for the selected site only */}
      {selected?.takes_from.map((id) => {
        const o = outletById[id];
        if (!o) return null;
        return (
          <line key={id} x1={selected.x} y1={selected.y} x2={o.x} y2={o.y}
            stroke="var(--c-muted)" strokeWidth={1.5} strokeDasharray="5 5" />
        );
      })}

      {/* 3. Our outlets */}
      {data.outlets.map((o) => (
        <rect key={o.id} x={o.x - 9} y={o.y - 9} width={18} height={18} rx={2}
          fill="var(--c-text)" stroke="var(--c-surface)" strokeWidth={2}>
          <title>{o.name}</title>
        </rect>
      ))}

      {/* 5. Site pins. Each is keyboard-focusable and announces its net new. */}
      {data.sites.map((s) => {
        const isSel = s.id === selectedId;
        const colour = s.status === "flagship" ? "var(--c-accent)" : "var(--c-primary)";
        const net = netNew(s);
        return (
          <g
            key={s.id}
            role="button"
            tabIndex={0}
            aria-pressed={isSel}
            aria-label={`${s.name}, net ${signed(net)} ${data.unit_label} per day`}
            onClick={() => onSelect(s.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(s.id); }
            }}
            className="cursor-pointer"
          >
            {/* invisible larger hit area for touch */}
            <circle cx={s.x} cy={s.y} r={22} fill="transparent" />
            <circle cx={s.x} cy={s.y} r={isSel ? 14 : 11} fill={colour} stroke="var(--c-surface)" strokeWidth={3} />
            {isSel && <circle cx={s.x} cy={s.y} r={21} fill="none" stroke={colour} strokeWidth={2} />}
            <text x={s.x} y={s.y - 26} textAnchor="middle" fontSize={20} fontWeight={isSel ? 700 : 500} fill="var(--c-text)">
              {signed(net)}
            </text>
          </g>
        );
      })}

      <text x={790} y={470} textAnchor="end" fontSize={16} fill="var(--c-muted)">
        Schematic · not to scale
      </text>
    </svg>
  );
}
