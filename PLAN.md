# PLAN.md — Firstfold: New Store Launcher

> Drafted by a Fable planning advisor, reviewed and adjusted by the orchestrating agent.
> Adjustments from review are listed at the end (§14).

## 1. Product and framing
- **Name / wordmark:** "Firstfold" with descriptor "New Store Launcher". Text wordmark in the serif face plus a small square "folded corner" glyph (inline SVG). No food imagery, no peppers, no red/brown.
- The chain is only ever "the brand" or "a US burrito chain". Package / Vercel project name: `firstfold-launcher`.
- **Banner** (persistent, non-dismissible, every page): "Illustrative scenario. Synthetic data. Not affiliated with any brand."
- **Site Selector framing:** Jewel Changi Airport is the chosen flagship (store one). The selector also scores the first-wave rollout. "Nearby outlets" = the brand's own stores that are open or committed in the 2027 rollout plan (see §14). Demand unit `unit_label: "cups"`, footnoted as an illustrative unit (bowls/burritos served per day).
- **Copy rule:** Sambal Chicken Bowl is a "Door opener" whose triers "don't come back"; never call it "Fading" (that is the low/low quadrant label).

## 2. Metric rules (pinned)
- **First order:** earliest by `timestamp`, then `order_id`.
- **First item:** most expensive main in the first order; ties → lowest line number in `order_items.csv` (explicit `line_no` column).
- **Trial share:** first orders in the segment containing the item (any line, once per order) ÷ all first orders in the segment. Not restricted to eligible customers.
- **Eligible:** first-order date ≤ last data date − 21 days (≤ 2027-05-02) → 4,533 customers.
- **Returned:** any later order with `first_ts < ts ≤ first_ts + 21 days`.
- **Item return rate:** returned ÷ eligible, among customers whose first item is that main. Sides → `null`, never 0.
- **Segments:** tourist = `account_region == Overseas`; taste_of_home = SG + `linked_overseas_rewards == True`; newcomer = everyone else; plus `all`.
- **Thresholds (per segment, computed in script):** x = midpoint between the median main's trial share and the next one up (see §15); y = the segment's overall return rate.
- "High" = strictly above the threshold; on the line counts as low.
- **Quadrants:** `keeper` (high/high), `door_opener` (high trial/low return), `hidden_favourite` (low/high), `fading` (low/low). Assigned in the script; UI never recomputes.
- **Hidden favourite (per segment):** among `hidden_favourite`-quadrant mains with `n_eligible ≥ 50`, highest return rate (ties → lower trial share, then name). None → `null`; UI shows "No clear hidden favourite in this segment".
- **Small sample:** `n_eligible < 50` → hollow point + "small sample" in tooltip/table.
- **Headline roles (all segment, null-safe):** door_opener = highest-trial main in door-opener quadrant; keeper = highest-trial main in keeper quadrant.
- All null checks in UI use `=== null` (tourist Sofritas return is a real 0).

Expected (all segment): hidden favourite Barbacoa Bowl ≈ .064 trial / .545 return / n 279; door opener Sambal Chicken Bowl .186 / .195 / 799; keeper Chicken Burrito Bowl .275 / .479 / 1103; overall return .3475.

## 3. File tree
```
app/
  layout.tsx            fonts, theme init script, DisclaimerBanner, SiteHeader, SiteFooter
  globals.css           Tailwind v4 import, CSS variables, @custom-variant dark
  page.tsx              Landing
  site-selector/page.tsx
  trial-to-favourite/page.tsx
  voice-of-customer/page.tsx
  api/social/route.ts   Monid stub
components/
  layout/  DisclaimerBanner, SiteHeader, NavLinks, ThemeToggle, SiteFooter, PageIntro, StoryNext
  ui/      Card, StatTile, Badge, SegmentToggle, DataTableToggle, DefinitionNote
  landing/ StoryStep, DecisionCard
  sites/   SiteExplorer, SingaporeMap, SiteCard, SiteLegend
  trial/   TrialReturnExplorer, TrialReturnScatter, ScatterTooltip, QuadrantLegend, ItemTable
  voice/   TagStackedBar, TagTable, BuzzVsReturnChart, CommentExamples, WeeklyBrief
lib/
  types.ts   all JSON types
  data.ts    typed static imports of public/data/*.json
  format.ts  pct(), int(), signed(), netNew()
  theme.ts   storage key + inline init script
public/data/
  summary.json trial_return.json voice.json weekly_brief.json  (script-generated)
  sites.json                                                   (hand-authored)
  SCHEMA.md
scripts/build_data.py  scripts/requirements.txt
data/                  five CSVs (committed); notebook + ANSWER_KEY* gitignored
README.md PLAN.md .gitignore
```

## 4. Tech decisions
- Scaffold with `create-next-app` (TS, Tailwind, ESLint, App Router, no src dir, `@/*` alias) in a temp folder, move into repo root. `npm i recharts`.
- `.gitignore` adds `ANSWER_KEY*`, `data/*.ipynb`, `.DS_Store`, `.claude/`, `__pycache__/`, `.venv/`.
- Data loading: static JSON imports in `lib/data.ts`; pages are static server components passing props to small `"use client"` chart components.
- Dark mode: Tailwind v4 `@custom-variant dark (&:where(.dark, .dark *))`; CSS variables on `:root` and `.dark`; inline head script reads `localStorage["firstfold-theme"]` → falls back to `prefers-color-scheme` → sets class before paint; `suppressHydrationWarning` on `<html>`.
- Recharts colours use CSS variables (`fill="var(--c-accent)"`) so charts follow the theme.
- `/api/social`: `dynamic = "force-dynamic"`, GET only; reads `process.env.MONID_API_KEY` inside the handler, uses only its truthiness. Missing → `{ ok:false, status:"not_configured", provider:"Monid", message }`; set → `{ ok:true, status:"configured_pending", ... }`. `Cache-Control: no-store`. No fetch; never echoes the key.

## 5. JSON files (full schemas in `public/data/SCHEMA.md`, types in `lib/types.ts`)
Rates are 0–1 floats rounded to 4 dp; quadrants assigned before rounding.
- **summary.json** — data window, counts, overall return rate, channels, segments, `roles` (hidden_favourite / door_opener / keeper, each `ItemHeadline | null`).
- **trial_return.json** — `small_sample_n`, fixed `axis` maxima, and per segment: thresholds, `hidden_favourite`, `items[]` (trial share, n_eligible, returned, return_rate, small_sample, quadrant; sides null).
- **voice.json** — totals, platforms, tag totals, per-item tag counts + buzz_share (÷ item comments) + all-segment return rate, `no_item` counts, Monday weeks, deterministic examples (3 per tag).
- **weekly_brief.json** — templated from computed numbers: headline, evidence, analyst view, challenger view.
- **sites.json** — hand-authored: unit, map viewBox, outlets, demand clusters, sites (sold, taken, `takes_from`, note, rationale). Net is never stored: `netNew = sold − taken` in `lib/format.ts`. Must include Choa Chu Kang cluster 837/106/+731 and the beside-outlet site 604/388/+216.

## 6. scripts/build_data.py outline
1. Constants: explicit `INPUTS` list (no glob/listdir), `RETURN_DAYS=21`, `SMALL_N=50`, 14 comment templates → tags.
2. Load; add `line_no`; validate items against menu.
3. First order per customer; assert date == `first_visit_date`.
4. First item via stable sort (`order_id`, price desc, `line_no`).
5. Eligibility, returned flag, segment.
6. `segment_block()` per segment: trial, return, thresholds, quadrants, small sample, hidden favourite; global axis.
7. Comments: templates → regex `fullmatch`; map item back to menu name; exit non-zero on any untagged comment.
8. Aggregate voice data; build summary + weekly brief.
9. Asserts on counts.
10. Write JSON (indent 2, trailing newline, no timestamps → reruns are diff-free). Never writes sites.json.

## 7. Design system
- Type (next/font/google): Newsreader (display serif), Geist (UI), Geist Mono (figures, tabular-nums).
- Palette: cool ink + teal with a violet accent; no red/orange/brown.

| Variable | Light | Dark | Use |
|---|---|---|---|
| `--c-bg` | `#F6F8F9` | `#0D1418` | page |
| `--c-surface` | `#FFFFFF` | `#151E24` | cards |
| `--c-border` | `#D9E0E4` | `#2A363E` | rules, gridlines |
| `--c-text` | `#13202A` | `#E8EEF1` | body |
| `--c-muted` | `#55656F` | `#9AAAB4` | captions, axes |
| `--c-primary` | `#0B6B6B` | `#5CCFC4` | links, default marks |
| `--c-accent` | `#5A43D6` | `#A99BFF` | single highlight (hidden favourite) |
| `--c-series-2` | `#2F6FB0` | `#7DB4EA` | second series |
| `--c-series-3` | `#7A8894` | `#8C9AA5` | third series / neutral |
| `--c-banner-bg` | `#E6EEF0` | `#1B272E` | banner |

- Chart rules: one accent per chart; hidden favourite = accent, larger, ringed, direct-labelled; small samples hollow. Tag colours fixed: first_reaction = primary, return_signal = accent, price_queue = series-3. No dual axes, no gradients. Never colour alone: add shape, ring or text.
- Layout: `max-w-5xl` column, 1px borders not shadows, single column under `md`.

## 8. Navigation
Sticky header: wordmark → `/`, four numbered links in story order, ThemeToggle. Mobile: horizontally scrollable link row. Active link `aria-current="page"`. Each page ends with `StoryNext`.

## 9. Page layouts
- **Landing:** PageIntro → three StorySteps (Before opening: where to open · After opening: what people try · After opening: what brings them back) → DecisionCard (templated from roles) → StatTiles → DefinitionNote.
- **Site Selector:** PageIntro → SingaporeMap + SiteCards (flagship first, then by net new) → SiteLegend → "How to read this".
- **Trial to Favourite:** PageIntro → TrialReturnExplorer (SegmentToggle, hidden-favourite sentence, scatter with quadrant labels + threshold lines, QuadrantLegend, ItemTable) → DefinitionNote (descriptive not causal; tourists fly home).
- **Voice of Customer:** PageIntro → TagStackedBar / TagTable toggle → BuzzVsReturnChart (two small-multiple bar charts sharing item order; no dual axis) → CommentExamples → WeeklyBrief (Approve / Reject / Undo, local state only).

## 10. Components
Every file starts with a comment block (what / why / props) and inline comments on non-obvious lines; target < 80 lines each.

## 11. Accessibility
Landmarks, one h1/page, skip link; charts in `figure` with caption + summary sentence + equivalent table; map `role="img"` with button pins; SegmentToggle as radiogroup; `aria-pressed` buttons; AA contrast both themes; reduced motion disables chart animation.

## 12. README outline
What it is + disclaimer; the story; quick start; data pipeline; metric definitions & limitations; data files; `/api/social`; project structure / where to start reading; design notes; Vercel deploy.

## 13. Milestones (one commit each)
1. scaffold · 2. design tokens + shell · 3. data pipeline + JSON · 4. schema docs + lib · 5. Trial to Favourite · 6. Site Selector · 7. Voice of Customer · 8. Landing · 9. API stub · 10. README + QA (build & lint clean).

## 14. Orchestrator adjustments to the advisor draft
- **No pre-existing "pilot kiosk".** Jewel is the brand's first Singapore store, so an existing Jurong East kiosk contradicts the brief. "Nearby outlets" are instead the brand's own open or committed stores (the Jewel flagship + a committed Jurong East store), and the selector scores where the *next* stores should go relative to them. The beside-outlet example (604 / 388 / +216) is Changi Business Park, next to the Jewel flagship; Choa Chu Kang (837 / 106 / +731) sits in an under-served demand cluster and takes a little from the committed Jurong East store.
- **Buzz vs return chart** is an HTML table with in-cell bars (buzz share | return-signal share | actual return), each column on its own scale, rather than paired bars on one axis. It stays readable on phones and doubles as the table alternative.
- Chart series colours for the tag breakdown follow the plan's tokens; contrast is checked during build.

## 15. Changes after the Fable review
- x threshold moved from the median to the midpoint between the median main and the next one up (same classification, no dot on the line).
- Weekly-brief headline templated from first-reaction counts; analyst point compares return-signal share (new `return_signal_share` field).
- Example comments picked from the items where each tag is most characteristic.
- Disclaimer banner made sticky with the header; favicon replaced by an original `app/icon.svg`.
- Map labels added (site and outlet names), with a minimum width and sideways scroll on phones.
- Landing page gains a Definitions note; copy clarified ("customers whose first main it was", "where to open next").
