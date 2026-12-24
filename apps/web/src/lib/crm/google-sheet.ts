/**
 * Google Sheet → CRM. The Meta / Instagram lead-form export sheet ("Q School – Parent Qualification Questions
 * (MCQ) for Insta Form") is read as CSV and every new row becomes a lead (Enquiry stage, auto-assigned owner).
 *
 *  • The sheet must be shared "Anyone with the link → Viewer" (Google serves the CSV export for such sheets).
 *  • Each sheet row is imported once (its id is remembered), so re-running a sync never repeats a lead.
 *  • A parent who is already a lead (same phone / email) is merged, never duplicated.
 *  • Meta's "test lead: dummy data" rows are skipped.
 * Server-only.
 */
import { dataFile } from "@/lib/data-dir";
import { persistRead, persistWrite } from "@/lib/persist";
import { ingestLead, logError, type IncomingLead } from "@/lib/crm/store";

const DEFAULT_SHEET_ID = "1fwSXfvHgEisZEEFC453p8X-wDaJDuwFCJn0qMGr69uk";
const SYNCED_FILE = dataFile("sheet-synced.json");

export const sheetConfig = () => ({
  id: (process.env.LEADS_SHEET_ID || DEFAULT_SHEET_ID).trim(),
  gid: (process.env.LEADS_SHEET_GID || "0").trim(),
  auto: (process.env.LEADS_SHEET_AUTO || "true").toLowerCase() !== "false",
});

/** RFC-4180-ish CSV parser (quoted fields, doubled quotes, newlines inside quotes). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let q = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (q) {
      if (c === '"') {
        if (src[i + 1] === '"') { cur += '"'; i++; } else q = false;
      } else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(cur); cur = "";
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
    } else cur += c;
  }
  row.push(cur);
  if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}

const pretty = (v: string) => v.replace(/_/g, " ").replace(/\s+/g, " ").trim();
const isDummy = (s: string) => /test lead:\s*dummy data/i.test(s);

/** Header → friendly label for the lead's details. */
function labelFor(h: string): string | null {
  const k = h.toLowerCase();
  if (k.includes("child's_age") || k.includes("childs_age") || k.includes("child’s_age")) return "Child age";
  if (k.includes("biggest_developmental")) return "Biggest challenge";
  if (k.includes("which_skills")) return "Skills wanted";
  if (k.includes("how_interested")) return "Interest level";
  if (k.includes("brain_mapping")) return "Brain-mapping assessment";
  return null;
}

export interface SheetRow {
  id: string;
  lead: IncomingLead | null; // null = skipped (test / no contact details)
  why?: string;
}

export function mapSheetRows(csv: string): SheetRow[] {
  const table = parseCsv(csv);
  if (table.length < 2) return [];
  const head = table[0].map((h) => h.trim().toLowerCase());
  const col = (name: string) => head.findIndex((h) => h === name);
  const find = (frag: string) => head.findIndex((h) => h.includes(frag));
  const iId = col("id"), iTime = col("created_time"), iName = col("full_name"), iPhone = col("phone_number"), iEmail = col("email");
  const iCamp = col("campaign_name"), iAd = col("ad_name"), iForm = col("form_name"), iPlat = col("platform"), iOrg = col("is_organic");
  const iCentre = find("which_q_school_centre");
  const out: SheetRow[] = [];
  for (const r of table.slice(1)) {
    const get = (i: number) => (i >= 0 ? (r[i] ?? "").trim() : "");
    const id = get(iId) || `row:${r.join("|").slice(0, 80)}`;
    const name = get(iName), phoneRaw = get(iPhone).replace(/^p:/i, "").trim(), email = get(iEmail);
    if (isDummy(name) || isDummy(phoneRaw) || r.some((x) => isDummy(x))) { out.push({ id, lead: null, why: "Meta test row" }); continue; }
    if (!phoneRaw.replace(/\D/g, "") && !email) { out.push({ id, lead: null, why: "no phone or email" }); continue; }

    const extra: Record<string, string> = {};
    head.forEach((h, i) => {
      const lab = labelFor(h);
      const v = get(i);
      if (lab && v && !isDummy(v)) extra[lab] = pretty(v);
    });
    const platform = get(iPlat).toLowerCase();
    const centre = get(iCentre);
    const sourceLabel = platform === "fb" || platform === "facebook" ? "Facebook Lead Form" : "Instagram Lead Form";
    const summary = Object.entries(extra).map(([k, v]) => `${k}: ${v}`).join(" · ");
    out.push({
      id,
      lead: {
        sourceKey: "meta",
        source: sourceLabel,
        externalId: `meta:${id.replace(/^l:/i, "")}`, // same id the Meta webhook uses, so the two never duplicate
        name,
        phone: phoneRaw,
        email: email && !isDummy(email) ? email : undefined,
        interest: extra["Skills wanted"] || undefined,
        campaign: get(iCamp) || get(iAd) || undefined,
        formName: get(iForm) || undefined,
        location: centre && !isDummy(centre) ? pretty(centre) : undefined,
        message: summary || undefined,
        extra: { ...extra, ...(get(iOrg) ? { Organic: get(iOrg) } : {}), "Imported from": "Google Sheet" },
        createdAt: get(iTime) || undefined,
      },
    });
  }
  return out;
}

async function readSynced(): Promise<Set<string>> {
  try {
    const v = JSON.parse(await persistRead(SYNCED_FILE));
    return new Set(Array.isArray(v) ? v.map(String) : []);
  } catch {
    return new Set();
  }
}
async function writeSynced(s: Set<string>) {
  await persistWrite(SYNCED_FILE, JSON.stringify([...s].slice(-20000)));
}

export interface SheetSyncResult {
  ok: boolean;
  total: number;
  created: number;
  duplicate: number;
  skipped: number;
  already: number;
  errors: string[];
}

let running = false;
let lastRun = 0;

/** Read the sheet and import every row not seen before. */
export async function syncLeadSheet(): Promise<SheetSyncResult> {
  const res: SheetSyncResult = { ok: true, total: 0, created: 0, duplicate: 0, skipped: 0, already: 0, errors: [] };
  if (running) return { ...res, errors: ["A sync is already running. Try again in a moment."], ok: false };
  running = true;
  try {
    const { id, gid } = sheetConfig();
    // LEADS_SHEET_CSV_URL (optional) overrides the sheet address, e.g. a "Publish to web → CSV" link.
    const csvUrl =
      process.env.LEADS_SHEET_CSV_URL?.trim() ||
      `https://docs.google.com/spreadsheets/d/${encodeURIComponent(id)}/export?format=csv&gid=${encodeURIComponent(gid)}`;
    const r = await fetch(csvUrl, {
      cache: "no-store",
      redirect: "follow",
      signal: AbortSignal.timeout(12000),
    });
    const type = r.headers.get("content-type") || "";
    if (!r.ok || !/csv|text\/plain/i.test(type)) {
      throw new Error(
        r.status === 401 || r.status === 403 || /html/i.test(type)
          ? "Google refused the sheet. Share it as “Anyone with the link → Viewer”, or ask admin to set LEADS_SHEET_ID."
          : `Google returned ${r.status}`,
      );
    }
    const rows = mapSheetRows(await r.text());
    res.total = rows.length;
    const seen = await readSynced();
    let changed = false;
    // Stay well under Vercel's 30s serverless timeout so progress is always persisted in sheet-synced.json.
    const deadline = Date.now() + 18_000;
    for (const row of rows) {
      if (seen.has(row.id)) { res.already++; continue; }
      if (!row.lead) { res.skipped++; seen.add(row.id); changed = true; continue; }
      if (Date.now() > deadline) break;
      try {
        const x = await ingestLead(row.lead);
        x.result === "created" ? res.created++ : res.duplicate++;
        seen.add(row.id);
        changed = true;
      } catch (e) {
        res.errors.push(`${row.lead.name || row.id}: ${(e as Error).message}`);
      }
    }
    if (changed) await writeSynced(seen);
  } catch (e) {
    res.ok = false;
    res.errors.push((e as Error).message);
    await logError("meta", `Google Sheet sync: ${(e as Error).message}`).catch(() => {});
  } finally {
    running = false;
    lastRun = Date.now();
  }
  res.ok = res.errors.length === 0;
  return res;
}

/**
 * Keeps the CRM fresh without a scheduler: called when the lead list is opened, at most once every few minutes,
 * and never allowed to slow the page by more than a few seconds.
 */
export async function maybeSyncLeadSheet(everyMs = 3 * 60_000, waitMs = 5000): Promise<void> {
  const { auto } = sheetConfig();
  if (!auto || running || Date.now() - lastRun < everyMs) return;
  lastRun = Date.now();
  await Promise.race([syncLeadSheet().catch(() => undefined), new Promise((r) => setTimeout(r, waitMs))]);
}
