# Data schema — `/public/data`

All data used by the app lives in this folder as static JSON. TypeScript
mirrors of every shape are in [`lib/types.ts`](../../lib/types.ts).

| File | Produced by | What it holds |
|---|---|---|
| `summary.json` | `scripts/build_data.py` | Headline counts, segments, the three "role" items |
| `trial_return.json` | `scripts/build_data.py` | Trial share vs 21-day return per item, per segment |
| `voice.json` | `scripts/build_data.py` | Tagged social comments per item / week |
| `weekly_brief.json` | `scripts/build_data.py` | Analyst + challenger brief, templated from the numbers |
| `sites.json` | **hand-authored** | Illustrative site-selection scenario (no CSV source) |

## Conventions

- **Rates** are 0–1 floats rounded to 4 dp (`0.3475` = 34.75%).
- **`null` means "not applicable"**, never zero. For example, a side dish has no
  return rate. A real zero (e.g. tourist Sofritas Bowl return rate) is `0`.
- **Dates** are ISO `YYYY-MM-DD` strings.
- Generated files contain no build timestamps, so re-running the script on the
  same CSVs produces identical files.

## Metric definitions

| Term | Definition |
|---|---|
| First order | A customer's earliest order (by timestamp, then order id). |
| First item | The most expensive **main** in the first order. Ties go to the item listed first in `order_items.csv`. |
| Trial share | Share of first orders in the segment that contain the item (counted once per order). |
| Eligible | Customers whose first order is at least 21 days before the last date in the data. Only they count toward return rates. |
| Returned | Placed another order within 21 × 24 hours after their first order (timestamps compared). |
| Item return rate | Returned ÷ eligible, among customers whose **first item** is that main. Sides: `null`. |
| Segment | `tourist` = account region Overseas · `taste_of_home` = SG account with linked overseas rewards · `newcomer` = everyone else · `all` = everyone. |
| Thresholds | Per segment. x = midpoint between the median main's trial share and the next one above it (so the top half of mains count as high trial and no item sits on the line); y = the segment's overall return rate. "High" means strictly above. |
| Quadrants | `keeper` high trial / high return · `door_opener` high trial / low return · `hidden_favourite` low trial / high return · `fading` low / low. |
| Hidden favourite | The hidden-favourite-quadrant main with the highest return rate and at least 50 eligible customers. `null` if none. |
| Small sample | Fewer than 50 eligible customers (`small_sample: true`). |

## `summary.json`

```jsonc
{
  "data_start": "2027-03-01",          // first order date
  "data_end": "2027-05-23",            // last order date
  "return_window_days": 21,
  "eligibility_cutoff": "2027-05-02",  // first orders on/before this are eligible
  "customers": 5763,
  "orders": 12962,
  "eligible_customers": 4533,
  "overall_return_rate": 0.3475,
  "channels": [{ "channel": "in_store", "orders": 8091, "share": 0.6242 }],
  "segments": [{ "id": "tourist", "label": "Tourist", "customers": 1284,
                 "share": 0.2228, "eligible": 1004, "return_rate": 0.1195 }],
  "roles": {                            // each may be null
    "hidden_favourite": { "item": "Barbacoa Bowl", "trial_share": 0.0635,
                          "return_rate": 0.5448, "n_eligible": 279 },
    "door_opener": { ... },             // highest-trial main in the door-opener quadrant
    "keeper": { ... }                   // highest-trial main in the keeper quadrant
  },
  "top_side": { "item": "Chips & Guacamole", "trial_share": 0.5331 }  // or null
}
```

## `trial_return.json`

```jsonc
{
  "small_sample_n": 50,
  "axis": { "x_max": 0.3, "y_max": 0.9 },   // fixed chart domains across all segments (y has headroom)
  "segments": [
    {
      "id": "all",                          // all | taste_of_home | newcomer | tourist
      "label": "All customers",
      "customers": 5763, "eligible": 4533, "returned": 1575, "return_rate": 0.3475,
      "thresholds": { "trial_share": 0.1298, "return_rate": 0.3475 },
      "hidden_favourite": "Barbacoa Bowl",  // string | null
      "items": [
        {
          "item": "Barbacoa Bowl", "category": "main", "is_localised": false,
          "first_orders_with_item": 366,
          "trial_share": 0.0635,
          "n_eligible": 279,                // null for sides
          "returned": 152,                  // null for sides
          "return_rate": 0.5448,            // null for sides
          "small_sample": false,
          "quadrant": "hidden_favourite"    // keeper | door_opener | hidden_favourite | fading | null
        }
      ]
    }
  ]
}
```

## `voice.json`

Each comment is tagged by matching its full text against one of 14 templates
in `build_data.py`. The script fails if any comment is left untagged.

```jsonc
{
  "total_comments": 372,
  "item_comments": 351,                     // comments that name a menu item
  "no_item_comments": 21,                   // e.g. "queue at jewel was insane"
  "platforms": [{ "platform": "TikTok", "count": 200 }],
  "tags": [{ "id": "first_reaction", "label": "First reaction", "count": 246 }],
  "items": [
    {
      "item": "Chicken Burrito Bowl", "category": "main", "total": 73,
      "buzz_share": 0.208,                  // total ÷ item_comments
      "first_reaction": 45, "return_signal": 25, "price_queue": 3,
      "return_signal_share": 0.3425,        // return_signal ÷ total; null if no comments
      "return_rate": 0.4787,                // all-customer return rate; null for sides
      "n_eligible": 1103
    }
  ],
  "no_item": { "first_reaction": 0, "return_signal": 0, "price_queue": 21 },
  "weeks": [{ "week_start": "2027-03-01", "first_reaction": 29,
              "return_signal": 10, "price_queue": 4, "total": 43 }],   // Monday-start weeks
  "examples": [{ "tag": "price_queue", "item": null, "platform": "YouTube",
                 "date": "2027-04-24", "text": "bit pricey for a bowl tbh" }]  // ≤3 per tag: items where the tag is most characteristic
}
```

Tags: `first_reaction` (trying something for the first time), `return_signal`
(evidence of coming back), `price_queue` (complaints about price, portion or wait).

## `weekly_brief.json`

Generated from f-string templates in `build_data.py`; every number is computed.

```jsonc
{
  "week_start": "2027-05-17", "week_end": "2027-05-23",
  "headline": "Buzz is on the Sambal Chicken Bowl; repeat visits are on the Barbacoa Bowl.",
  "evidence": [{ "label": "Barbacoa Bowl 21-day return", "value": 0.5448, "format": "pct" }],
  "analyst":    { "title": "Analyst view",    "points": ["..."], "recommendation": "..." },
  "challenger": { "title": "Challenger view", "points": ["..."], "recommendation": "..." }
}
```

## `sites.json` (hand-authored, illustrative)

No CSV feeds this file. Edit it by hand; the script never overwrites it.
**Net new is not stored**: the app computes `cups_sold_per_day − cups_taken_from_nearby`.

```jsonc
{
  "unit_label": "cups",
  "unit_note": "Illustrative demand unit ...",
  "map": {
    "viewBox": "0 0 800 480",               // SVG coordinate system for x/y below
    "sentosa": { "cx": 395, "cy": 420, "rx": 28, "ry": 9 },   // small island ellipse
    "island_path": "M 70 250 C ...",        // schematic outline, not to scale
    "labels": [{ "text": "Changi", "x": 758, "y": 245 }]
  },
  "outlets": [{ "id": "jewel", "name": "Jewel Changi Airport flagship", "short": "Jewel",
                "x": 700, "y": 232 }],     // the brand's own stores (open or committed)
  "clusters": [{ "id": "west-heartland", "label": "West heartland",
                 "x": 240, "y": 170, "r": 55, "demand_index": 82 }],    // demand_index 0–100
  "sites": [
    {
      "id": "choa-chu-kang", "name": "Choa Chu Kang cluster site", "short": "Choa Chu Kang",
      "area": "Choa Chu Kang",
      "status": "candidate",                // flagship | candidate
      "x": 240, "y": 165,
      "cups_sold_per_day": 837,
      "cups_taken_from_nearby": 106,        // cannibalised from our own outlets
      "takes_from": ["jurong-east"],        // outlet ids
      "note": "...", "rationale": "..."
    }
  ]
}
```
