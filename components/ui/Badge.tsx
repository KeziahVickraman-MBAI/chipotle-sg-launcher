/**
 * Badge — a small pill label. `tone` picks the colour; the text always
 * carries the meaning, so colour is never the only signal.
 */
type Props = {
  tone?: "neutral" | "accent" | "primary" | "warn";
  children: React.ReactNode;
};

const TONES = {
  neutral: "border-line text-muted",
  accent: "border-accent text-accent",
  primary: "border-primary text-primary",
  warn: "border-dashed border-muted text-muted",
};

export default function Badge({ tone = "neutral", children }: Props) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
