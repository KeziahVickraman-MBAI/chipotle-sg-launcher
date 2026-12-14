/**
 * SiteFooter — repeats the disclaimer, states the data window and links to
 * the raw data and its schema so a reviewer can check every number.
 */
import { summary } from "@/lib/data";
import { date } from "@/lib/format";
import { DISCLAIMER } from "./DisclaimerBanner";

export default function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto max-w-5xl space-y-2 px-4 py-8 text-sm text-muted sm:px-6">
        <p className="font-medium text-ink">{DISCLAIMER}</p>
        <p>
          Firstfold is a portfolio demo. Orders from {date(summary.data_start)} to{" "}
          {date(summary.data_end)}, all synthetic.
        </p>
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          {/* Plain <a> tags: these are files / API routes, not app pages. */}
          <a className="underline underline-offset-2 hover:text-ink" href="/data/SCHEMA.md">
            Data schema
          </a>
          <a className="underline underline-offset-2 hover:text-ink" href="/data/summary.json">
            summary.json
          </a>
          <a className="underline underline-offset-2 hover:text-ink" href="/api/social">
            /api/social (stub)
          </a>
        </p>
      </div>
    </footer>
  );
}
