/**
 * DecisionCard — the "so what" of the whole story: the decision a store
 * manager makes this week. Built from the computed roles, and it degrades
 * gracefully if the data doesn't show a clear hidden favourite.
 */
import Link from "next/link";
import { pct } from "@/lib/format";
import type { Summary } from "@/lib/types";

export default function DecisionCard({ roles }: { roles: Summary["roles"] }) {
  const { hidden_favourite: hero, door_opener: door } = roles;

  return (
    <section aria-labelledby="decision-heading" className="rounded-xl border-2 border-accent bg-surface p-6">
      <p className="font-mono text-xs uppercase tracking-widest text-accent">The decision</p>
      {hero !== null && door !== null ? (
        <>
          <h2 id="decision-heading" className="mt-2 font-display text-2xl font-semibold leading-snug sm:text-3xl">
            Keep the {door.item} on the poster. Put the {hero.item} in people&apos;s hands.
          </h2>
          <p className="mt-3 max-w-3xl text-muted">
            The {door.item} gets people in ({pct(door.trial_share)} of first orders), but only {pct(door.return_rate)} of
            customers whose first main it was come back. The {hero.item} is in just {pct(hero.trial_share)} of first orders,
            yet {pct(hero.return_rate)} of customers whose first main it was return within 21 days. This week&apos;s call: shift counter sampling and menu-board space toward the{" "}
            {hero.item}, or test it first?
          </p>
        </>
      ) : (
        <h2 id="decision-heading" className="mt-2 font-display text-2xl font-semibold">
          No single item stands out yet: keep the menu as is and keep watching returns.
        </h2>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href="/voice-of-customer#brief-heading" className="inline-flex min-h-11 items-center rounded-md bg-ink px-4 text-sm font-medium text-bg">
          Read the weekly brief
        </Link>
        <Link href="/trial-to-favourite" className="inline-flex min-h-11 items-center rounded-md border border-line px-4 text-sm font-medium">
          See the evidence
        </Link>
      </div>
    </section>
  );
}
