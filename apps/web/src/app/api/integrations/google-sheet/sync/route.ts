/**
 * Google Sheet → CRM sync.
 *   POST (admin)                         "Sync Google Sheet" button on Admin → Lead Sources
 *   GET/POST ?key=LEADS_WEBHOOK_KEY      for the sheet's Apps Script trigger or any scheduler (instant push)
 *   GET with  Authorization: Bearer CRON_SECRET   for Vercel Cron, if you add one
 * Safe to call as often as you like: each sheet row is imported once.
 */
import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { isAdmin } from "@/lib/crm/auth";
import { sheetConfig, syncLeadSheet } from "@/lib/crm/google-sheet";
import { clientIp, rateLimited } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

function allowed(req: Request): boolean {
  if (isAdmin()) return true;
  const url = new URL(req.url);
  const key = url.searchParams.get("key") || req.headers.get("x-api-key") || "";
  // SHEET_SYNC_KEY is a dedicated key for the sheet's Apps Script; LEADS_WEBHOOK_KEY also works.
  for (const secret of [process.env.SHEET_SYNC_KEY || "", process.env.LEADS_WEBHOOK_KEY || ""]) {
    if (secret && key && same(key, secret)) return true;
  }
  const bearer = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const cron = process.env.CRON_SECRET || "";
  return !!(cron && bearer && same(bearer, cron));
}

async function run(req: Request) {
  if (rateLimited(`sheet-sync:${clientIp(req)}`, 30, 10 * 60_000)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  if (!allowed(req)) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const r = await syncLeadSheet();
  return NextResponse.json({ ...r, sheet: sheetConfig().id }, { status: r.ok ? 200 : 502 });
}

export const GET = run;
export const POST = run;
