/**
 * format.ts — tiny formatting helpers so every number looks the same
 * everywhere (and "not applicable" always prints as "n/a", never "0%").
 */
import type { Site } from "./types";

/** 0.3475 -> "35%" (or "34.8%" with digits = 1). null -> "n/a". */
export function pct(value: number | null | undefined, digits = 0): string {
  if (value === null || value === undefined) return "n/a";
  return `${(value * 100).toFixed(digits)}%`;
}

/** 12962 -> "12,962". */
export function int(value: number | null | undefined): string {
  if (value === null || value === undefined) return "n/a";
  // Insert thousands separators by hand so server and browser always agree.
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** 731 -> "+731", -12 -> "−12". */
export function signed(value: number): string {
  return value >= 0 ? `+${int(value)}` : `−${int(Math.abs(value))}`;
}

/**
 * Net new demand for a site = cups it sells minus cups it takes from our own
 * nearby outlets. This is the ONLY place net new is calculated; it is never
 * stored in the JSON, so it can't drift out of sync.
 */
export function netNew(site: Site): number {
  return site.cups_sold_per_day - site.cups_taken_from_nearby;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * "2027-03-01" -> "1 Mar 2027". Done by hand (not toLocaleDateString) so the
 * server and the browser always produce exactly the same text.
 */
export function date(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
