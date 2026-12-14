/**
 * StoryNext — "previous / next" cards at the bottom of each page, so the
 * four pages read like chapters. Order comes from lib/nav.ts.
 */
import Link from "next/link";
import { STORY_PAGES, type StoryHref } from "@/lib/nav";

export default function StoryNext({ current }: { current: StoryHref }) {
  const i = STORY_PAGES.findIndex((p) => p.href === current);
  const prev = STORY_PAGES[i - 1];
  const next = STORY_PAGES[i + 1];

  return (
    <nav aria-label="Story navigation" className="mt-16 grid gap-3 sm:grid-cols-2">
      {prev ? (
        <Link href={prev.href} className="rounded-lg border border-line p-4 hover:border-muted">
          <span className="text-xs text-muted">← Previous · {prev.step}</span>
          <span className="block font-medium">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link href={next.href} className="rounded-lg border border-line p-4 text-right hover:border-muted">
          <span className="text-xs text-muted">Next · {next.step} →</span>
          <span className="block font-medium">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}
