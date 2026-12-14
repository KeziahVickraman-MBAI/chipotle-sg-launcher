/**
 * StoryStep — one beat of the landing-page story: a phase label, a short
 * headline, one big number, a sentence of support and a link to the page
 * with the detail.
 */
import Link from "next/link";

type Props = {
  phase: string; // e.g. "Before opening"
  title: string;
  figure: string; // the one number to remember, already formatted
  figureLabel: string;
  href: string;
  linkText: string;
  children: React.ReactNode;
};

export default function StoryStep({ phase, title, figure, figureLabel, href, linkText, children }: Props) {
  return (
    <article className="flex flex-col rounded-lg border border-line bg-surface p-5">
      <p className="font-mono text-xs uppercase tracking-widest text-muted">{phase}</p>
      <h2 className="mt-2 text-lg font-semibold leading-snug">{title}</h2>
      <p className="mt-4 font-display text-4xl font-semibold tabular text-primary">{figure}</p>
      <p className="text-xs text-muted">{figureLabel}</p>
      <div className="mt-3 flex-1 text-sm leading-relaxed text-muted">{children}</div>
      <Link href={href} className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline">
        {linkText} →
      </Link>
    </article>
  );
}
