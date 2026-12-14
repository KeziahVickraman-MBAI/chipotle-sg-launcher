/**
 * SiteLegend — what each mark on the schematic map means.
 */
export default function SiteLegend() {
  const items = [
    { label: "Flagship (Jewel)", mark: <circle cx="11" cy="11" r="7" fill="var(--c-accent)" /> },
    { label: "Candidate site", mark: <circle cx="11" cy="11" r="7" fill="var(--c-primary)" /> },
    { label: "Our outlet (open or committed)", mark: <rect x="4" y="4" width="14" height="14" rx="2" fill="var(--c-text)" /> },
    { label: "Demand cluster (darker = more demand)", mark: <circle cx="11" cy="11" r="10" fill="var(--c-series-2)" fillOpacity="0.25" /> },
    { label: "Takes sales from (selected site)", mark: <line x1="1" y1="11" x2="21" y2="11" stroke="var(--c-muted)" strokeWidth="1.5" strokeDasharray="5 5" /> },
  ];
  return (
    <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-2">
          <svg width="22" height="22" aria-hidden="true">{i.mark}</svg>
          {i.label}
        </li>
      ))}
    </ul>
  );
}
