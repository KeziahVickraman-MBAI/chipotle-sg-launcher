/**
 * BuzzVsReturnChart — does online buzz predict who comes back?
 *
 * One row per main, three bar columns, each on its own 0–max scale:
 *   Buzz share          the item's share of all comments that name an item
 *   Return-signal share of the item's own comments, how many say "came back"
 *   21-day return       the real return rate from the order data
 * Built with plain HTML + CSS widths (no chart library): it's really a table
 * with bars in it, so it stays readable on phones and for screen readers.
 * The hidden favourite row is highlighted.
 */
import { pct } from "@/lib/format";
import type { VoiceItem } from "@/lib/types";

type Props = {
  items: VoiceItem[];
  hiddenFavourite: string | null;
};

type Key = "buzz_share" | "return_signal_share" | "return_rate";

const COLUMNS: { key: Key; label: string; colour: string }[] = [
  { key: "buzz_share", label: "Buzz share", colour: "var(--c-series-2)" },
  { key: "return_signal_share", label: "Return-signal share", colour: "var(--c-accent)" },
  { key: "return_rate", label: "Actual 21-day return", colour: "var(--c-primary)" },
];

export default function BuzzVsReturnChart({ items, hiddenFavourite }: Props) {
  // Mains only (the side has no return rate), most-discussed first.
  const rows = items
    .filter((i) => i.category === "main" && i.return_rate !== null)
    .sort((a, b) => (b.buzz_share ?? 0) - (a.buzz_share ?? 0));

  // Each column gets its own scale: the longest bar fills the cell.
  const max = (k: Key) => Math.max(...rows.map((r) => r[k] ?? 0)) || 1;
  const maxes = Object.fromEntries(COLUMNS.map((c) => [c.key, max(c.key)])) as Record<Key, number>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-sm">
        <caption className="sr-only">Buzz share, return-signal share and actual 21-day return by main</caption>
        <thead className="text-xs uppercase tracking-wide text-muted">
          <tr>
            <th scope="col" className="pb-2 pr-3 font-medium">Item</th>
            {COLUMNS.map((c) => (
              <th key={c.key} scope="col" className="pb-2 pr-3 font-medium">{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="tabular">
          {rows.map((r) => {
            const hero = r.item === hiddenFavourite;
            return (
              <tr key={r.item} className={hero ? "bg-banner" : undefined}>
                <th scope="row" className={`py-1.5 pl-1 pr-3 ${hero ? "font-semibold text-accent" : "font-medium"}`}>
                  {r.item}
                </th>
                {COLUMNS.map((c) => {
                  const v = r[c.key];
                  return (
                    <td key={c.key} className="w-1/4 py-1.5 pr-3">
                      <div className="flex items-center gap-2">
                        {/* The bar: width is the value relative to the column's max */}
                        <div className="h-3 flex-1">
                          <div
                            className="h-full rounded-r"
                            style={{ width: `${((v ?? 0) / maxes[c.key]) * 100}%`, background: c.colour }}
                          />
                        </div>
                        <span className="w-9 text-right text-xs">{pct(v)}</span>
                      </div>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
