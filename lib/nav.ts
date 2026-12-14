/**
 * nav.ts — the four pages in launch-story order. The header links and the
 * "previous / next" links at the bottom of each page both read this list,
 * so the order only lives in one place.
 */
export const STORY_PAGES = [
  { href: "/", step: 1, short: "Story", title: "The launch story" },
  { href: "/site-selector", step: 2, short: "Site Selector", title: "Where to open" },
  { href: "/trial-to-favourite", step: 3, short: "Trial to Favourite", title: "What brings people back" },
  { href: "/voice-of-customer", step: 4, short: "Voice of Customer", title: "What people say" },
] as const;

export type StoryHref = (typeof STORY_PAGES)[number]["href"];
