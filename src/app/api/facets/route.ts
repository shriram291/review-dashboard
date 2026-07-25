/**
 * GET /api/facets
 *
 * Dashboard chrome in one call: the distinct values for the filter dropdowns
 * plus the most recent ingest run (for the "last refreshed" indicator).
 */
import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { getFacets, getLatestRun } from "@/db/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [facets, latestRun] = await Promise.all([getFacets(db), getLatestRun(db)]);
    return NextResponse.json({ ...facets, latestRun });
  } catch (err) {
    console.error("GET /api/facets failed:", err);
    return NextResponse.json({ error: "Failed to load filters" }, { status: 500 });
  }
}
