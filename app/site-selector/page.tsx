/**
 * Site Selector — page 2 of the story: before opening, where to open.
 * The point of the page: a busy site is not automatically a good site.
 * What matters is net new demand after subtracting sales taken from our
 * own nearby outlets.
 */
import type { Metadata } from "next";
import PageIntro from "@/components/layout/PageIntro";
import StoryNext from "@/components/layout/StoryNext";
import DefinitionNote from "@/components/ui/DefinitionNote";
import SiteExplorer from "@/components/sites/SiteExplorer";
import { sites } from "@/lib/data";
import { netNew, signed, int } from "@/lib/format";

export const metadata: Metadata = { title: "Site Selector" };

export default function SiteSelectorPage() {
  const candidates = sites.sites.filter((s) => s.status === "candidate");
  const best = [...candidates].sort((a, b) => netNew(b) - netNew(a))[0];
  const busiestBeside = [...candidates].sort((a, b) => b.cups_taken_from_nearby - a.cups_taken_from_nearby)[0];

  return (
    <>
      <PageIntro
        step={2}
        kicker="Before opening"
        title="Where to open: count the cups you add, not the cups you sell"
        lede={
          <>
            Jewel Changi Airport is store one. For the next stores:{" "}
            {best.name} sells {int(best.cups_sold_per_day)} {sites.unit_label} a day and adds{" "}
            <strong className="text-ink">{signed(netNew(best))}</strong> net. {busiestBeside.name} sells{" "}
            {int(busiestBeside.cups_sold_per_day)} but takes {int(busiestBeside.cups_taken_from_nearby)} from the Jewel flagship next
            door, so it adds only <strong className="text-ink">{signed(netNew(busiestBeside))}</strong>.
          </>
        }
      />

      <p className="mb-6 text-sm text-muted">
        <strong className="text-ink">Cups</strong> = an illustrative demand unit: bowls, burritos and tacos served per day.
      </p>

      <SiteExplorer data={sites} />

      <DefinitionNote title="How to read this">
        <p><strong>Sells</strong>: {sites.unit_note}</p>
        <p><strong>Takes from nearby</strong>: cups that customers would otherwise have bought at one of our own outlets (open or committed). This is cannibalisation.</p>
        <p><strong>Net new</strong> = sells − takes from nearby. A busy site next to an existing outlet can add very little.</p>
        <p>All site values on this page are hand-authored for the scenario, not computed from the order data. The map is schematic and not to scale.</p>
      </DefinitionNote>

      <StoryNext current="/site-selector" />
    </>
  );
}
