/**
 * Card — a bordered panel. Borders instead of shadows keep the look editorial.
 */
type Props = {
  title?: string;
  className?: string;
  children: React.ReactNode;
};

export default function Card({ title, className = "", children }: Props) {
  return (
    <section className={`rounded-lg border border-line bg-surface p-5 ${className}`}>
      {title && <h2 className="mb-3 text-base font-semibold">{title}</h2>}
      {children}
    </section>
  );
}
