/**
 * CommentExamples — a few real (synthetic) comments per tag, so readers can
 * see what each tag looks like in practice.
 */
import { TAGS } from "@/lib/tags";
import { date } from "@/lib/format";
import type { VoiceData } from "@/lib/types";

export default function CommentExamples({ examples }: { examples: VoiceData["examples"] }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {TAGS.map((t) => (
        <section key={t.id} className="rounded-lg border border-line bg-surface p-4">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <span className="inline-block h-3 w-3 rounded-sm" style={{ background: t.colour }} aria-hidden="true" />
            {t.label}
          </h3>
          <ul className="space-y-3">
            {examples.filter((e) => e.tag === t.id).map((e, i) => (
              <li key={i} className="text-sm">
                <blockquote className="font-display text-base italic leading-snug">“{e.text}”</blockquote>
                <p className="mt-1 text-xs text-muted">
                  {e.platform} · {date(e.date)}
                  {e.item !== null && <> · {e.item}</>}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
