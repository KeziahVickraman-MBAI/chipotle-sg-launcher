"use client";
/**
 * WeeklyBrief — the decision panel at the end of the story.
 *
 * Shows an analyst view and a challenger view side by side, then lets the
 * manager Approve or Reject the recommendation. The decision lives ONLY in
 * React state on this page: nothing is sent anywhere or saved, and it
 * resets on reload.
 */
import { useState } from "react";
import { pct, int, date } from "@/lib/format";
import type { BriefView, WeeklyBrief as Brief } from "@/lib/types";

type Decision = "pending" | "approved" | "rejected";

function View({ view, tone }: { view: BriefView; tone: "primary" | "muted" }) {
  return (
    <section className={`rounded-lg border-l-4 bg-surface p-4 ${tone === "primary" ? "border-primary" : "border-series-3"}`}>
      <h3 className="font-semibold">{view.title}</h3>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-muted">
        {view.points.map((p) => <li key={p}>{p}</li>)}
      </ul>
      <p className="mt-3 text-sm"><span className="font-semibold">Recommends: </span>{view.recommendation}</p>
    </section>
  );
}

export default function WeeklyBrief({ brief }: { brief: Brief }) {
  const [decision, setDecision] = useState<Decision>("pending");

  const status = {
    pending: "Awaiting decision.",
    approved: "Approved: the analyst recommendation goes ahead.",
    rejected: "Rejected: the challenger's test runs first.",
  }[decision];

  return (
    <section aria-labelledby="brief-heading" className="rounded-xl border border-line bg-bg p-5 sm:p-6">
      <p className="font-mono text-xs uppercase tracking-widest text-muted">
        Weekly brief · {date(brief.week_start)} – {date(brief.week_end)} · figures since opening unless noted
      </p>
      <h2 id="brief-heading" className="mt-2 font-display text-2xl font-semibold leading-snug">{brief.headline}</h2>

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {brief.evidence.map((e) => (
          // flex-col-reverse: label comes first in the HTML (correct for <dl>)
          // but the number is shown on top.
          <div key={e.label} className="flex flex-col-reverse rounded-md border border-line bg-surface p-3">
            <dt className="text-xs text-muted">{e.label}</dt>
            <dd className="font-display text-2xl font-semibold tabular">{e.format === "pct" ? pct(e.value) : int(e.value)}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <View view={brief.analyst} tone="primary" />
        <View view={brief.challenger} tone="muted" />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button" aria-pressed={decision === "approved"} onClick={() => setDecision("approved")}
          className={`min-h-11 rounded-md px-4 text-sm font-medium ${decision === "approved" ? "bg-primary text-surface" : "border border-primary text-primary"}`}
        >
          Approve
        </button>
        <button
          type="button" aria-pressed={decision === "rejected"} onClick={() => setDecision("rejected")}
          className={`min-h-11 rounded-md px-4 text-sm font-medium ${decision === "rejected" ? "bg-ink text-bg" : "border border-line text-ink"}`}
        >
          Reject
        </button>
        {decision !== "pending" && (
          <button type="button" onClick={() => setDecision("pending")} className="min-h-11 px-2 text-sm text-muted underline underline-offset-2">
            Undo
          </button>
        )}
        {/* aria-live: screen readers announce the new status after a click */}
        <p aria-live="polite" className="text-sm font-medium">{status}</p>
      </div>
      <p className="mt-2 text-xs text-muted">Local only: nothing is sent or saved.</p>
    </section>
  );
}
