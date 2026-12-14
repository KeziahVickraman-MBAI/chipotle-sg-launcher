/**
 * SiteHeader — top bar (made sticky, together with the banner, in layout.tsx): wordmark (links home), story nav, theme toggle.
 * On mobile the nav drops to its own scrollable row under the wordmark.
 */
import Link from "next/link";
import NavLinks from "./NavLinks";
import ThemeToggle from "./ThemeToggle";
import Wordmark from "./Wordmark";

export default function SiteHeader() {
  return (
    <header className="border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 sm:px-6">
        <Link href="/" className="flex min-h-11 items-center" aria-label="Firstfold home">
          <Wordmark />
        </Link>
        {/* order-last + w-full on mobile pushes nav onto its own row */}
        <div className="order-last w-full md:order-none md:w-auto md:flex-1">
          <NavLinks />
        </div>
        <div className="ml-auto md:ml-0">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
