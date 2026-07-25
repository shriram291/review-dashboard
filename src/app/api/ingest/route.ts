/**
 * POST /api/ingest
 *
 * Triggers an ingestion run (the refresh button and any scheduled job call
 * this). Uses the configured SCRAPE_MODE. Mutating and network-hitting, so it
 * carries an optional bearer-token guard: if INGEST_TOKEN is set, callers must
 * present it; if unset (local dev), the endpoint is open.
 *
 * Status: 200 success, 207 partial (some products failed), 502 total failure.
 */
import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { env } from "@/lib/env";
import { runIngest } from "@/lib/ingest";

export async function POST(request: Request) {
  const required = process.env.INGEST_TOKEN;
  if (required) {
    const provided = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    if (provided !== required) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const report = await runIngest(db, { mode: env.SCRAPE_MODE, trigger: "api" });
    const status = report.status === "success" ? 200 : report.status === "partial" ? 207 : 502;
    return NextResponse.json(report, { status });
  } catch (err) {
    console.error("POST /api/ingest failed:", err);
    return NextResponse.json({ error: "Ingestion failed" }, { status: 500 });
  }
}
