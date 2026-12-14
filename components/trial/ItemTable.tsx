/**
 * ItemTable — every menu item with its exact numbers. This is the text
 * alternative to the scatter chart, and the only place the side dish
 * appears (it has a trial share but no return rate, shown as "n/a").
 */
import Badge from "@/components/ui/Badge";
import { pct, int } from "@/lib/format";
import { QUADRANTS } from "@/lib/quadrants";
import type { TrialItem } from "@/lib/types";

type Props = {
  items: TrialItem[];
  hiddenFavourite: string | null;
};

export default function ItemTable({ items, hiddenFavourite }: Props) {
  // Highest trial share first: the order a manager would scan the menu in.
  const rows = [...items].sort((a, b) => b.trial_share - a.trial_share);

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-sm">
        <caption className="sr-only">Trial share and 21-day return rate by menu item</caption>
        <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
          <tr>
            <th scope="col" className="py-2 pr-3 font-medium">Item</th>
            <th scope="col" className="py-2 pr-3 text-right font-medium">Trial share</th>
            <th scope="col" className="py-2 pr-3 text-right font-medium">21-day return</th>
            <th scope="col" className="py-2 pr-3 text-right font-medium">n</th>
            <th scope="col" className="py-2 font-medium">Quadrant</th>
          </tr>
        </thead>
        <tbody className="tabular">
          {rows.map((r) => (
            <tr key={r.item} className="border-b border-line last:border-0">
              <th scope="row" className="py-2 pr-3 font-medium">
                <span className="flex flex-wrap items-center gap-2">
                  {r.item}
                  {r.item === hiddenFavourite && <Badge tone="accent">Hidden favourite</Badge>}
                  {r.is_localised && <Badge>Local recipe</Badge>}
                  {r.category === "side" && <Badge>Side</Badge>}
                </span>
              </th>
              <td className="py-2 pr-3 text-right">{pct(r.trial_share, 1)}</td>
              <td className="py-2 pr-3 text-right">{pct(r.return_rate, 1)}</td>
              <td className="py-2 pr-3 text-right">
                {int(r.n_eligible)}
                {r.small_sample && <span className="ml-1 text-xs text-muted">(small)</span>}
              </td>
              <td className="py-2 text-muted">
                {r.quadrant === null ? "n/a" : QUADRANTS[r.quadrant].label}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
