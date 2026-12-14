/**
 * Voice of Customer — page 4 of the story: what people say online, whether
 * buzz lines up with who actually comes back, and the weekly decision.
 */
import type { Metadata } from "next";
import PageIntro from "@/components/layout/PageIntro";
import StoryNext from "@/components/layout/StoryNext";
import ChartFrame from "@/components/ui/ChartFrame";
import DataTableToggle from "@/components/ui/DataTableToggle";
import DefinitionNote from "@/components/ui/DefinitionNote";
import TagLegend from "@/components/voice/TagLegend";
import TagStackedBar from "@/components/voice/TagStackedBar";
import TagTable from "@/components/voice/TagTable";
import BuzzVsReturnChart from "@/components/voice/BuzzVsReturnChart";
import CommentExamples from "@/components/voice/CommentExamples";
import WeeklyBrief from "@/components/voice/WeeklyBrief";
import { voice, weeklyBrief, summary } from "@/lib/data";
import { pct, int } from "@/lib/format";

export const metadata: Metadata = { title: "Voice of Customer" };

export default function VoiceOfCustomerPage() {
  const byItem = Object.fromEntries(voice.items.map((i) => [i.item, i]));
  const mostTalked = voice.items[0]; // items are sorted by comment count
  const door = summary.roles.door_opener;
  const hero = summary.roles.hidden_favourite;
  const tag = (id: string) => voice.tags.find((t) => t.id === id)?.count ?? 0;
  const platforms = voice.platforms.map((p) => `${p.platform} ${p.count}`).join(", ");

  return (
    <>
      <PageIntro
        step={4}
        kicker="After opening"
        title="Buzz tells you what people try, not what they come back for"
        lede={
          <>
            {int(voice.total_comments)} social comments ({platforms}), each tagged as a first reaction,
            a return signal or a price/queue complaint. {tag("first_reaction")} are first reactions;
            only {tag("return_signal")} say they came back or will.
          </>
        }
      />

      <div className="space-y-8">
        <ChartFrame
          title="What people say, by menu item"
          summary={
            mostTalked && (
              <>
                The {mostTalked.item} draws the most comments ({mostTalked.total}). Of the {tag("price_queue")} price and
                queue complaints, {voice.no_item.price_queue} don&apos;t name any item: they are about the store, not the menu.
              </>
            )
          }
          caption="Comments that don't name a menu item are grouped in the last row."
        >
          <div className="mb-3"><TagLegend /></div>
          <DataTableToggle
            chart={<TagStackedBar items={voice.items} noItem={voice.no_item} />}
            table={<TagTable items={voice.items} noItem={voice.no_item} />}
          />
        </ChartFrame>

        <ChartFrame
          title="Buzz vs return signals vs actual return"
          summary={
            door !== null && hero !== null && (
              <>
                Volume follows trial; the type of comment follows loyalty. The {door.item} takes{" "}
                {pct(byItem[door.item]?.buzz_share)} of item buzz, but only {pct(byItem[door.item]?.return_signal_share)} of its
                comments are return signals. The {hero.item} has {pct(byItem[hero.item]?.buzz_share)} of the buzz, yet{" "}
                {pct(byItem[hero.item]?.return_signal_share)} of its comments are return signals, and it has the best actual return
                rate, {pct(hero.return_rate)}.
              </>
            )
          }
          caption={
            <>
              Buzz share = the item&apos;s share of the {voice.item_comments} comments that name an item. Return-signal share =
              of the item&apos;s own comments, the share tagged as a return signal. Actual return = all customers, 21 days, by
              first main ordered. Each column has its own scale. Mains only: the side dish has no return rate. Highlighted: the
              hidden favourite.
            </>
          }
        >
          <BuzzVsReturnChart items={voice.items} hiddenFavourite={hero?.item ?? null} />
        </ChartFrame>

        <section aria-labelledby="examples-heading">
          <h2 id="examples-heading" className="mb-3 text-base font-semibold">What the tags look like</h2>
          <CommentExamples examples={voice.examples} />
        </section>

        <WeeklyBrief brief={weeklyBrief} />
      </div>

      <DefinitionNote>
        <p>
          Every comment is matched against a fixed list of phrase templates in <code>scripts/build_data.py</code>.
          The script stops with an error if any comment doesn&apos;t match, so nothing is silently dropped.
        </p>
        <p>Comment counts measure volume, not sentiment. All comments are synthetic.</p>
        <p>
          The weekly brief is generated from the same numbers by the data script. The Approve and Reject buttons only change
          what you see on this page.
        </p>
        <p>
          Future live listening would come from <code>/api/social</code>, a stub that reports &quot;not configured&quot; until
          a <code>MONID_API_KEY</code> environment variable is set.
        </p>
      </DefinitionNote>

      <StoryNext current="/voice-of-customer" />
    </>
  );
}
