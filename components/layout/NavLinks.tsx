"use client";
/**
 * NavLinks — the four numbered story links in the header.
 * It is a client component only because it needs `usePathname()` to know
 * which link is the current page (marked with aria-current for screen readers).
 * On small screens the row scrolls sideways instead of hiding in a menu.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { STORY_PAGES } from "@/lib/nav";

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <nav aria-label="Launch story" className="-mx-1 overflow-x-auto">
      <ul className="flex min-w-max gap-1 px-1">
        {STORY_PAGES.map((page) => {
          const active = pathname === page.href;
          return (
            <li key={page.href}>
              <Link
                href={page.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center gap-1.5 rounded-md px-3 text-sm transition-colors ${
                  active
                    ? "bg-ink text-bg"
                    : "text-muted hover:bg-banner hover:text-ink"
                }`}
              >
                <span className="font-mono text-xs opacity-70">{page.step}</span>
                {page.short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
