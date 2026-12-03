import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/crm/auth";
import { getLeadScope } from "@/lib/crm/scope";
import { addCustomLeadStage, listLeadStages, removeCustomLeadStage } from "@/lib/crm/store";
import { recordAuditLog } from "@/lib/audit/store";

export const dynamic = "force-dynamic";

const deny = () => NextResponse.json({ error: "Unauthorised — sign in to the Console" }, { status: 401 });

async function who() {
  if (!isAdmin()) return null;
  const scope = await getLeadScope();
  if (scope.role === "Student") return null;
  return scope;
}

export async function GET() {
  const scope = await who();
  if (!scope) return deny();
  const data = await listLeadStages();
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const scope = await who();
  if (!scope) return deny();
  const b = await req.json().catch(() => ({}));
  const name = typeof b.name === "string" ? b.name : "";
  const res = await addCustomLeadStage(name);
  if (!res.ok) {
    return NextResponse.json({ error: res.error || "Could not add stage", stages: res.stages, customStages: res.customStages }, { status: 400 });
  }
  await recordAuditLog({
    action: "CREATE",
    module: "CRM",
    entityId: res.stage,
    entityName: res.stage,
    summary: `Added custom lead stage "${res.stage}"`,
  }).catch(() => {});
  return NextResponse.json(res, { status: 201 });
}

export async function DELETE(req: Request) {
  const scope = await who();
  if (!scope) return deny();
  const { searchParams } = new URL(req.url);
  const name = searchParams.get("name") || "";
  const res = await removeCustomLeadStage(name);
  if (!res.ok) {
    return NextResponse.json({ error: res.error || "Could not remove stage", stages: res.stages, customStages: res.customStages }, { status: 400 });
  }
  await recordAuditLog({
    action: "DELETE",
    module: "CRM",
    entityId: name,
    entityName: name,
    summary: `Removed custom lead stage "${name}"`,
  }).catch(() => {});
  return NextResponse.json(res);
}
