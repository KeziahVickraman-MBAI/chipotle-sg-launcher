/**
 * Wordmark — the original "Firstfold" logo: a square with one folded corner
 * (a page being turned to chapter one) next to the name in the serif face.
 * Drawn in inline SVG so it inherits theme colours.
 */
export default function Wordmark() {
  return (
    <span className="flex items-center gap-2">
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        {/* the sheet, minus its top-right corner */}
        <path d="M2 2 H14 L20 8 V20 H2 Z" fill="var(--c-primary)" />
        {/* the folded-over corner */}
        <path d="M14 2 V8 H20 Z" fill="var(--c-accent)" />
      </svg>
      <span className="font-display text-xl font-semibold tracking-tight">Firstfold</span>
    </span>
  );
}
