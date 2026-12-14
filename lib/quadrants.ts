/**
 * quadrants.ts — names and plain-English meanings for the four quadrants of
 * the trial-vs-return chart. The Python script decides which quadrant each
 * item is in; this file only says how to talk about it.
 */
import type { Quadrant } from "./types";

export const QUADRANTS: Record<
  Quadrant,
  { label: string; meaning: string; corner: "topLeft" | "topRight" | "bottomLeft" | "bottomRight" }
> = {
  keeper: {
    label: "Keepers",
    meaning: "Lots of people try it, and they come back.",
    corner: "topRight",
  },
  door_opener: {
    label: "Door openers",
    meaning: "Lots of people try it, but fewer come back.",
    corner: "bottomRight",
  },
  hidden_favourite: {
    label: "Hidden favourites",
    meaning: "Few people try it, but those who do come back.",
    corner: "topLeft",
  },
  fading: {
    label: "Fading",
    meaning: "Few try it and few come back.",
    corner: "bottomLeft",
  },
};

/** Order used in legends: read clockwise from top-left. */
export const QUADRANT_ORDER: Quadrant[] = ["hidden_favourite", "keeper", "door_opener", "fading"];

/** Plural names for use in sentences ("Among tourists, ..."). */
export const SEGMENT_PLURAL: Record<string, string> = {
  all: "all customers",
  taste_of_home: "taste-of-home customers",
  newcomer: "newcomers",
  tourist: "tourists",
};

export const SEGMENT_HELP: Record<string, string> = {
  all: "Every customer in the data.",
  taste_of_home: "Singapore accounts linked to overseas rewards: people who already know the brand from abroad.",
  newcomer: "Singapore accounts with no overseas link: meeting the brand for the first time.",
  tourist: "Overseas accounts. Most fly home, so their return rates are low whatever they order.",
};
