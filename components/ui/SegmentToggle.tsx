"use client";
/**
 * SegmentToggle — a row of buttons that behaves like a radio group
 * (only one can be picked). Arrow keys move the selection, as screen-reader
 * users expect from role="radiogroup".
 */
import { useRef } from "react";

type Option<T extends string> = { id: T; label: string };

type Props<T extends string> = {
  label: string; // accessible name for the whole group
  options: Option<T>[];
  value: T;
  onChange: (next: T) => void;
};

export default function SegmentToggle<T extends string>({ label, options, value, onChange }: Props<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(e: React.KeyboardEvent, index: number) {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1
      : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + options.length) % options.length;
    onChange(options[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1 rounded-lg border border-line bg-surface p-1">
      {options.map((opt, i) => {
        const selected = opt.id === value;
        return (
          <button
            key={opt.id}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={selected}
            // Only the selected option is in the tab order (roving tabindex).
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(opt.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`min-h-11 rounded-md px-3 text-sm transition-colors ${
              selected ? "bg-ink text-bg" : "text-muted hover:text-ink"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
