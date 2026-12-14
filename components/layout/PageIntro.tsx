/**
 * PageIntro — the numbered heading block at the top of each page.
 * Holds the page's only <h1>.
 */
type Props = {
  step: number; // position in the launch story (1–4)
  kicker: string; // short label above the title, e.g. "Before opening"
  title: string;
  lede: React.ReactNode; // one or two sentences of context
};

export default function PageIntro({ step, kicker, title, lede }: Props) {
  return (
    <header className="mb-10 max-w-3xl">
      <p className="mb-3 font-mono text-xs uppercase tracking-widest text-muted">
        {String(step).padStart(2, "0")} · {kicker}
      </p>
      <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
        {title}
      </h1>
      <div className="mt-4 text-lg leading-relaxed text-muted">{lede}</div>
    </header>
  );
}
