import { NextResponse } from "next/server";
import type { Stage } from "@qschool/shared";
import { centreName } from "@qschool/shared";
import { isAdmin } from "@/lib/crm/auth";
import { maybeSyncLeadSheet } from "@/lib/crm/google-sheet";
import { getLeadScope, inScope } from "@/lib/crm/scope";
import {
  assignLeadsCentre,
  bulkIngestLeads,
  clearAllLeads,
  deleteLead,
  deleteLeads,
  ingestLead,
  listLeadStages,
  listLeads,
  removeTestLeads,
  updateLead,
  type IncomingLead,
} from "@/lib/crm/store";

export const dynamic = "force-dynamic";

const deny = () => NextResponse.json({ error: "Unauthorised — sign in to the Console" }, { status: 401 });
const forbid = (msg = "This lead belongs to another centre") => NextResponse.json({ error: msg }, { status: 403 });

/** Signed-in Console user + the centre they're limited to (if any). Students never get CRM access. */
async function who() {
  if (!isAdmin()) return null;
  const scope = await getLeadScope();
  if (scope.role === "Student") return null;
  return scope;
}

export async function GET() {
  const scope = await who();
  if (!scope) return deny();
  // Pull any new rows from the Instagram-form Google Sheet (throttled, never blocks for more than a few seconds).
  await maybeSyncLeadSheet().catch(() => {});
  const [allLeads, stageData] = await Promise.all([listLeads(), listLeadStages()]);
  const leads = allLeads.filter((l) => inScope(scope, l));
  return NextResponse.json({
    leads,
    stages: stageData.stages,
    customStages: stageData.customStages,
    scope: scope.centreId ?? "all",
  });
}

/** Manual lead (walk-in, phone call) or Bulk Lead Upload. */
export async function POST(req: Request) {
  const scope = await who();
  if (!scope) return deny();
  const b = await req.json().catch(() => ({}));
  // A centre-bound user can only create leads for their own centre.
  const forced = scope.centreId ? { centreId: scope.centreId, location: centreName(scope.centreId) } : null;

  // Bulk Import
  if (Array.isArray(b.rows) || Array.isArray(b.leads)) {
    const rawRows = (b.rows || b.leads) as any[];
    if (!rawRows.length) {
      return NextResponse.json({ error: "No leads data provided" }, { status: 400 });
    }
    const inputs: (IncomingLead & { owner?: string; value?: number; stage?: Stage })[] = rawRows
      .filter((r) => r && (String(r.name ?? "").trim() || String(r.phone ?? "").trim()))
      .map((r) => ({
        sourceKey: r.sourceKey || "webhook",
        source: String(r.source || "Bulk Upload"),
        name: r.name ? String(r.name).trim() : undefined,
        phone: r.phone ? String(r.phone).trim() : undefined,
        email: r.email ? String(r.email).trim() : undefined,
        interest: r.interest ? String(r.interest).trim() : undefined,
        campaign: r.campaign ? String(r.campaign).trim() : undefined,
        owner: r.owner ? String(r.owner).trim() : undefined,
        location: r.location ? String(r.location).trim() : undefined,
        centreId: r.centreId ? String(r.centreId).trim() : undefined,
        value: typeof r.value === "number" ? r.value : Number(r.value) || 0,
        stage: r.stage as Stage | undefined,
        ...(forced ?? {}),
      }));

    if (!inputs.length) {
      return NextResponse.json(
        { error: "No valid lead rows found (each row needs at least a name or phone number)" },
        { status: 400 }
      );
    }

    const res = await bulkIngestLeads(inputs);
    return NextResponse.json({ ok: true, ...res });
  }

  // Single Lead Create
  if (!b.name || !b.phone) return NextResponse.json({ error: "name and phone are required" }, { status: 400 });
  const r = await ingestLead({
    sourceKey: "webhook",
    source: String(b.source || "Walk-in"),
    name: b.name,
    phone: b.phone,
    email: b.email,
    interest: b.interest,
    location: b.location,
    centreId: b.centreId,
    owner: b.owner || undefined,
    value: Number(b.value) || 0,
    ...(forced ?? {}),
  });
  // Existing lead from another centre: tell the user instead of silently "adding" it to a list they can't see.
  if (r.result === "duplicate" && !inScope(scope, r.lead)) {
    return NextResponse.json({ ok: true, result: r.result, hidden: true, lead: { id: r.lead.id, name: r.lead.name, location: r.lead.location } });
  }
  return NextResponse.json({ ok: true, result: r.result, lead: r.lead });
}

/** Stage move, centre assignment (single or bulk), expected fee, or activity note. */
export async function PATCH(req: Request) {
  const scope = await who();
  if (!scope) return deny();
  const b = await req.json().catch(() => ({}));

  // Bulk centre assignment (admin / unscoped users only)
  if (Array.isArray(b.ids) && b.ids.length > 0 && (b.centreId !== undefined || b.location !== undefined)) {
    if (scope.centreId) return forbid("Only an admin can reassign leads between centres");
    const ids = b.ids.map((x: unknown) => String(x)).filter(Boolean).slice(0, 1000);
    const res = await assignLeadsCentre(ids, String(b.centreId ?? ""), typeof b.location === "string" ? b.location : undefined);
    return NextResponse.json({ ok: true, ...res });
  }

  if (!b.id) return NextResponse.json({ error: "id required" }, { status: 400 });
  if (scope.centreId) {
    if (b.centreId !== undefined || b.location !== undefined) {
      return forbid("Only an admin can reassign leads between centres");
    }
    const cur = (await listLeads()).find((l) => l.id === String(b.id));
    if (cur && !inScope(scope, cur)) return forbid();
  }
  const lead = await updateLead(String(b.id), {
    stage: b.stage as Stage | undefined,
    owner: b.owner,
    centreId: b.centreId !== undefined ? String(b.centreId) : undefined,
    location: b.location !== undefined ? String(b.location) : undefined,
    value: b.value,
    activity: b.activity,
    extra: b.extra,
  });
  return lead ? NextResponse.json({ ok: true, lead }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}

/**
 * Admin only. Delete a single lead (?id=...), several (?ids=a,b,c), all test leads (?mode=test),
 * or every lead (?mode=all).
 */
export async function DELETE(req: Request) {
  const scope = await who();
  if (!scope) return deny();
  if (scope.role !== "Admin") return forbid("Only an admin can delete leads");
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const ids = (searchParams.get("ids") || "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 1000);
  const mode = searchParams.get("mode");

  if (mode === "all") {
    const res = await clearAllLeads();
    return NextResponse.json({ ok: true, ...res, leads: [] });
  }

  if (mode === "test") {
    const res = await removeTestLeads();
    return NextResponse.json({ ok: true, ...res, leads: await listLeads() });
  }

  if (ids.length) {
    const removed = await deleteLeads(ids);
    return NextResponse.json({ ok: true, removed, ids });
  }

  if (!id) {
    return NextResponse.json({ error: "id, ids or mode required" }, { status: 400 });
  }

  const removed = await deleteLead(id);
  if (!removed) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  return NextResponse.json({ ok: true, id });
}
