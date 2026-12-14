/**
 * Trial to Favourite — page 3 of the story: after opening, what do people
 * try, and what brings them back?
 * A server component: it loads the data and hands it to the interactive
 * explorer (a client component).
 */
import type { Metadata } from "next";
import PageIntro from "@/components/layout/PageIntro";
import StoryNext from "@/components/layout/StoryNext";
import DefinitionNote from "@/components/ui/DefinitionNote";
import TrialReturnExplorer from "@/components/trial/TrialReturnExplorer";
import { trialReturn, summary } from "@/lib/data";
import { date, int } from "@/lib/format";

export const metadata: Metadata = { title: "Trial to Favourite" };

export default function TrialToFavouritePage() {
  return (
    <>
      <PageIntro
        step={3}
        kicker="After opening"
        title="What people try is not what brings them back"
        lede={
          <>
            Trial share shows what gets people through the door. The 21-day return rate shows
            what turns them into regulars. Plot one against the other and the menu sorts itself into four groups.
          </>
        }
      />

      <TrialReturnExplorer data={trialReturn} />

      <DefinitionNote>
        <p><strong>Trial share</strong>: share of customers&apos; first orders that include the item.</p>
        <p>
          <strong>21-day return</strong>: share of customers who placed another order within 21 days of their first.
          Each customer is counted under their <em>first item</em>: the most expensive main in their first order
          (ties go to the item listed first).
        </p>
        <p>
          Only customers whose first visit was on or before {date(summary.eligibility_cutoff)} (21 days before the
          last date in the data) are counted for returns: {int(summary.eligible_customers)} of {int(summary.customers)}.
        </p>
        <p>
          <strong>Quadrant lines</strong>: a vertical line halfway between the segment&apos;s middle main and the next most-tried one (so the top half of mains count as high trial), and the segment&apos;s overall return rate.
          The hidden favourite is the best-returning low-trial main with at least {trialReturn.small_sample_n} customers.
        </p>
        <p>
          This is descriptive, not causal: people who pick a given item may differ in other ways. Tourists mostly fly home,
          so their return rates are low across the board.
        </p>
      </DefinitionNote>

      <StoryNext current="/trial-to-favourite" />
    </>
  );
}
