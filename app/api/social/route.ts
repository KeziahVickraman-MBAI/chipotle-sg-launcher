/**
 * GET /api/social — placeholder for a future Monid social-listening feed.
 *
 * Today it makes NO outbound call. It only checks whether a MONID_API_KEY
 * environment variable exists (on Vercel: Project → Settings → Environment
 * Variables) and says so. The key itself is never returned or logged: it
 * stays on the server, which is why this lives in an API route and not in
 * browser code.
 */
import { connection } from "next/server";
import type { SocialStubResponse } from "@/lib/types";

export async function GET() {
  // With Cache Components on, a handler that reads nothing request-specific
  // would be pre-rendered at build time. connection() tells Next.js to wait
  // for a real request, so the env var is read at runtime, not baked in.
  await connection();

  const configured = Boolean(process.env.MONID_API_KEY);

  const body: SocialStubResponse = configured
    ? {
        ok: true,
        status: "configured_pending",
        provider: "Monid",
        message: "Key detected. Integration pending; no external call is made.",
      }
    : {
        ok: false,
        status: "not_configured",
        provider: "Monid",
        message: "Social listening is not configured. Set MONID_API_KEY to enable it.",
      };

  return Response.json(body, { headers: { "Cache-Control": "no-store" } });
}
