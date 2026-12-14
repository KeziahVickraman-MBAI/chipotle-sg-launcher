/**
 * ChartFrame — wraps a chart in <figure> with a title, a one-sentence
 * plain-English summary (what the chart says) and a caption (how to read it).
 * The summary means nobody has to decode the chart to get the point.
 */
type Props = {
  title: string;
  summary: React.ReactNode;
  caption?: React.ReactNode;
  children: React.ReactNode;
};

export default function ChartFrame({ title, summary, caption, children }: Props) {
  return (
    <figure className="rounded-lg border border-line bg-surface p-4 sm:p-5">
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-muted">{summary}</p>
      <div className="mt-4">{children}</div>
      {caption && <figcaption className="mt-3 text-xs text-muted">{caption}</figcaption>}
    </figure>
  );
}
