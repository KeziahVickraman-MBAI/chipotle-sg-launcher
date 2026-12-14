"""
build_data.py — turn the raw synthetic CSVs in ./data into the JSON files the
web app reads from ./public/data.

Run from the repo root:
    pip install -r scripts/requirements.txt
    python scripts/build_data.py

What it writes (all documented in public/data/SCHEMA.md):
    summary.json        headline counts + the three "role" items
    trial_return.json   trial share vs 21-day return, per segment
    voice.json          tagged social comments, per item and per week
    weekly_brief.json   analyst + challenger brief, templated from the numbers

It never writes sites.json (that file is hand-authored and illustrative).

Safety rules:
  * Only the five input files listed in INPUTS are ever opened, by exact name.
    The script never globs or lists ./data, so any other file there
    (for example anything named ANSWER_KEY*) is never read.
  * Output contains no timestamps, so re-running on the same CSVs produces
    byte-identical JSON (no noisy git diffs).
"""

from __future__ import annotations

import json
import math
import re
import sys
from pathlib import Path

import pandas as pd

# --------------------------------------------------------------------------
# Constants
# --------------------------------------------------------------------------
ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
OUT_DIR = ROOT / "public" / "data"

# The ONLY files this script reads. Explicit names, no globbing.
INPUTS = {
    "orders": "orders.csv",
    "order_items": "order_items.csv",
    "customers": "customers.csv",
    "menu": "menu.csv",
    "social": "social_comments_synthetic.csv",
}

RETURN_DAYS = 21  # "returned" = another order within this many days of the first
SMALL_N = 50      # cells with fewer eligible customers are flagged as small samples

SEGMENTS = [
    ("all", "All customers"),
    ("taste_of_home", "Taste of home"),
    ("newcomer", "Newcomer"),
    ("tourist", "Tourist"),
]

TAG_LABELS = {
    "first_reaction": "First reaction",
    "return_signal": "Return signal",
    "price_queue": "Price / queue",
}

# Every comment in the synthetic file follows one of these 14 templates.
# {item} marks where a menu item name appears. Each template maps to one tag.
TEMPLATES = {
    "tried the {item} because of the hype, it's decent": "first_reaction",
    "never had {item} before, didn't expect that": "first_reaction",
    "first time trying the {item} and wow": "first_reaction",
    "ok the {item} actually slaps": "first_reaction",
    "{item} was so much better than i thought": "first_reaction",
    "{item} is the only thing i order now": "return_signal",
    "already back for the {item} again": "return_signal",
    "came back twice this week just for the {item}": "return_signal",
    "will 100% get the {item} again": "return_signal",
    "the {item} is my new weekly order": "return_signal",
    "waited 25 min for my {item}": "price_queue",
    "queue at jewel was insane": "price_queue",
    "bit pricey for a bowl tbh": "price_queue",
    "{item} portion felt small for the price": "price_queue",
}


# --------------------------------------------------------------------------
# Small helpers
# --------------------------------------------------------------------------
def r4(x):
    """Round to 4 dp; turn NaN/None into None so JSON gets null (never 0)."""
    if x is None:
        return None
    x = float(x)
    if math.isnan(x):
        return None
    return round(x, 4)


def read(name: str) -> pd.DataFrame:
    """Read one of the whitelisted input files."""
    path = DATA_DIR / INPUTS[name]
    if not path.exists():
        sys.exit(f"Missing input file: {path}")
    return pd.read_csv(path)


def write(name: str, obj) -> None:
    path = OUT_DIR / name
    with path.open("w", encoding="utf-8") as f:
        json.dump(obj, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(f"wrote {path.relative_to(ROOT)}")


def pct(x) -> str:
    return "n/a" if x is None else f"{x * 100:.0f}%"


# --------------------------------------------------------------------------
# 1. Load
# --------------------------------------------------------------------------
orders = read("orders")
orders["timestamp"] = pd.to_datetime(orders["timestamp"])
items = read("order_items")
items["line_no"] = range(len(items))  # original line order = tie-breaker
customers = read("customers")
menu = read("menu")
social = read("social")

unknown = set(items["item"]) - set(menu["item"])
assert not unknown, f"order_items has items missing from menu: {unknown}"

mains = menu.loc[menu["category"] == "main", "item"].tolist()
cat_of = dict(zip(menu["item"], menu["category"]))
localised = dict(zip(menu["item"], menu["is_localised"].astype(bool)))

# --------------------------------------------------------------------------
# 2. First order per customer
# --------------------------------------------------------------------------
orders = orders.sort_values(["timestamp", "order_id"], kind="mergesort")
first = orders.groupby("customer_id", sort=False).head(1)[
    ["customer_id", "order_id", "timestamp"]
].rename(columns={"order_id": "first_order_id", "timestamp": "first_ts"})

check = first.merge(customers, on="customer_id")
mismatch = (check["first_ts"].dt.strftime("%Y-%m-%d") != check["first_visit_date"]).sum()
assert mismatch == 0, f"{mismatch} customers' first order != first_visit_date"
assert len(first) == len(customers), "every customer should have an order"

# --------------------------------------------------------------------------
# 3. First item = most expensive main in first order (ties -> earliest line)
# --------------------------------------------------------------------------
first_lines = items.merge(first, left_on="order_id", right_on="first_order_id")
first_mains = first_lines[first_lines["item"].map(cat_of) == "main"]
first_item = (
    first_mains.sort_values(
        ["order_id", "price_sgd", "line_no"],
        ascending=[True, False, True],
        kind="mergesort",
    )
    .groupby("order_id", sort=False)
    .head(1)[["customer_id", "item"]]
    .rename(columns={"item": "first_item"})
)
assert len(first_item) == len(customers), "every first order should contain a main"

# --------------------------------------------------------------------------
# 4. Eligibility, returned flag, segment
# --------------------------------------------------------------------------
data_start = orders["timestamp"].min().normalize()
data_end = orders["timestamp"].max().normalize()
cutoff = data_end - pd.Timedelta(days=RETURN_DAYS)

cust = customers.merge(first, on="customer_id").merge(first_item, on="customer_id")
cust["eligible"] = cust["first_ts"].dt.normalize() <= cutoff

later = orders.merge(first[["customer_id", "first_ts"]], on="customer_id")
in_window = later[
    (later["timestamp"] > later["first_ts"])
    & (later["timestamp"] <= later["first_ts"] + pd.Timedelta(days=RETURN_DAYS))
]
cust["returned"] = cust["customer_id"].isin(in_window["customer_id"])

regions = set(cust["account_region"])
assert regions <= {"SG", "Overseas"}, f"unexpected account_region values: {regions}"
overseas = cust["account_region"] == "Overseas"
linked = cust["linked_overseas_rewards"].astype(str).str.lower() == "true"
cust["segment"] = "newcomer"
cust.loc[~overseas & linked, "segment"] = "taste_of_home"
cust.loc[overseas, "segment"] = "tourist"

# Which items appear (at least once) in each customer's first order
trial_pairs = first_lines[["customer_id", "item"]].drop_duplicates()


# --------------------------------------------------------------------------
# 5. Per-segment trial vs return block
# --------------------------------------------------------------------------
def segment_block(seg_id: str, label: str) -> dict:
    c = cust if seg_id == "all" else cust[cust["segment"] == seg_id]
    n_customers = len(c)
    elig = c[c["eligible"]]
    seg_return = elig["returned"].mean()

    tp = trial_pairs[trial_pairs["customer_id"].isin(c["customer_id"])]
    trial_counts = tp.groupby("item")["customer_id"].nunique()

    by_item = elig.groupby("first_item")["returned"].agg(["sum", "count"])

    rows = []
    for item in menu["item"]:
        n_trial = int(trial_counts.get(item, 0))
        is_main = cat_of[item] == "main"
        if is_main and item in by_item.index:
            n_el = int(by_item.loc[item, "count"])
            ret = int(by_item.loc[item, "sum"])
            rate = ret / n_el if n_el else None
        elif is_main:
            n_el, ret, rate = 0, 0, None
        else:
            n_el, ret, rate = None, None, None
        rows.append({
            "item": item,
            "category": cat_of[item],
            "is_localised": bool(localised[item]),
            "first_orders_with_item": n_trial,
            "trial_share": n_trial / n_customers,
            "n_eligible": n_el,
            "returned": ret,
            "return_rate": rate,
            "small_sample": bool(is_main and n_el is not None and n_el < SMALL_N),
        })

    main_rows = [r for r in rows if r["category"] == "main"]
    # x threshold: the midpoint between the item just above the median and
    # the median item itself. Same split as "strictly above the median" (the
    # top half of mains count as high trial) but no dot ever sits on the line.
    shares = sorted(r["trial_share"] for r in main_rows)
    n_high = len(shares) // 2
    x_thr = (shares[-n_high - 1] + shares[-n_high]) / 2
    y_thr = float(seg_return)

    # Quadrant: "high" means strictly above the threshold.
    for r in rows:
        if r["category"] != "main" or r["return_rate"] is None:
            r["quadrant"] = None
            continue
        hi_x = r["trial_share"] > x_thr
        hi_y = r["return_rate"] > y_thr
        r["quadrant"] = (
            "keeper" if hi_x and hi_y
            else "door_opener" if hi_x
            else "hidden_favourite" if hi_y
            else "fading"
        )

    # Hidden favourite: best-returning low-trial main with a decent sample.
    cands = [r for r in rows if r["quadrant"] == "hidden_favourite" and r["n_eligible"] >= SMALL_N]
    cands.sort(key=lambda r: (-r["return_rate"], r["trial_share"], r["item"]))
    hidden = cands[0]["item"] if cands else None

    for r in rows:  # round only after quadrants are assigned
        r["trial_share"] = r4(r["trial_share"])
        r["return_rate"] = r4(r["return_rate"])

    return {
        "id": seg_id,
        "label": label,
        "customers": n_customers,
        "eligible": int(len(elig)),
        "returned": int(elig["returned"].sum()),
        "return_rate": r4(seg_return),
        "thresholds": {"trial_share": r4(x_thr), "return_rate": r4(y_thr)},
        "hidden_favourite": hidden,
        "items": rows,
    }


segments = [segment_block(s, l) for s, l in SEGMENTS]

for s in segments:
    total = sum(r["n_eligible"] for r in s["items"] if r["category"] == "main")
    assert total == s["eligible"], f"{s['id']}: main n_eligible sum != eligible"


def ceil05(x: float) -> float:
    return round(math.ceil(x / 0.05) * 0.05, 2)


main_pts = [r for s in segments for r in s["items"] if r["category"] == "main"]
axis = {
    "x_max": ceil05(max(r["trial_share"] for r in main_pts) + 0.001),
    # Extra headroom on y so the top corner labels never sit on a dot.
    "y_max": round(math.ceil((max(r["return_rate"] or 0 for r in main_pts) + 0.05) / 0.1) * 0.1, 2),
}
trial_return = {"small_sample_n": SMALL_N, "axis": axis, "segments": segments}

# --------------------------------------------------------------------------
# 6. Headline roles (from the "all" segment)
# --------------------------------------------------------------------------
all_seg = segments[0]
by_name = {r["item"]: r for r in all_seg["items"]}


def headline(item):
    if item is None:
        return None
    r = by_name[item]
    return {k: r[k] for k in ("item", "trial_share", "return_rate", "n_eligible")}


def top_trial(quadrant):
    c = [r for r in all_seg["items"] if r["quadrant"] == quadrant]
    c.sort(key=lambda r: (-r["trial_share"], r["item"]))
    return c[0]["item"] if c else None


roles = {
    "hidden_favourite": headline(all_seg["hidden_favourite"]),
    "door_opener": headline(top_trial("door_opener")),
    "keeper": headline(top_trial("keeper")),
}
sides = sorted(
    (r for r in all_seg["items"] if r["category"] == "side"),
    key=lambda r: -r["trial_share"],
)
top_side = {"item": sides[0]["item"], "trial_share": sides[0]["trial_share"]} if sides else None

# --------------------------------------------------------------------------
# 7. Social comments: tag every comment, or fail loudly
# --------------------------------------------------------------------------
item_lookup = {name.lower(): name for name in menu["item"]}
compiled = []
for tmpl, tag in TEMPLATES.items():
    pattern = re.escape(tmpl).replace(re.escape("{item}"), "(?P<item>.+)")
    compiled.append((re.compile(pattern), tag))

tags, tagged_items, bad = [], [], []
for cid, text in zip(social["comment_id"], social["text"]):
    t = str(text).strip().lower()
    hit = None
    for rx, tag in compiled:
        m = rx.fullmatch(t)
        if m:
            raw_item = m.groupdict().get("item")
            item = item_lookup.get(raw_item) if raw_item else None
            if raw_item and item is None:
                continue  # template matched but item unknown; keep looking
            hit = (tag, item)
            break
    if hit is None:
        bad.append(cid)
        tags.append(None)
        tagged_items.append(None)
    else:
        tags.append(hit[0])
        tagged_items.append(hit[1])

if bad:
    sys.exit(f"Untagged comments (add a template): {bad}")

social["tag"] = tags
social["item"] = tagged_items
social["date"] = pd.to_datetime(social["date"])

with_item = social[social["item"].notna()]
no_item = social[social["item"].isna()]
item_comments = len(with_item)

voice_items = []
for item in menu["item"]:
    sub = with_item[with_item["item"] == item]
    counts = sub["tag"].value_counts()
    r = by_name[item]
    voice_items.append({
        "item": item,
        "category": cat_of[item],
        "total": int(len(sub)),
        "buzz_share": r4(len(sub) / item_comments) if item_comments else None,
        **{t: int(counts.get(t, 0)) for t in TAG_LABELS},
        # Of this item's comments, how many say the person came back (or will)?
        "return_signal_share": r4(counts.get("return_signal", 0) / len(sub)) if len(sub) else None,
        "return_rate": r["return_rate"],
        "n_eligible": r["n_eligible"],
    })
voice_items.sort(key=lambda r: (-r["total"], r["item"]))

week_start = social["date"] - pd.to_timedelta(social["date"].dt.weekday, unit="D")
social["week_start"] = week_start.dt.strftime("%Y-%m-%d")
weeks = []
for wk, g in social.groupby("week_start"):
    vc = g["tag"].value_counts()
    weeks.append({"week_start": wk, **{t: int(vc.get(t, 0)) for t in TAG_LABELS}, "total": int(len(g))})

examples = []
for tag in TAG_LABELS:
    # Pick the items most characteristic of this tag (highest share of their
    # own comments carrying the tag, min 5 comments; item-less comments count
    # as one group), then the lowest comment id for each of the top 3.
    k = social["item"].fillna("(none)")
    grp = social.assign(_k=k).groupby("_k")["tag"]
    share = grp.apply(lambda t: (t == tag).mean())
    share = share[grp.size() >= 5].sort_values(ascending=False, kind="mergesort")
    order = {name: i for i, name in enumerate(share.index)}
    sub = (
        social.assign(_k=k)[lambda d: (d["tag"] == tag) & d["_k"].isin(order)]
        .assign(_rank=lambda d: d["_k"].map(order))
        .sort_values(["_rank", "comment_id"])
        .drop_duplicates("_k")
        .head(3)
    )
    for _, row in sub.iterrows():
        examples.append({
            "tag": tag,
            "item": row["item"] if isinstance(row["item"], str) else None,
            "platform": row["platform"],
            "date": row["date"].strftime("%Y-%m-%d"),
            "text": row["text"],
        })

tag_counts = social["tag"].value_counts()
voice = {
    "total_comments": int(len(social)),
    "item_comments": int(item_comments),
    "no_item_comments": int(len(no_item)),
    "platforms": [
        {"platform": p, "count": int(c)} for p, c in social["platform"].value_counts().items()
    ],
    "tags": [{"id": t, "label": l, "count": int(tag_counts.get(t, 0))} for t, l in TAG_LABELS.items()],
    "items": voice_items,
    "no_item": {t: int((no_item["tag"] == t).sum()) for t in TAG_LABELS},
    "weeks": weeks,
    "examples": examples,
}
assert sum(r["total"] for r in voice_items) + len(no_item) == len(social)

# --------------------------------------------------------------------------
# 8. Summary
# --------------------------------------------------------------------------
n_orders = len(orders)
summary = {
    "data_start": data_start.strftime("%Y-%m-%d"),
    "data_end": data_end.strftime("%Y-%m-%d"),
    "return_window_days": RETURN_DAYS,
    "eligibility_cutoff": cutoff.strftime("%Y-%m-%d"),
    "customers": int(len(customers)),
    "orders": int(n_orders),
    "eligible_customers": int(cust["eligible"].sum()),
    "overall_return_rate": all_seg["return_rate"],
    "channels": [
        {"channel": ch, "orders": int(c), "share": r4(c / n_orders)}
        for ch, c in orders["channel"].value_counts().items()
    ],
    "segments": [
        {
            "id": s["id"],
            "label": s["label"],
            "customers": s["customers"],
            "share": r4(s["customers"] / len(customers)),
            "eligible": s["eligible"],
            "return_rate": s["return_rate"],
        }
        for s in segments
        if s["id"] != "all"
    ],
    "roles": roles,
    "top_side": top_side,
}

# --------------------------------------------------------------------------
# 9. Weekly brief (every number comes from the computed data above)
# --------------------------------------------------------------------------
last_week = weeks[-1]
hf, door, keep = roles["hidden_favourite"], roles["door_opener"], roles["keeper"]
voice_by_item = {r["item"]: r for r in voice_items}
seg_by_id = {s["id"]: s for s in segments}
toh_hf = next(
    (r for r in seg_by_id["taste_of_home"]["items"] if hf and r["item"] == hf["item"]), None
)
tourist_rate = seg_by_id["tourist"]["return_rate"]

if hf and door:
    # Who leads on first-reaction comments (the "try it" buzz)?
    fr_leader = max(
        (r for r in voice_items if r["category"] == "main"),
        key=lambda r: (r["first_reaction"], r["item"]),
    )
    headline_txt = (
        f"First-try buzz is on the {fr_leader['item']}; repeat visits are on the {hf['item']}."
    )
    analyst_points = [
        f"{door['item']} is in {pct(door['trial_share'])} of first orders, but only "
        f"{pct(door['return_rate'])} of customers whose first main it was come back within "
        f"{RETURN_DAYS} days.",
        f"{hf['item']} is in {pct(hf['trial_share'])} of first orders, yet "
        f"{pct(hf['return_rate'])} of customers whose first main it was return (n={hf['n_eligible']}).",
        f"Comment volume follows trial; the type of comment follows loyalty: "
        f"{pct(voice_by_item[hf['item']]['return_signal_share'])} of {hf['item']} comments are "
        f"return signals vs {pct(voice_by_item[door['item']]['return_signal_share'])} for "
        f"{door['item']}.",
    ]
    analyst_rec = (
        f"Keep {door['item']} as the acquisition hook, and put sampling and menu-board "
        f"space behind {hf['item']} to convert first visits into regulars."
    )
else:
    headline_txt = "No clear split between buzz and repeat visits this period."
    analyst_points = ["The data does not show a clear hidden favourite."]
    analyst_rec = "Hold current menu placement and keep monitoring."

challenger_points = [
    "First item is descriptive, not causal: customers who choose a pricier main may "
    "simply be more committed diners.",
]
if toh_hf and toh_hf["return_rate"] is not None:
    challenger_points.append(
        f"Some of the effect is who orders it: taste-of-home customers return at "
        f"{pct(toh_hf['return_rate'])} on {hf['item']}, so the segment mix matters."
    )
challenger_points += [
    f"Tourists return at only {pct(tourist_rate)} overall; an airport store will always "
    f"look weak on repeat visits, whatever is on the menu.",
    "Comment volume is not sentiment, and these comments are synthetic.",
]
weekly_brief = {
    "week_start": last_week["week_start"],
    "week_end": data_end.strftime("%Y-%m-%d"),
    "headline": headline_txt,
    "evidence": [
        e for e in [
            hf and {"label": f"{hf['item']} 21-day return, since opening", "value": hf["return_rate"], "format": "pct"},
            door and {"label": f"{door['item']} 21-day return, since opening", "value": door["return_rate"], "format": "pct"},
            {"label": "Overall 21-day return, since opening", "value": all_seg["return_rate"], "format": "pct"},
            {"label": "Comments this week", "value": last_week["total"], "format": "int"},
        ] if e
    ],
    "analyst": {"title": "Analyst view", "points": analyst_points, "recommendation": analyst_rec},
    "challenger": {
        "title": "Challenger view",
        "points": challenger_points,
        "recommendation": (
            "Run a two-week sampling test at the counter before moving menu-board space, "
            "and read the result by segment."
        ),
    },
}

# --------------------------------------------------------------------------
# 10. Write
# --------------------------------------------------------------------------
OUT_DIR.mkdir(parents=True, exist_ok=True)
write("summary.json", summary)
write("trial_return.json", trial_return)
write("voice.json", voice)
write("weekly_brief.json", weekly_brief)

print("\nAll customers — trial share vs 21-day return (mains):")
for r in sorted(all_seg["items"], key=lambda r: -r["trial_share"]):
    if r["category"] == "main":
        print(
            f"  {r['item']:<22} trial {r['trial_share']:.3f}  return {r['return_rate']:.3f}  "
            f"n {r['n_eligible']:>5}  {r['quadrant']}"
        )
print(f"hidden favourite per segment: { {s['id']: s['hidden_favourite'] for s in segments} }")
