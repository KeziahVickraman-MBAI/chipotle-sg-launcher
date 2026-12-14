/**
 * TagTable — the same numbers as TagStackedBar, as a table.
 */
import { TAGS } from "@/lib/tags";
import type { TagId, VoiceItem } from "@/lib/types";

type Props = {
  items: VoiceItem[];
  noItem: Record<TagId, number>;
};

export default function TagTable({ items, noItem }: Props) {
  const rows = [
    ...items.map((i) => ({ name: i.item, counts: i as Record<TagId, number>, total: i.total })),
    { name: "No item mentioned", counts: noItem, total: TAGS.reduce((n, t) => n + noItem[t.id], 0) },
  ];
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] text-left text-sm">
        <caption className="sr-only">Social comments by menu item and tag</caption>
        <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
          <tr>
            <th scope="col" className="py-2 pr-3 font-medium">Item</th>
            {TAGS.map((t) => (
              <th key={t.id} scope="col" className="py-2 pr-3 text-right font-medium">{t.label}</th>
            ))}
            <th scope="col" className="py-2 text-right font-medium">Total</th>
          </tr>
        </thead>
        <tbody className="tabular">
          {rows.map((r) => (
            <tr key={r.name} className="border-b border-line last:border-0">
              <th scope="row" className="py-2 pr-3 font-medium">{r.name}</th>
              {TAGS.map((t) => (
                <td key={t.id} className="py-2 pr-3 text-right">{r.counts[t.id]}</td>
              ))}
              <td className="py-2 text-right font-semibold">{r.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
