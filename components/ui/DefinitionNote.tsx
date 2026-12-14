/**
 * DefinitionNote — a collapsible "how this is calculated" box.
 * Uses the native <details> element, so it needs no JavaScript.
 */
type Props = {
  title?: string;
  children: React.ReactNode;
};

export default function DefinitionNote({ title = "How these numbers are calculated", children }: Props) {
  return (
    <details className="mt-10 rounded-lg border border-line bg-surface p-4 text-sm text-muted">
      <summary className="cursor-pointer font-medium text-ink">{title}</summary>
      <div className="mt-3 space-y-2 leading-relaxed">{children}</div>
    </details>
  );
}
