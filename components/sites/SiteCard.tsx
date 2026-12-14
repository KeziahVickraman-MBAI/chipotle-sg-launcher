/**
 * SiteCard — the numbers for one site:
 *   sold   = cups a day the site would sell
 *   taken  = of those, cups that would otherwise have been bought at one of
 *            our own nearby outlets (cannibalisation)
 *   net    = sold − taken: the demand the site actually adds
 * A small bar shows what share of sales is genuinely new.
 */
import Badge from "@/components/ui/Badge";
import { int, netNew, signed } from "@/lib/format";
import type { Site } from "@/lib/types";

type Props = {
  site: Site;
  unitLabel: string;
  selected: boolean;
  onSelect: () => void;
};

export default function SiteCard({
  site,
  unitLabel,
  selected,
  onSelect,
}: Props) {
  const net = netNew(site);
  const newShare =
    site.cups_sold_per_day > 0 ? net / site.cups_sold_per_day : 0;

  return (
    <article
      className={`rounded-lg border bg-surface p-4 transition-colors ${
        selected ? "border-ink" : "border-line"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{site.name}</h3>
        {site.status === "flagship" ? (
          <Badge tone="accent">Flagship · store one</Badge>
        ) : (
          <Badge>Candidate</Badge>
        )}
      </div>
      <p className="mt-1 text-sm text-muted">{site.note}</p>

      <dl className="mt-4 grid grid-cols-3 gap-2 tabular">
        <div>
          <dt className="text-xs text-muted">Sells</dt>
          <dd className="text-lg font-semibold">
            {int(site.cups_sold_per_day)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Takes from nearby</dt>
          <dd className="text-lg font-semibold">
            {int(site.cups_taken_from_nearby)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Net new</dt>
          <dd className="text-lg font-semibold text-primary">{signed(net)}</dd>
        </div>
      </dl>
      <p className="mt-1 text-xs text-muted">{unitLabel} per day</p>

      {/* Share-of-sales bar: coloured part = new demand, grey rest = taken from us */}
      <div
        className="mt-3 flex h-2 overflow-hidden rounded-full bg-line"
        aria-hidden="true"
      >
        <div
          className="h-full bg-primary"
          style={{ width: `${newShare * 100}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-muted">
        {Math.round(newShare * 100)}% of its sales are new to the brand
      </p>

      {selected && <p className="mt-3 text-sm">{site.rationale}</p>}

      {/* The card's content isn't inside the button (buttons may only hold
            plain text), so selection gets its own small control. */}
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className="mt-3 min-h-11 rounded-md border border-line px-3 text-sm text-muted hover:text-ink"
      >
        {selected ? "Shown on map" : "Show on map"}
      </button>
    </article>
  );
}
