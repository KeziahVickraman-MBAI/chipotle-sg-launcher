# Firstfold · New Store Launcher

> **Illustrative scenario. Synthetic data. Not affiliated with any brand.**

An illustrative launch dashboard for a US burrito chain opening its first
Singapore store at Jewel Changi Airport in 2027. Built as an MSc Business AI
portfolio project. The name, design, colours and copy are original. The chain
is never named, and no brand assets are used.

## The story in four pages

| # | Page | Question | What it shows |
|---|------|----------|---------------|
| 1 | **Story** (`/`) | The whole launch on one screen | Before opening: where to open. After opening: what people try and what brings them back. Then the decision a manager makes. |
| 2 | **Site Selector** (`/site-selector`) | Where should we open? | A schematic SVG map of Singapore (not to scale) with demand clusters and candidate sites. One card per site: cups sold a day, cups taken from our own nearby outlets, and **net new** (sold − taken). |
| 3 | **Trial to Favourite** (`/trial-to-favourite`) | What do people try, and what brings them back? | A scatter of trial share against 21-day return rate, split into four quadrants (Door openers, Keepers, Hidden favourites, Fading). Has a segment toggle (all / taste of home / newcomer / tourist) and highlights the hidden favourite. |
| 4 | **Voice of Customer** (`/voice-of-customer`) | Does online buzz match behaviour? | Social comments tagged as first reaction, return signal or price/queue, counted per item. A buzz-vs-return comparison, then a weekly brief with an analyst view, a challenger view and Approve / Reject buttons. The buttons only change local state. |

**Headline finding (synthetic data):**
- The **Sambal Chicken Bowl** (a local recipe) is the door opener: it is in 19% of first orders, but only 20% of customers whose first main it was return within 21 days.
- The **Barbacoa Bowl** is the hidden favourite: it is in 6% of first orders, yet 54% of customers whose first main it was return.
- Comment volume follows trial. The type of comment follows loyalty: 67% of Barbacoa comments are return signals, against 9% for Sambal.

## Run it locally

Requires Node.js 20.9+.

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run build      # production build (must pass before pushing)
npm run lint       # ESLint
npm start          # serve the production build
```

## Regenerate the data

The app reads only static JSON from [`public/data/`](public/data). Four of
those files are generated from the CSVs in [`data/`](data) by a pandas script.
The generated JSON is committed, so Python is **not** needed to build or deploy.

```bash
pip install -r scripts/requirements.txt     # pandas
python scripts/build_data.py
```

The script:

- reads only `orders.csv`, `order_items.csv`, `customers.csv`, `menu.csv` and
  `social_comments_synthetic.csv`, each by exact name. It never lists or globs
  the folder, so files such as `ANSWER_KEY*` are never touched (they are also
  git-ignored);
- asserts data integrity (row counts, first-visit dates, every comment tagged);
- writes `summary.json`, `trial_return.json`, `voice.json` and `weekly_brief.json`;
- writes byte-identical output on re-runs (no timestamps), so `git diff` only
  shows real changes.

`public/data/sites.json` is **hand-authored** (there is no CSV for site
selection), and the script never overwrites it.

Every field is documented in **[`public/data/SCHEMA.md`](public/data/SCHEMA.md)**
and typed in [`lib/types.ts`](lib/types.ts).

### Metric definitions

| Term | Definition |
|---|---|
| First item | The most expensive main in a customer's first order. Ties go to the item listed first. |
| Trial share | Share of first orders that contain the item. |
| Returned | Placed another order within 21 days (21 × 24 h) of the first. |
| Eligible | First visit at least 21 days before the last date in the data (4,533 of 5,763 customers). Only eligible customers count toward return rates. |
| Segments | **tourist** = account region Overseas · **taste of home** = SG account with linked overseas rewards · **newcomer** = everyone else |
| Quadrant lines | Per segment: the middle of the mains' trial shares (top half = high trial), and the segment's overall return rate. |
| Hidden favourite | The low-trial, high-return main with the best return rate and at least 50 customers. |

**Limitations:**
- The data is synthetic.
- First item is descriptive, not causal.
- Some segment × item cells are small; they are flagged as n < 50 and drawn hollow.
- Comment counts measure volume, not sentiment.

## Deploy on Vercel

1. Push this repo to GitHub (already done for `main`).
2. In Vercel: **Add New → Project → Import** the GitHub repository.
3. Set **Project Name** to `firstfold-launcher`. Vercel defaults to the repo
   name, and the deployment URL should not carry a real brand's name.
4. Keep every other default (framework preset **Next.js**, no build settings,
   **no environment variables**) and click **Deploy**.

That's it: all pages are pre-rendered static HTML.

### `/api/social` (future Monid integration)

[`app/api/social/route.ts`](app/api/social/route.ts) is a stub for a future
Monid social-listening feed. It makes **no outbound calls**.

- Without `MONID_API_KEY`, it returns
  `{"ok":false,"status":"not_configured",...}`.
- With the variable set (Vercel → Project → Settings → Environment Variables),
  it returns `{"ok":true,"status":"configured_pending",...}`.

The key is read on the server at request time and is never sent to the browser.

## Project structure

```
app/                     pages (App Router) + api/social route
  page.tsx               1 · Story
  site-selector/         2 · Site Selector
  trial-to-favourite/    3 · Trial to Favourite
  voice-of-customer/     4 · Voice of Customer
components/
  layout/                banner, header, nav, theme toggle, footer, page intro
  ui/                    StatTile, Badge, SegmentToggle, ChartFrame, ...
  landing/ sites/ trial/ voice/   page-specific pieces
lib/
  data.ts                typed imports of the JSON files
  types.ts               TypeScript shapes for every JSON file
  format.ts              pct(), int(), signed(), netNew(), date()
  quadrants.ts tags.ts nav.ts theme.ts
public/data/             JSON data + SCHEMA.md
scripts/build_data.py    CSV → JSON pipeline
data/                    source CSVs (synthetic)
PLAN.md                  the implementation plan this was built from
```

**Where to start reading:**
1. [`lib/data.ts`](lib/data.ts) shows how data gets in.
2. [`app/trial-to-favourite/page.tsx`](app/trial-to-favourite/page.tsx) shows how a page is put together.
3. [`components/trial/TrialReturnScatter.tsx`](components/trial/TrialReturnScatter.tsx) is the main chart.

Every component opens with a comment explaining what it does and why.

## Tech

- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- Recharts for charts; plain SVG for the map (no tiles, no paid APIs)
- Light and dark theme: class-based, saved in `localStorage`, with no flash on load
- Fonts (Newsreader, Geist, Geist Mono) are self-hosted at build time via `next/font`

## What was built

- **Data pipeline.** `scripts/build_data.py` turns five CSVs into four
  documented JSON files, with integrity checks and deterministic output.
- **Four story pages:**
  - a landing page that tells the story from the computed numbers;
  - a site selector with an interactive schematic map, where map pins and site cards stay in sync;
  - a trial-vs-return explorer with segment toggle, quadrant labels, a highlighted hidden favourite and a full data table;
  - a voice-of-customer page with a tag breakdown (chart or table), a buzz / return-signal / actual-return comparison, example comments and a weekly brief with local-only Approve / Reject.
- **Accessibility.**
  - Skip link and a single `h1` per page.
  - Every chart has a plain-English summary, plus a data table (scatter, tag breakdown) or is itself a table (buzz vs return).
  - A keyboard-operable segment toggle (radio group with arrow keys) and map pins.
  - Visible focus rings. The theme's text colour pairs were checked against WCAG AA (4.5:1) in both themes.
- **Persistent disclaimer banner** on every page, and a stubbed `/api/social`
  route ready for a future Monid key.

---

*Illustrative scenario. Synthetic data. Not affiliated with any brand.*
