/**
 * tags.ts — the three comment tags, with a fixed colour each.
 * Colours follow the entity (the tag) everywhere on the site, so
 * "return signal" is always the same colour in every chart and legend.
 */
import type { TagId } from "./types";

export const TAGS: { id: TagId; label: string; colour: string; meaning: string }[] = [
  { id: "first_reaction", label: "First reaction", colour: "var(--c-primary)", meaning: "Trying something for the first time" },
  { id: "return_signal", label: "Return signal", colour: "var(--c-accent)", meaning: "Says they came back, or will" },
  { id: "price_queue", label: "Price / queue", colour: "var(--c-series-3)", meaning: "Complaints about price, portion or waiting" },
];
