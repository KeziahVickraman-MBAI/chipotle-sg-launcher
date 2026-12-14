/**
 * DisclaimerBanner — the persistent notice at the top of every page.
 * It is rendered by the root layout inside the sticky top block, so it is
 * always visible, no page can forget it, and it has no close button.
 */
export const DISCLAIMER =
  "Illustrative scenario. Synthetic data. Not affiliated with any brand.";

export default function DisclaimerBanner() {
  return (
    <div
      role="note"
      className="border-b border-line bg-banner px-4 py-2 text-center text-xs font-medium tracking-wide text-ink"
    >
      {DISCLAIMER}
    </div>
  );
}
