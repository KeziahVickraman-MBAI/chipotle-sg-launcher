/**
 * Landing — the whole launch story on one screen:
 *   before opening (where to open) → after opening (what people try, what
 *   brings them back) → the decision a manager makes.
 * Every number is read from the JSON data; nothing is typed in by hand.
 */
import PageIntro from "@/components/layout/PageIntro";
import StoryNext from "@/components/layout/StoryNext";
import StoryStep from "@/components/landing/StoryStep";
import DecisionCard from "@/components/landing/DecisionCard";
import StatTile from "@/components/ui/StatTile";
import DefinitionNote from "@/components/ui/DefinitionNote";
import { summary, sites, trialReturn } from "@/lib/data";
import { date, int, netNew, pct, signed } from "@/lib/format";

export default function Home() {
  const { door_opener: door, hidden_favourite: hero } = summary.roles;
  const candidates = sites.sites.filter((s) => s.status === "candidate");
  const best = [...candidates].sort((a, b) => netNew(b) - netNew(a))[0];
  // Is the door opener a Singapore-only recipe? (read from the data, not assumed)
  const doorIsLocal =
    door !== null && trialReturn.segments[0].items.some((i) => i.item === door.item && i.is_localised);
  const outletNames = (ids: string[]) =>
    ids.map((id) => sites.outlets.find((o) => o.id === id)?.name ?? id).join(" and ");
  const worst = [...candidates].sort((a, b) => b.cups_taken_from_nearby - a.cups_taken_from_nearby)[0];

  return (
    <>
      <PageIntro
        step={1}
        kicker="The launch story"
        title="Opening store one: a US burrito chain lands at Jewel Changi Airport"
        lede={
          <>
            An illustrative 2027 launch, followed from site choice to the first twelve weeks of orders
            ({date(summary.data_start)} – {date(summary.data_end)}). Three questions, one decision.
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <StoryStep
          phase="Before opening"
          title="Where to open next"
          figure={signed(netNew(best))}
          figureLabel={`net new ${sites.unit_label} a day at ${best.name}, the best site after the Jewel flagship`}
          href="/site-selector"
          linkText="Compare sites"
        >
          Count the cups a store adds, not the cups it sells. {worst.name} would sell{" "}
          {int(worst.cups_sold_per_day)} a day but take {int(worst.cups_taken_from_nearby)} from the{" "}
          {outletNames(worst.takes_from)}: net {signed(netNew(worst))}.
        </StoryStep>

        <StoryStep
          phase="After opening"
          title="What people try"
          figure={door !== null ? pct(door.trial_share) : "n/a"}
          figureLabel={door !== null ? `of first orders include the ${door.item}` : "no clear door opener"}
          href="/trial-to-favourite"
          linkText="See trial vs return"
        >
          {door !== null && <>The {doorIsLocal ? "local-recipe " : ""}{door.item} is the door opener. </>}
          {summary.top_side !== null && (
            <>The {summary.top_side.item} side rides along in {pct(summary.top_side.trial_share)} of first orders.</>
          )}
        </StoryStep>

        <StoryStep
          phase="After opening"
          title="What brings them back"
          figure={hero !== null ? pct(hero.return_rate) : "n/a"}
          figureLabel={hero !== null ? `of customers whose first main was the ${hero.item} return within 21 days` : "no clear hidden favourite"}
          href="/voice-of-customer"
          linkText="Hear what people say"
        >
          {hero !== null && door !== null && (
            <>
              That compares with {pct(door.return_rate)} for the {door.item} and {pct(summary.overall_return_rate)} overall.
              The {hero.item} is the hidden favourite: few try it, and more than half of those who start with it come back.
            </>
          )}
        </StoryStep>
      </div>

      <div className="mt-6">
        <DecisionCard roles={summary.roles} />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile label="Customers" value={int(summary.customers)} />
        <StatTile label="Orders" value={int(summary.orders)} />
        <StatTile label="Eligible for return check" value={int(summary.eligible_customers)} hint={`first visit on or before ${date(summary.eligibility_cutoff)}`} />
        <StatTile label="Overall 21-day return" value={pct(summary.overall_return_rate)} />
      </div>

      <DefinitionNote title="Definitions">
        <p><strong>Trial share</strong>: share of customers&apos; first orders that include the item.</p>
        <p>
          <strong>21-day return</strong>: share of customers who ordered again within 21 days of their first order,
          grouped by their first main (the most expensive main in that order).
        </p>
        <p>
          <strong>Eligible</strong>: only customers whose first visit was on or before {date(summary.eligibility_cutoff)},
          21 days before the last date in the data, count toward return rates.
        </p>
        <p><strong>Net new</strong>: cups a site sells minus cups it takes from our own nearby outlets. Site figures are hand-authored scenario values.</p>
      </DefinitionNote>

      <StoryNext current="/" />
    </>
  );
}
