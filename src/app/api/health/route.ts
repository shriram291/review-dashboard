/**
 * GET /api/health
 *
 * Liveness + DB connectivity, plus a summary of the most recent ingest run.
 * Returns 200 when the database is reachable, 503 otherwise.
 */
import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db/client";
import { getLatestRun } from "@/db/queries";

// Never cache a health check.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.execute(sql`SELECT 1`);
    const latestRun = await getLatestRun(db);

    return NextResponse.json({
      status: "ok",
      db: "up",
      latestRun: latestRun
        ? {
            id: latestRun.id,
            status: latestRun.status,
            trigger: latestRun.trigger,
            startedAt: latestRun.startedAt,
            finishedAt: latestRun.finishedAt,
            fetched: latestRun.fetched,
            inserted: latestRun.inserted,
            updated: latestRun.updated,
          }
        : null,
    });
  } catch (err) {
    console.error("GET /api/health failed:", err);
    return NextResponse.json({ status: "error", db: "down" }, { status: 503 });
  }
}
