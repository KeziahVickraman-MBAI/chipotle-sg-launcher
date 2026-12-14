/**
 * types.ts — TypeScript shapes for every JSON file in /public/data.
 *
 * These mirror public/data/SCHEMA.md. If you change the Python script or
 * hand-edit a JSON file, update the matching type here so the compiler
 * catches any page that reads a field that no longer exists.
 *
 * Convention: rates are 0–1 floats (0.3475 = 34.75%). `null` means
 * "not applicable" (for example a side dish has no return rate) and is
 * different from 0, so always check with `=== null`, never `!value`.
 */

export type SegmentId = "all" | "taste_of_home" | "newcomer" | "tourist";
export type Quadrant = "keeper" | "door_opener" | "hidden_favourite" | "fading";
export type TagId = "first_reaction" | "return_signal" | "price_queue";

/* ---------- summary.json ---------- */
export interface ItemHeadline {
  item: string;
  trial_share: number;
  return_rate: number | null;
  n_eligible: number | null;
}

export interface Summary {
  data_start: string; // ISO date
  data_end: string;
  return_window_days: number;
  eligibility_cutoff: string;
  customers: number;
  orders: number;
  eligible_customers: number;
  overall_return_rate: number;
  channels: { channel: string; orders: number; share: number }[];
  segments: {
    id: SegmentId;
    label: string;
    customers: number;
    share: number;
    eligible: number;
    return_rate: number;
  }[];
  roles: {
    hidden_favourite: ItemHeadline | null;
    door_opener: ItemHeadline | null;
    keeper: ItemHeadline | null;
  };
  top_side: { item: string; trial_share: number } | null;
}

/* ---------- trial_return.json ---------- */
export interface TrialItem {
  item: string;
  category: "main" | "side";
  is_localised: boolean;
  first_orders_with_item: number;
  trial_share: number;
  n_eligible: number | null; // null for sides
  returned: number | null;
  return_rate: number | null;
  small_sample: boolean;
  quadrant: Quadrant | null;
}

export interface TrialSegment {
  id: SegmentId;
  label: string;
  customers: number;
  eligible: number;
  returned: number;
  return_rate: number;
  thresholds: { trial_share: number; return_rate: number };
  hidden_favourite: string | null;
  items: TrialItem[];
}

export interface TrialReturnData {
  small_sample_n: number;
  axis: { x_max: number; y_max: number };
  segments: TrialSegment[];
}

/* ---------- voice.json ---------- */
export interface VoiceItem {
  item: string;
  category: "main" | "side";
  total: number;
  buzz_share: number | null;
  first_reaction: number;
  return_signal: number;
  price_queue: number;
  return_signal_share: number | null; // return_signal ÷ total
  return_rate: number | null;
  n_eligible: number | null;
}

export interface VoiceData {
  total_comments: number;
  item_comments: number;
  no_item_comments: number;
  platforms: { platform: string; count: number }[];
  tags: { id: TagId; label: string; count: number }[];
  items: VoiceItem[];
  no_item: Record<TagId, number>;
  weeks: ({ week_start: string; total: number } & Record<TagId, number>)[];
  examples: {
    tag: TagId;
    item: string | null;
    platform: string;
    date: string;
    text: string;
  }[];
}

/* ---------- weekly_brief.json ---------- */
export interface BriefView {
  title: string;
  points: string[];
  recommendation: string;
}

export interface WeeklyBrief {
  week_start: string;
  week_end: string;
  headline: string;
  evidence: { label: string; value: number | null; format: "pct" | "int" }[];
  analyst: BriefView;
  challenger: BriefView;
}

/* ---------- sites.json (hand-authored) ---------- */
export interface Site {
  id: string;
  name: string;
  short: string; // short label for the map pin
  area: string;
  status: "flagship" | "candidate";
  x: number; // position in the schematic map's SVG coordinates
  y: number;
  cups_sold_per_day: number;
  cups_taken_from_nearby: number;
  takes_from: string[]; // outlet ids
  note: string;
  rationale: string;
}

export interface SitesData {
  unit_label: string;
  unit_note: string;
  map: {
    viewBox: string;
    sentosa: { cx: number; cy: number; rx: number; ry: number };
    island_path: string;
    labels: { text: string; x: number; y: number }[];
  };
  outlets: { id: string; name: string; short: string; x: number; y: number }[];
  clusters: {
    id: string;
    label: string;
    x: number;
    y: number;
    r: number;
    demand_index: number; // 0–100, relative demand
  }[];
  sites: Site[];
}

/* ---------- /api/social ---------- */
export interface SocialStubResponse {
  ok: boolean;
  status: "not_configured" | "configured_pending";
  provider: "Monid";
  message: string;
}
