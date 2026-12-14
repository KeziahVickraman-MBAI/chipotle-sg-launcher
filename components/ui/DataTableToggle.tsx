"use client";
/**
 * DataTableToggle — shows a chart, with a button to swap it for the same
 * numbers as a table. Tables help screen-reader users and anyone who wants
 * exact values.
 */
import { useState } from "react";

type Props = {
  chart: React.ReactNode;
  table: React.ReactNode;
};

export default function DataTableToggle({ chart, table }: Props) {
  const [showTable, setShowTable] = useState(false);

  return (
    <div>
      <div className="mb-2 flex justify-end">
        <button
          type="button"
          aria-pressed={showTable}
          onClick={() => setShowTable((v) => !v)}
          className="min-h-11 rounded-md border border-line px-3 text-sm text-muted hover:text-ink"
        >
          {showTable ? "Show chart" : "Show table"}
        </button>
      </div>
      {showTable ? table : chart}
    </div>
  );
}
