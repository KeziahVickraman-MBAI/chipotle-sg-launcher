/**
 * data.ts — the one place the app loads its data.
 *
 * The JSON files live in /public/data so anyone can open them in a browser
 * (e.g. /data/summary.json). Here we import them at build time instead of
 * fetching them at runtime: the pages become fully static and Vercel needs no
 * configuration. The `as` casts attach the types from ./types.ts.
 */
import summaryJson from "@/public/data/summary.json";
import trialJson from "@/public/data/trial_return.json";
import voiceJson from "@/public/data/voice.json";
import briefJson from "@/public/data/weekly_brief.json";
import sitesJson from "@/public/data/sites.json";

import type {
  Summary,
  TrialReturnData,
  VoiceData,
  WeeklyBrief,
  SitesData,
} from "./types";

export const summary = summaryJson as Summary;
export const trialReturn = trialJson as TrialReturnData;
export const voice = voiceJson as VoiceData;
export const weeklyBrief = briefJson as WeeklyBrief;
export const sites = sitesJson as SitesData;
