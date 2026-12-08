"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { ADMISSION_CENTRES, AGENTS, STAGES, inr, leadCentreId, type Stage } from "@qschool/shared";
import { AdminShell } from "@/components/admin/shell";
import { Btn, Drawer, Field, Modal, PageHeader, SearchInput, StatusBadge, Toast, inputCls, useToast } from "@/components/admin/ui";
import { isClientTestLead, useCrmLeads, type CrmLead } from "@/components/admin/crm";
import { Icon } from "@/components/icons";
import { WaChat } from "@/components/admin/whatsapp";
import { downloadCsvFile, parseCsvRows } from "@/lib/csv-helper";
import { downloadXlsxFile } from "@/lib/excel-export";
import { useAdminRole } from "@/lib/centre-head";


/** Toast after a stage change. Admitted needs a recorded payment: before that the server keeps the lead at Application. */
function stageToast(l: { name: string; extra?: Record<string, string> }, stage: Stage) {
  const name = l.name;
  if (stage === "Application") return `${name} moved to Application & enrolled in Students (fee pending)`;
  if (stage === "Admitted")
    return Number(l.extra?.["Fee Paid"]) > 0 ? `${name} admitted` : `${name} stays at Application until the first fee payment, then becomes Admitted`;
  return `${name} moved to ${stage}`;
}

/** Format a lead's actual received timestamp in IST (e.g. "04 Dec, 08:10 PM"). */
function formatLeadReceivedAt(iso?: string, withYear = false): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

const SOURCE_FILTERS = [
  { key: "all", label: "All sources" },
  { key: "meta", label: "Meta (FB/IG)" },
  { key: "google", label: "Google Ads" },
  { key: "whatsapp", label: "WhatsApp" },
  { key: "website", label: "Website" },
  { key: "webhook", label: "Other" },
];

type ViewMode = "kanban" | "table" | "funnel" | "list";
type DateRangeFilter = "all" | "today" | "week" | "month" | "custom";

/** YYYY-MM-DD in IST so Today / Week / Month / Custom filters match Indian calendar days. */
function istDateKey(input: Date | string): string {
  const d = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

interface StageTheme {
  name: Stage;
  dotBg: string;
  badgeBg: string;
  badgeText: string;
  colBg: string;
  colBorder: string;
  headerGradient: string;
  headerText: string;
  cardBorderLeft: string;
  barColor: string;
}

const STAGE_THEME: Record<string, StageTheme> = {
  Enquiry: {
    name: "Enquiry",
    dotBg: "bg-blue-500",
    badgeBg: "bg-blue-100",
    badgeText: "text-blue-800",
    colBg: "bg-[#F3F7FF]",
    colBorder: "border-blue-200",
    headerGradient: "from-blue-600 to-indigo-600",
    headerText: "text-blue-900",
    cardBorderLeft: "border-l-blue-500",
    barColor: "#3B82F6",
  },
  Contacted: {
    name: "Contacted",
    dotBg: "bg-amber-500",
    badgeBg: "bg-amber-100",
    badgeText: "text-amber-800",
    colBg: "bg-[#FFFBF2]",
    colBorder: "border-amber-200",
    headerGradient: "from-amber-500 to-orange-500",
    headerText: "text-amber-900",
    cardBorderLeft: "border-l-amber-500",
    barColor: "#F59E0B",
  },
  BMIT: {
    name: "BMIT",
    dotBg: "bg-purple-500",
    badgeBg: "bg-purple-100",
    badgeText: "text-purple-800",
    colBg: "bg-[#FAF5FF]",
    colBorder: "border-purple-200",
    headerGradient: "from-purple-600 to-violet-600",
    headerText: "text-purple-900",
    cardBorderLeft: "border-l-purple-500",
    barColor: "#8B5CF6",
  },
  "Walk-in Admitted": {
    name: "Walk-in Admitted",
    dotBg: "bg-green-600",
    badgeBg: "bg-green-100",
    badgeText: "text-green-800",
    colBg: "bg-[#ECFDF5]",
    colBorder: "border-green-200",
    headerGradient: "from-green-600 to-emerald-600",
    headerText: "text-green-900",
    cardBorderLeft: "border-l-green-600",
    barColor: "#16A34A",
  },
  "Walk-in Rejected": {
    name: "Walk-in Rejected",
    dotBg: "bg-red-500",
    badgeBg: "bg-red-100",
    badgeText: "text-red-800",
    colBg: "bg-[#FEF2F2]",
    colBorder: "border-red-200",
    headerGradient: "from-red-600 to-rose-600",
    headerText: "text-red-900",
    cardBorderLeft: "border-l-red-500",
    barColor: "#EF4444",
  },
  Negotiation: {
    name: "Negotiation",
    dotBg: "bg-teal-500",
    badgeBg: "bg-teal-100",
    badgeText: "text-teal-800",
    colBg: "bg-[#F0FDFB]",
    colBorder: "border-teal-200",
    headerGradient: "from-teal-600 to-cyan-600",
    headerText: "text-teal-900",
    cardBorderLeft: "border-l-teal-500",
    barColor: "#14B8A6",
  },
  Application: {
    name: "Application",
    dotBg: "bg-sky-500",
    badgeBg: "bg-sky-100",
    badgeText: "text-sky-800",
    colBg: "bg-[#F0F9FF]",
    colBorder: "border-sky-200",
    headerGradient: "from-sky-600 to-blue-600",
    headerText: "text-sky-900",
    cardBorderLeft: "border-l-sky-500",
    barColor: "#0EA5E9",
  },
  Admitted: {
    name: "Admitted",
    dotBg: "bg-emerald-500",
    badgeBg: "bg-emerald-100",
    badgeText: "text-emerald-800",
    colBg: "bg-[#F0FDF4]",
    colBorder: "border-emerald-200",
    headerGradient: "from-emerald-600 to-green-600",
    headerText: "text-emerald-900",
    cardBorderLeft: "border-l-emerald-500",
    barColor: "#10B981",
  },
  Dropped: {
    name: "Dropped",
    dotBg: "bg-rose-500",
    badgeBg: "bg-rose-100",
    badgeText: "text-rose-800",
    colBg: "bg-[#FFF1F2]",
    colBorder: "border-rose-200",
    headerGradient: "from-rose-600 to-pink-600",
    headerText: "text-rose-900",
    cardBorderLeft: "border-l-rose-500",
    barColor: "#F43F5E",
  },
};

const CUSTOM_STAGE_PALETTES: Omit<StageTheme, "name">[] = [
  {
    dotBg: "bg-indigo-500",
    badgeBg: "bg-indigo-100",
    badgeText: "text-indigo-800",
    colBg: "bg-[#EEF2FF]",
    colBorder: "border-indigo-200",
    headerGradient: "from-indigo-600 to-blue-600",
    headerText: "text-indigo-900",
    cardBorderLeft: "border-l-indigo-500",
    barColor: "#6366F1",
  },
  {
    dotBg: "bg-cyan-500",
    badgeBg: "bg-cyan-100",
    badgeText: "text-cyan-800",
    colBg: "bg-[#ECFEFF]",
    colBorder: "border-cyan-200",
    headerGradient: "from-cyan-600 to-teal-600",
    headerText: "text-cyan-900",
    cardBorderLeft: "border-l-cyan-500",
    barColor: "#06B6D4",
  },
  {
    dotBg: "bg-fuchsia-500",
    badgeBg: "bg-fuchsia-100",
    badgeText: "text-fuchsia-800",
    colBg: "bg-[#FDF4FF]",
    colBorder: "border-fuchsia-200",
    headerGradient: "from-fuchsia-600 to-purple-600",
    headerText: "text-fuchsia-900",
    cardBorderLeft: "border-l-fuchsia-500",
    barColor: "#D946EF",
  },
  {
    dotBg: "bg-orange-500",
    badgeBg: "bg-orange-100",
    badgeText: "text-orange-800",
    colBg: "bg-[#FFF7ED]",
    colBorder: "border-orange-200",
    headerGradient: "from-orange-500 to-amber-500",
    headerText: "text-orange-900",
    cardBorderLeft: "border-l-orange-500",
    barColor: "#F97316",
  },
  {
    dotBg: "bg-lime-600",
    badgeBg: "bg-lime-100",
    badgeText: "text-lime-800",
    colBg: "bg-[#F7FEE7]",
    colBorder: "border-lime-200",
    headerGradient: "from-lime-600 to-green-600",
    headerText: "text-lime-900",
    cardBorderLeft: "border-l-lime-600",
    barColor: "#65A30D",
  },
  {
    dotBg: "bg-slate-500",
    badgeBg: "bg-slate-100",
    badgeText: "text-slate-800",
    colBg: "bg-[#F8FAFC]",
    colBorder: "border-slate-200",
    headerGradient: "from-slate-600 to-gray-600",
    headerText: "text-slate-900",
    cardBorderLeft: "border-l-slate-500",
    barColor: "#64748B",
  },
];

function getStageTheme(stage: string): StageTheme {
  if (STAGE_THEME[stage]) return STAGE_THEME[stage];
  let hash = 0;
  for (let i = 0; i < stage.length; i++) hash = (hash * 31 + stage.charCodeAt(i)) >>> 0;
  const pal = CUSTOM_STAGE_PALETTES[hash % CUSTOM_STAGE_PALETTES.length];
  return { name: stage, ...pal };
}

export default function LeadsPage() {
  const { isHead, isAdmin } = useAdminRole();
  const { leads, stages, customStages, loading, fresh, clearFresh, patch, create, remove, removeMany, removeTestLeads, clearAll, reload, addStage, removeStage, assignCentreMany } = useCrmLeads();
  /** Deleting leads, reassigning centres, and outbound telephony route settings are strictly admin-only. */
  const canDelete = isAdmin;
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkCentreId, setBulkCentreId] = useState<string>(ADMISSION_CENTRES[0]?.id ?? "");
  const [assigningCentre, setAssigningCentre] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [q, setQ] = useState("");
  const [src, setSrc] = useState("all");
  const [locationFilter, setLocationFilter] = useState("All");
  const [stageFilter, setStageFilter] = useState("All");
  const [colSortDir, setColSortDir] = useState<Record<string, "desc" | "asc">>({});
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>("all");

  const toggleColSort = (stage: string) => {
    setColSortDir((prev) => {
      const current = prev[stage] ?? "desc";
      return { ...prev, [stage]: current === "desc" ? "asc" : "desc" };
    });
  };
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("kanban");
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<Stage | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [stagesModalOpen, setStagesModalOpen] = useState(false);
  const [toast, show] = useToast();

  // Telephony 1-Click Calling State
  const [callingLead, setCallingLead] = useState<{ id: string; name: string; phone: string } | null>(null);
  const [callStatus, setCallStatus] = useState<"connecting" | "ringing" | "connected" | "ended">("connecting");
  const [callDuration, setCallDuration] = useState(0);
  const [callChannel, setCallChannel] = useState("Option 1: Cloud SIP Trunk");

  useEffect(() => {
    if (callStatus !== "connected") return;
    const interval = setInterval(() => {
      setCallDuration((d) => d + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [callStatus]);

  const initiateCall = async (
    target: { id: string; name: string; phone: string },
    channelOverride?: string
  ) => {
    setCallingLead(target);
    setCallStatus("connecting");
    setCallDuration(0);
    show(`Initiating call bridge to ${target.name}…`);

    try {
      const res = await fetch("/api/telephony/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: target.id,
          leadName: target.name,
          leadPhone: target.phone,
          ...(channelOverride ? { channel: channelOverride } : {}),
        }),
      });

      const d = await res.json().catch(() => ({}));
      if (d.channelLabel) {
        setCallChannel(d.channelLabel);
      }

      // Progressively simulate ringing to connected state
      setTimeout(() => setCallStatus("ringing"), 1200);
      setTimeout(() => setCallStatus("connected"), 3200);
    } catch {
      show("Could not reach telephony service");
      setCallingLead(null);
    }
  };

  const endCall = () => {
    if (!callingLead) return;
    const min = Math.floor(callDuration / 60);
    const sec = callDuration % 60;
    const durStr = `${min}m ${sec}s`;
    const target = leads.find((x) => x.id === callingLead.id);

    patch(callingLead.id, {
      activity: `📞 Outbound Call completed (Duration: ${durStr}) via ${callChannel}`,
      stage: target && target.stage === "Enquiry" ? "Contacted" : undefined,
    });

    show(`Call ended with ${callingLead.name} (${durStr})`);
    setCallStatus("ended");
    setTimeout(() => {
      setCallingLead(null);
      setCallDuration(0);
    }, 500);
  };

  const todayIst = istDateKey(new Date());
  const weekStartIst = istDateKey(new Date(Date.now() - 6 * 24 * 60 * 60 * 1000));
  const monthPrefixIst = todayIst.slice(0, 7);

  const shown = leads
    .filter((l) => src === "all" || l.sourceKey === src)
    .filter((l) => {
      if (locationFilter === "All") return true;
      const cid = leadCentreId(l);
      if (locationFilter === "__none") return !cid;
      // Match by branch id, so "Chennai – Adyar" (website form), "Adyar, Chennai" (console) and
      // centreId "ad" (admission form) all land under the same location.
      return cid === locationFilter;
    })
    .filter((l) => {
      if (dateFilter === "all") return true;
      const day = istDateKey(l.createdAt);
      if (!day) return false;
      if (dateFilter === "today") return day === todayIst;
      if (dateFilter === "week") return day >= weekStartIst && day <= todayIst;
      if (dateFilter === "month") return day.startsWith(monthPrefixIst);
      if (dateFilter === "custom") {
        if (customFrom && day < customFrom) return false;
        if (customTo && day > customTo) return false;
        return true;
      }
      return true;
    })
    .filter((l) => stageFilter === "All" || l.stage === stageFilter)
    .filter((l) =>
      `${l.name} ${l.phone} ${l.interest} ${l.source} ${l.location ?? ""} ${l.campaign ?? ""}`.toLowerCase().includes(q.toLowerCase())
    )
    .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0));
  const visibleStages = stageFilter === "All" ? stages : stages.filter((s) => s === stageFilter);
  const testCount = leads.filter((l) => isClientTestLead(l)).length;
  const hiddenByFilters = leads.length - shown.length;
  const selectedShown = shown.filter((l) => selected.has(l.id));
  const lead = leads.find((l) => l.id === open) ?? null;
  const pipelineValue = shown.filter((l) => !["Admitted", "Dropped"].includes(l.stage)).reduce((a, l) => a + l.value, 0);

  const drop = (stage: Stage) => {
    const l = leads.find((x) => x.id === drag);
    if (l && l.stage !== stage) {
      patch(l.id, { stage });
      show(stageToast(l, stage));
    }
    setDrag(null);
    setOver(null);
  };

  const handleDeleteLead = async (target: CrmLead) => {
    if (!window.confirm(`Permanently delete lead "${target.name}" (${target.id})? This cannot be undone.`)) return;
    if (open === target.id) setOpen(null);
    const r = await remove(target.id);
    show(r.ok ? `Lead "${target.name}" deleted` : r.error || "Could not delete lead");
  };

  const toggleSelect = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const assignSelectedCentre = async () => {
    const ids = selectedShown.map((l) => l.id);
    if (!ids.length) return;
    const centre = ADMISSION_CENTRES.find((c) => c.id === bulkCentreId);
    const cid = centre ? centre.id : "";
    const loc = centre ? centre.name : "";
    setAssigningCentre(true);
    const r = await assignCentreMany(ids, cid, loc);
    setAssigningCentre(false);
    if (r.ok) {
      setSelected(new Set());
      show(
        `Assigned ${r.updated ?? ids.length} lead${(r.updated ?? ids.length) === 1 ? "" : "s"} to ${loc || "Online / no centre"}`
      );
    } else {
      show(r.error || "Could not assign centre");
    }
  };

  const deleteSelected = async () => {
    const ids = selectedShown.map((l) => l.id);
    if (!ids.length) return;
    if (!window.confirm(`Permanently delete ${ids.length} selected lead${ids.length > 1 ? "s" : ""}? This cannot be undone.`)) return;
    if (open && ids.includes(open)) setOpen(null);
    const r = await removeMany(ids);
    setSelected(new Set());
    show(r.ok ? `${r.removed ?? ids.length} lead${ids.length > 1 ? "s" : ""} deleted` : r.error || "Could not delete leads");
  };

  const deleteAllTest = async () => {
    if (!testCount) return show("No test leads to remove");
    if (!window.confirm(`Delete all ${testCount} test leads? This cannot be undone.`)) return;
    await removeTestLeads();
    show(`${testCount} test leads removed`);
  };

  const deleteEverything = async () => {
    const typed = window.prompt(`This permanently deletes ALL ${leads.length} leads from the CRM.\nType DELETE to confirm.`);
    if (typed !== "DELETE") return show("Cancelled — nothing was deleted");
    setOpen(null);
    await clearAll();
    show("All leads deleted");
  };

  const handleExportExcel = () => {
    const list = shown;
    if (!list.length) {
      show("No leads to export");
      return;
    }
    const headers = [
      "Lead ID",
      "Name",
      "Phone",
      "Email",
      "Lead Stage",
      "Centre / Location",
      "Source",
      "Interested In",
      "Campaign",
      "Received (IST)",
      "Expected Fee (₹)",
      "BMIT Test Date",
      "BMIT Slot",
      "Latest Activity",
    ];
    const rows = list.map((l) => {
      const latestNote = Array.isArray(l.timeline) && l.timeline.length ? l.timeline[l.timeline.length - 1]?.what || "" : "";
      return [
        l.id,
        l.name,
        l.phone || "",
        l.email || "",
        l.stage || "Enquiry",
        l.location || "Online / Unassigned",
        l.source || "",
        l.interest || "",
        l.campaign || "",
        formatLeadReceivedAt(l.createdAt, true),
        Number(l.value) || 0,
        l.extra?.["BMIT Test Date Formatted"] || l.extra?.["BMIT Test Date"] || "",
        l.extra?.["BMIT Test Slot"] || "",
        latestNote,
      ];
    });

    const stageRows = stages.map((st) => {
      const inStage = list.filter((l) => l.stage === st);
      const totalVal = inStage.reduce((sum, l) => sum + (Number(l.value) || 0), 0);
      return [st, inStage.length, totalVal];
    });
    const grandVal = list.reduce((sum, l) => sum + (Number(l.value) || 0), 0);
    stageRows.push(["Total", list.length, grandVal]);

    const today = new Date().toISOString().slice(0, 10);
    const filename = `qschool-leads-${today}.xlsx`;
    downloadXlsxFile(filename, [
      { name: "Leads", headers, rows },
      { name: "Stage Summary", headers: ["Lead Stage", "Lead Count", "Expected Fee (₹)"], rows: stageRows },
    ]);
    show(`Exported ${list.length} lead${list.length === 1 ? "" : "s"} with stages to ${filename}`);
  };

  return (
    <AdminShell>
      <PageHeader
        title="Leads & Pipeline"
        sub={`${shown.length} leads · open pipeline ${inr(pipelineValue)} · new leads from ads arrive automatically`}
      >
        {!isHead && (
          <Link
            href="/admin/lead-sources"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#D9E6E2] bg-white px-4 text-[13px] font-semibold text-brand-deep hover:border-brand-teal"
          >
            <Icon name="globe" size={16} /> Lead sources
          </Link>
        )}
        <Btn variant="ghost" icon="download" onClick={handleExportExcel}>
          Export Excel
        </Btn>
        <Btn variant="ghost" icon="upload" onClick={() => setBulkOpen(true)}>
          Bulk upload
        </Btn>
        {canDelete && (
          <div className="relative">
            <Btn variant="ghost" icon="trash" onClick={() => setManageOpen((v) => !v)}>
              Delete leads
            </Btn>
            {manageOpen && (
              <div
                className="absolute right-0 z-30 mt-2 w-64 rounded-xl border border-[#E2ECE9] bg-white p-1.5 shadow-xl"
                onMouseLeave={() => setManageOpen(false)}
              >
                <button
                  onClick={() => {
                    setManageOpen(false);
                    setViewMode("table");
                    show("Tick the leads to delete, then click “Delete selected”");
                  }}
                  className="w-full rounded-lg px-3 py-2 text-left text-[13px] font-semibold text-brand-ink hover:bg-[#F3F7F6]"
                >
                  Select leads to delete…
                  <span className="block text-[11px] font-normal text-[#6b807b]">Opens table view with checkboxes</span>
                </button>
                <button
                  onClick={() => {
                    setManageOpen(false);
                    deleteAllTest();
                  }}
                  className="w-full rounded-lg px-3 py-2 text-left text-[13px] font-semibold text-brand-ink hover:bg-[#F3F7F6]"
                >
                  Remove all test leads ({testCount})
                </button>
                <button
                  onClick={() => {
                    setManageOpen(false);
                    deleteEverything();
                  }}
                  className="w-full rounded-lg px-3 py-2 text-left text-[13px] font-bold text-rose-700 hover:bg-rose-50"
                >
                  Delete ALL leads…
                  <span className="block text-[11px] font-normal text-rose-600/80">Requires typing DELETE</span>
                </button>
              </div>
            )}
          </div>
        )}
        <Btn variant="ghost" icon="plus" onClick={() => setStagesModalOpen(true)}>
          Add stage
        </Btn>
        <Btn icon="plus" onClick={() => setAdding(true)}>
          New lead
        </Btn>
      </PageHeader>

      {fresh.length > 0 && (
        <button
          onClick={clearFresh}
          className="mb-4 flex w-full items-center gap-2 rounded-xl border border-[#BFE6DC] bg-[#E9F6F2] px-4 py-2.5 text-left text-[13px] font-medium text-brand-deep"
        >
          <span className="h-2 w-2 animate-pulse rounded-full bg-brand-teal" />
          {fresh.length} new lead{fresh.length > 1 ? "s" : ""} just arrived — highlighted below. Dismiss
        </button>
      )}

      {/* Control Bar: Filters & View Switcher */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2ECE9] bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5">
          <SearchInput value={q} onChange={setQ} placeholder="Search name, phone, course, campaign…" />
          <select
            value={src}
            onChange={(e) => setSrc(e.target.value)}
            className="h-10 rounded-xl border border-[#E2ECE9] bg-[#F7FAF9] px-3 text-[13px] font-medium text-brand-ink outline-none focus:border-brand-teal"
            aria-label="Source"
          >
            {SOURCE_FILTERS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="h-10 rounded-xl border border-[#E2ECE9] bg-[#F7FAF9] px-3 text-[13px] font-medium text-brand-ink outline-none focus:border-brand-teal"
            aria-label="Location"
          >
            <option value="All">All locations</option>
            {ADMISSION_CENTRES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
            <option value="__none">Online / no centre</option>
          </select>
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="h-10 rounded-xl border border-[#E2ECE9] bg-[#F7FAF9] px-3 text-[13px] font-medium text-brand-ink outline-none focus:border-brand-teal"
            aria-label="Filter by lead stage"
          >
            <option value="All">All stages</option>
            {stages.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {/* Date Filter: All / Today / Week / Month / Custom Calendar */}
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E2ECE9] bg-[#F7FAF9] p-1">
            {(
              [
                { key: "all", label: "All dates" },
                { key: "today", label: "Today" },
                { key: "week", label: "Week" },
                { key: "month", label: "Month" },
                { key: "custom", label: "Custom" },
              ] as { key: DateRangeFilter; label: string }[]
            ).map((opt) => {
              const active = dateFilter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setDateFilter(opt.key);
                    if (opt.key === "custom") {
                      if (!customFrom) setCustomFrom(todayIst);
                      if (!customTo) setCustomTo(todayIst);
                    }
                  }}
                  className={`inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-[12px] font-semibold transition ${
                    active
                      ? "bg-brand-deep text-white shadow-xs"
                      : "text-[#41564f] hover:bg-white hover:text-brand-deep"
                  }`}
                >
                  {opt.key === "custom" && <Icon name="calendar" size={12} />}
                  {opt.label}
                </button>
              );
            })}
          </div>
          {dateFilter === "custom" && (
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#BFE6DC] bg-[#F4FBF9] px-2.5 py-1 text-[12px]">
              <input
                type="date"
                value={customFrom}
                max={customTo || todayIst}
                onChange={(e) => setCustomFrom(e.target.value)}
                aria-label="From date"
                className="h-8 rounded-lg border border-[#D0DFDB] bg-white px-2 text-[12px] font-medium text-brand-ink outline-none focus:border-brand-teal"
              />
              <span className="font-semibold text-[#5C716C]">to</span>
              <input
                type="date"
                value={customTo}
                min={customFrom || undefined}
                max={todayIst}
                onChange={(e) => setCustomTo(e.target.value)}
                aria-label="To date"
                className="h-8 rounded-lg border border-[#D0DFDB] bg-white px-2 text-[12px] font-medium text-brand-ink outline-none focus:border-brand-teal"
              />
            </div>
          )}
          {hiddenByFilters > 0 && (q || src !== "all" || locationFilter !== "All" || stageFilter !== "All" || dateFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                setSrc("all");
                setLocationFilter("All");
                setStageFilter("All");
                setDateFilter("all");
                setCustomFrom("");
                setCustomTo("");
              }}
              className="h-10 rounded-xl px-3 text-[12.5px] font-semibold text-brand-teal hover:underline"
            >
              {hiddenByFilters} hidden by filters · Clear
            </button>
          )}
        </div>

        {/* View Mode Switcher Pills */}
        <div className="flex items-center gap-1 rounded-xl bg-[#F0F5F4] p-1 border border-[#E2ECE9]">
          {(
            [
              { key: "kanban", label: "Kanban", icon: "clipboard" },
              { key: "table", label: "Table", icon: "more" },
              { key: "funnel", label: "Funnel", icon: "award" },
              { key: "list", label: "List", icon: "book" },
            ] as const
          ).map((v) => (
            <button
              key={v.key}
              onClick={() => setViewMode(v.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === v.key
                  ? "bg-[#054038] text-white shadow-sm"
                  : "text-[#41564f] hover:text-[#054038] hover:bg-white/60"
              }`}
            >
              <Icon name={v.icon as any} size={14} />
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {/* ───────────────── 1. KANBAN VIEW ───────────────── */}
      {viewMode === "kanban" && (
        <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:-mx-5 sm:px-5">
          <div
            className="grid gap-3.5"
            style={{
              gridTemplateColumns:
                visibleStages.length === 1
                  ? "minmax(320px, 520px)"
                  : `repeat(${visibleStages.length}, minmax(220px, 1fr))`,
              minWidth: visibleStages.length === 1 ? undefined : `${Math.max(1240, visibleStages.length * 232)}px`,
            }}
          >
            {visibleStages.map((stage) => {
              const theme = getStageTheme(stage);
              const overrideDir = colSortDir[stage];
              const effectiveDir = overrideDir ?? "desc";
              const colBase = shown.filter((l) => l.stage === stage);
              const col = overrideDir
                ? [...colBase].sort((a, b) =>
                    overrideDir === "desc"
                      ? (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)
                      : (Date.parse(a.createdAt) || 0) - (Date.parse(b.createdAt) || 0)
                  )
                : colBase;
              const val = col.reduce((a, l) => a + l.value, 0);

              return (
                <section
                  key={stage}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setOver(stage);
                  }}
                  onDragLeave={() => setOver((o) => (o === stage ? null : o))}
                  onDrop={() => drop(stage)}
                  className={`flex min-h-[560px] flex-col rounded-2xl border p-3 transition-all duration-200 shadow-sm ${
                    over === stage ? "border-brand-teal bg-[#E9F6F2] ring-2 ring-brand-teal/30 scale-[1.01]" : `${theme.colBorder} ${theme.colBg}`
                  }`}
                  aria-label={`${stage} column`}
                >
                  <header className="mb-3 flex items-center justify-between gap-1.5 border-b border-black/5 pb-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className={`h-3 w-3 shrink-0 rounded-full ${theme.dotBg}`} />
                      <span className={`truncate text-[13.5px] font-extrabold ${theme.headerText}`} title={stage}>
                        {stage}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleColSort(stage)}
                        title={
                          effectiveDir === "desc"
                            ? `Sorted newest first — click to sort ${stage} oldest first`
                            : `Sorted oldest first — click to sort ${stage} newest first`
                        }
                        aria-label={`Sort ${stage} ${effectiveDir === "desc" ? "oldest first" : "newest first"}`}
                        className={`flex h-6 w-6 items-center justify-center rounded-lg border border-black/10 bg-white/80 text-[#41564f] transition hover:border-brand-teal hover:bg-white hover:text-brand-deep ${
                          overrideDir ? "ring-1 ring-brand-teal/40 text-brand-deep" : ""
                        }`}
                      >
                        <Icon name={effectiveDir === "desc" ? "arrowDown" : "arrowUp"} size={12} />
                      </button>
                      <span className={`rounded-full ${theme.badgeBg} ${theme.badgeText} px-2.5 py-0.5 text-[11px] font-black`}>
                        {col.length}
                      </span>
                    </div>
                  </header>

                  {val > 0 && (
                    <div className="mb-3 rounded-xl bg-white/70 px-2.5 py-1.5 border border-black/5 flex items-center justify-between">
                      <span className="text-[10.5px] font-semibold text-[#5C716C]">Column Value</span>
                      <span className="text-[11.5px] font-bold text-brand-ink">{inr(val)}</span>
                    </div>
                  )}

                  <div className="space-y-2.5 flex-1">
                    {loading && stage === "Enquiry" && (
                      <p className="px-1 py-8 text-center text-[12px] text-[#93a5a0]">Loading pipeline…</p>
                    )}
                    {col.map((l) => (
                      <LeadCard
                        key={l.id}
                        l={l}
                        theme={theme}
                        isNew={fresh.includes(l.id)}
                        dragging={drag === l.id}
                        onDragStart={() => setDrag(l.id)}
                        onDragEnd={() => {
                          setDrag(null);
                          setOver(null);
                        }}
                        onOpen={() => setOpen(l.id)}
                        onCall={() => initiateCall(l)}
                        onDelete={canDelete ? () => handleDeleteLead(l) : undefined}
                      />
                    ))}
                    {!loading && !col.length && (
                      <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-black/10 bg-white/40">
                        <p className="text-[11.5px] font-medium text-[#93a5a0]">Drop lead here</p>
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}

      {/* ───────────────── 2. TABLE VIEW ───────────────── */}
      {viewMode === "table" && (
        <div className="rounded-2xl border border-[#E2ECE9] bg-white overflow-hidden shadow-sm">
          {canDelete && selectedShown.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#CFE3DD] bg-[#F2FAF7] px-4 py-2.5">
              <span className="text-[12.5px] font-bold text-brand-deep">
                {selectedShown.length} lead{selectedShown.length > 1 ? "s" : ""} selected
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <select
                    value={bulkCentreId}
                    onChange={(e) => setBulkCentreId(e.target.value)}
                    aria-label="Select centre to assign"
                    className="h-8 rounded-lg border border-[#CFE3DD] bg-white px-2.5 text-[12px] font-semibold text-brand-ink outline-none focus:border-brand-teal"
                  >
                    {ADMISSION_CENTRES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                    <option value="">Online / no centre</option>
                  </select>
                  <button
                    type="button"
                    disabled={assigningCentre}
                    onClick={() => void assignSelectedCentre()}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-deep px-3 text-[12px] font-bold text-white hover:opacity-90 disabled:opacity-50"
                  >
                    <Icon name="pin" size={13} />
                    {assigningCentre ? "Assigning…" : "Assign centre"}
                  </button>
                </div>
                <button onClick={() => setSelected(new Set())} className="rounded-lg px-3 py-1.5 text-[12px] font-semibold text-[#41564f] hover:bg-white">
                  Clear selection
                </button>
                <button
                  onClick={deleteSelected}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-[12px] font-bold text-white hover:bg-rose-700"
                >
                  <Icon name="trash" size={13} /> Delete selected
                </button>
              </div>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#EEF3F1] bg-[#F7FAF9] text-[12px] font-bold text-[#41564f]">
                  {canDelete && (
                    <th className="py-3 pl-4 w-8">
                      <input
                        type="checkbox"
                        aria-label="Select all shown leads"
                        checked={shown.length > 0 && selectedShown.length === shown.length}
                        onChange={(e) => setSelected(e.target.checked ? new Set(shown.map((l) => l.id)) : new Set())}
                      />
                    </th>
                  )}
                  <th className="py-3 px-4">Lead ID</th>
                  <th className="py-3 px-4">Name & Course</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Centre / Location</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4 text-right">Value (₹)</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F4F3]">
                {shown.map((l) => {
                  const theme = getStageTheme(l.stage);
                  return (
                    <tr key={l.id} className={`hover:bg-[#F9FBFB] transition ${selected.has(l.id) ? "bg-rose-50/50" : ""}`}>
                      {canDelete && (
                        <td className="py-3 pl-4">
                          <input
                            type="checkbox"
                            aria-label={`Select ${l.name}`}
                            checked={selected.has(l.id)}
                            onChange={() => toggleSelect(l.id)}
                          />
                        </td>
                      )}
                      <td className="py-3 px-4 font-mono text-[12px] text-[#5C716C]">
                        <div>{l.id}</div>
                        <div className="font-sans text-[10.5px] text-[#7B8E89]" title={`Received: ${formatLeadReceivedAt(l.createdAt, true)}`}>
                          {formatLeadReceivedAt(l.createdAt)}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-brand-ink hover:text-brand-teal cursor-pointer" onClick={() => setOpen(l.id)}>
                          {l.name}
                        </p>
                        <p className="text-[11px] text-[#6b807b] truncate max-w-[200px]">{l.location ? `📍 ${l.location} · ` : ""}{l.interest}</p>
                      </td>
                      <td className="py-3 px-4 text-[12px] text-[#41564f]">{l.phone}</td>
                      <td className="py-3 px-4">
                        <span className={`rounded-md px-2 py-0.5 text-[10.5px] font-semibold ${SRC_STYLE[l.sourceKey ?? "webhook"]}`}>
                          {l.source}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#41564f] font-medium">
                        {isAdmin ? (
                          <select
                            value={leadCentreId(l) || ""}
                            onChange={(e) => {
                              const cid = e.target.value;
                              const centre = ADMISSION_CENTRES.find((c) => c.id === cid);
                              const loc = centre ? centre.name : "";
                              patch(l.id, { centreId: cid, location: loc });
                              show(loc ? `${l.name} assigned to ${loc}` : `${l.name} moved to Online / no centre`);
                            }}
                            aria-label={`Assign centre for ${l.name}`}
                            className="max-w-[180px] rounded-lg border border-[#DCE8E4] bg-[#F7FAF9] px-2 py-1 text-[11.5px] font-semibold text-brand-ink outline-none focus:border-brand-teal cursor-pointer"
                          >
                            <option value="">Online / no centre</option>
                            {ADMISSION_CENTRES.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span>{l.location || "Online / Unassigned"}</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={l.stage}
                          onChange={(e) => {
                            const newStage = e.target.value as Stage;
                            patch(l.id, { stage: newStage });
                            show(stageToast(l, newStage));
                            if (newStage === "BMIT" && !l.extra?.["BMIT Test Date"]) {
                              setOpen(l.id);
                            }
                          }}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border ${theme.colBorder} ${theme.badgeBg} ${theme.badgeText} outline-none cursor-pointer`}
                        >
                          {stages.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        {l.extra?.["BMIT Test Date"] && (
                          <div className="mt-1 flex items-center gap-1 text-[10px] font-bold text-purple-800">
                            <span>📅 {l.extra["BMIT Test Date Formatted"] || l.extra["BMIT Test Date"]}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-brand-ink">{inr(l.value)}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => initiateCall(l)}
                            className="flex items-center gap-1 rounded-lg bg-[#E9F6F2] px-2.5 py-1 text-[11px] font-bold text-[#0E937E] hover:bg-[#0E937E] hover:text-white transition"
                            title="1-Click Cloud SIP Call"
                          >
                            <Icon name="phone" size={12} /> Call
                          </button>
                          <button
                            onClick={() => setOpen(l.id)}
                            className="rounded-lg bg-[#F0F5F4] px-2.5 py-1 text-[11px] font-bold text-[#054038] hover:bg-[#054038] hover:text-white transition"
                          >
                            View
                          </button>
                          {canDelete && (
                            <button
                              onClick={() => handleDeleteLead(l)}
                              className="flex items-center justify-center rounded-lg bg-[#FFF1F2] p-1.5 text-rose-600 hover:bg-rose-600 hover:text-white transition"
                              title="Delete lead"
                            >
                              <Icon name="trash" size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!shown.length && (
                  <tr>
                    <td colSpan={canDelete ? 9 : 8} className="py-10 text-center text-[13px] text-[#7B8E89]">
                      No leads found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ───────────────── 3. FUNNEL VIEW ───────────────── */}
      {viewMode === "funnel" && (
        <div className="space-y-6">
          {/* Conversion Funnel Visualization */}
          <div className="rounded-3xl border border-[#E2ECE9] bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-brand-ink mb-2">Admissions Pipeline Funnel</h3>
            <p className="text-xs text-[#6b807b] mb-6">Stage conversion rates and drop-off analytics across all active leads.</p>

            <div className="space-y-4 max-w-4xl mx-auto">
              {visibleStages.map((stage, idx) => {
                const theme = getStageTheme(stage);
                const stageLeads = shown.filter((l) => l.stage === stage);
                const prevStageCount = idx === 0 ? shown.length : shown.filter((l) => l.stage === visibleStages[idx - 1]).length;
                const conversionPct = idx === 0 ? 100 : prevStageCount > 0 ? Math.round((stageLeads.length / prevStageCount) * 100) : 0;
                const totalVal = stageLeads.reduce((a, l) => a + l.value, 0);
                const widthPct = Math.max(25, 100 - idx * 12);

                return (
                  <div key={stage} className="flex flex-col items-center">
                    <div
                      className={`w-full max-w-[${widthPct}%] rounded-2xl border ${theme.colBorder} p-4 transition shadow-sm`}
                      style={{ background: `linear-gradient(90deg, ${theme.barColor}15, #FFFFFF)` }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className={`flex h-8 w-8 items-center justify-center rounded-xl text-white font-bold text-xs ${theme.dotBg}`}>
                            {idx + 1}
                          </span>
                          <div>
                            <p className="text-sm font-extrabold text-brand-ink">{stage}</p>
                            <p className="text-[11px] text-[#6b807b]">
                              {stageLeads.length} leads ({conversionPct}% conversion)
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-bold text-brand-ink">{inr(totalVal)}</p>
                          <span className={`inline-block rounded-full ${theme.badgeBg} ${theme.badgeText} px-2 py-0.5 text-[10.5px] font-bold`}>
                            {stageLeads.length} People
                          </span>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.max(10, (stageLeads.length / (shown.length || 1)) * 100))}%`, backgroundColor: theme.barColor }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ───────────────── 4. LIST VIEW ───────────────── */}
      {viewMode === "list" && (
        <div className="space-y-4">
          {visibleStages.map((stage) => {
            const theme = getStageTheme(stage);
            const col = shown.filter((l) => l.stage === stage);
            const val = col.reduce((a, l) => a + l.value, 0);

            return (
              <div key={stage} className={`rounded-2xl border ${theme.colBorder} bg-white p-4 shadow-sm`}>
                <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <span className={`h-3.5 w-3.5 rounded-full ${theme.dotBg}`} />
                    <h4 className="text-sm font-black text-brand-ink">{stage}</h4>
                    <span className={`rounded-full ${theme.badgeBg} ${theme.badgeText} px-2.5 py-0.5 text-[11px] font-extrabold`}>
                      {col.length} leads
                    </span>
                  </div>
                  <span className="text-xs font-bold text-brand-ink">{inr(val)}</span>
                </div>

                <div className="divide-y divide-gray-100">
                  {col.map((l) => (
                    <div key={l.id} className="flex items-center justify-between py-2.5 hover:bg-[#F9FBFB] px-2 rounded-xl transition">
                      <div className="flex items-center gap-3">
                        <div className={`h-9 w-1 rounded-full ${theme.dotBg}`} />
                        <div>
                          <p className="text-xs font-bold text-brand-ink cursor-pointer hover:text-brand-teal" onClick={() => setOpen(l.id)}>
                            {l.name}
                          </p>
                          <p className="text-[11px] text-[#6b807b]">
                            {l.location ? `📍 ${l.location} • ` : ""}{l.interest} • {l.phone} • 🕒 {formatLeadReceivedAt(l.createdAt)}
                          </p>
                          {l.extra?.["BMIT Test Date"] && (
                            <p className="text-[10.5px] font-bold text-purple-700">
                              📅 BMIT Test: {l.extra["BMIT Test Date Formatted"] || l.extra["BMIT Test Date"]}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`rounded-md px-2 py-0.5 text-[10.5px] font-semibold ${SRC_STYLE[l.sourceKey ?? "webhook"]}`}>
                          {l.source}
                        </span>
                        <span className="text-xs font-bold text-brand-ink">{inr(l.value)}</span>
                        <button
                          onClick={() => initiateCall(l)}
                          className="flex items-center gap-1 rounded-lg bg-[#E9F6F2] px-2.5 py-1 text-[11px] font-bold text-[#0E937E] hover:bg-[#0E937E] hover:text-white transition"
                          title="1-Click Cloud SIP Call"
                        >
                          <Icon name="phone" size={12} /> Call
                        </button>
                        <button
                          onClick={() => setOpen(l.id)}
                          className="rounded-lg bg-[#F0F5F4] px-2.5 py-1 text-[11px] font-bold text-[#054038] hover:bg-[#054038] hover:text-white transition"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  ))}
                  {!col.length && <p className="py-4 text-center text-xs text-gray-400">No leads in this stage.</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Drawer & Modals */}
      <Drawer open={!!lead} title={lead ? lead.name : ""} onClose={() => setOpen(null)} wide>
        {lead && (
          <LeadDetail
            lead={lead}
            stages={stages}
            isAdmin={isAdmin}
            onPatch={(p) => patch(lead.id, p)}
            onAddStage={addStage}
            onToast={show}
            onCall={initiateCall}
            onDelete={canDelete ? () => handleDeleteLead(lead) : undefined}
          />
        )}
      </Drawer>

      {/* Floating 1-Click Call HUD */}
      {callingLead && (
        <CallHUD
          lead={callingLead}
          status={callStatus}
          duration={callDuration}
          channelLabel={callChannel}
          onEndCall={endCall}
        />
      )}

      <NewLead
        open={adding}
        onClose={() => setAdding(false)}
        onCreate={async (b) => {
          const r = await create(b);
          setAdding(false);
          if (r.error) {
            show(r.error);
            return;
          }
          if (r.hidden) {
            show(`${b.name} already exists as ${r.lead?.id} in ${r.lead?.location || "another centre"} — ask an admin to move it`);
            return;
          }
          // Make sure the lead is visible: clear any filter that would hide it, then open it.
          setQ("");
          setSrc("all");
          setLocationFilter("All");
          setStageFilter("All");
          setDateFilter("all");
          if (r.lead?.id) setOpen(r.lead.id);
          show(
            r.result === "duplicate"
              ? `${b.name} already exists (same phone) — enquiry added to the existing lead's timeline`
              : `${b.name} added to Enquiry${r.lead?.location ? ` · ${r.lead.location}` : ""}`
          );
        }}
      />

      <BulkUploadLeadsModal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        onSuccess={async (summary) => {
          setBulkOpen(false);
          show(summary);
          await reload();
        }}
      />

      <ManageStagesModal
        open={stagesModalOpen}
        onClose={() => setStagesModalOpen(false)}
        stages={stages}
        customStages={customStages}
        leads={leads}
        onAddStage={addStage}
        onRemoveStage={removeStage}
        onToast={show}
      />

      <Toast msg={toast} />
    </AdminShell>
  );
}

const SRC_STYLE: Record<string, string> = {
  meta: "bg-[#EEF2FF] text-[#3B4CB8]",
  google: "bg-[#FEF3E2] text-[#9A5B00]",
  whatsapp: "bg-[#E7F7EC] text-[#1C7A3E]",
  website: "bg-[#E3F4F0] text-brand-deep",
  webhook: "bg-[#F1F5F4] text-[#41564f]",
};

function LeadCard({
  l,
  theme,
  isNew,
  dragging,
  onDragStart,
  onDragEnd,
  onOpen,
  onCall,
  onDelete,
}: {
  l: CrmLead;
  theme: StageTheme;
  isNew: boolean;
  dragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onOpen: () => void;
  onCall: () => void;
  onDelete?: () => void;
}) {
  return (
    <article
      draggable
      onDragStart={(e) => {
        try {
          e.dataTransfer.setData("text/plain", l.id);
        } catch {}
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      onClick={onOpen}
      onKeyDown={(e) => e.key === "Enter" && onOpen()}
      tabIndex={0}
      className={`cursor-pointer rounded-xl border border-[#E6EEEB] border-l-4 ${theme.cardBorderLeft} bg-white p-3 shadow-[0_2px_4px_rgba(5,64,56,.05)] transition hover:-translate-y-0.5 hover:shadow-md active:cursor-grabbing ${
        dragging ? "opacity-50" : ""
      } ${isNew ? "ring-2 ring-brand-teal" : l.slaBreached ? "border-r-[#F2C9B6] border-r-2" : ""}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13px] font-extrabold leading-snug text-brand-ink">{l.name}</p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCall();
            }}
            title={`1-Click Call ${l.name}`}
            className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#E9F6F2] text-[#0E937E] hover:bg-[#0E937E] hover:text-white transition"
          >
            <Icon name="phone" size={12} />
          </button>
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              title={`Delete ${l.name}`}
              className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#FFF1F2] text-rose-600 hover:bg-rose-600 hover:text-white transition"
            >
              <Icon name="trash" size={12} />
            </button>
          )}
          {l.slaBreached && (
            <span title="No follow-up within SLA" className="text-[#A9471F]">
              <Icon name="alert" size={15} />
            </span>
          )}
        </div>
      </div>
      <p className="mt-0.5 line-clamp-2 text-[11.5px] text-[#5C716C]">{l.interest}</p>
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span className={`rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold ${SRC_STYLE[l.sourceKey ?? "webhook"]}`}>
          {l.source}
        </span>
        {l.location && (
          <span className="rounded-md bg-[#E0F2FE] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#0369A1] border border-[#BAE6FD]/70">
            📍 {l.location}
          </span>
        )}
        {l.extra?.["BMIT Test Date"] && (
          <span className="rounded-md bg-purple-100 text-purple-900 border border-purple-200 px-1.5 py-0.5 text-[10.5px] font-bold flex items-center gap-1 shadow-xs" title={`BMIT Test: ${l.extra["BMIT Test Date Formatted"] || l.extra["BMIT Test Date"]}`}>
            <Icon name="calendar" size={11} className="text-purple-700" />
            <span>BMIT: {l.extra["BMIT Test Date Formatted"] || l.extra["BMIT Test Date"]}</span>
          </span>
        )}
        {(l.stage === "Application" || l.stage === "Admitted") && (
          <Link
            href="/admin/enrolments"
            onClick={(e) => e.stopPropagation()}
            className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10.5px] font-bold text-emerald-800 border border-emerald-200 hover:bg-emerald-700 hover:text-white transition"
          >
            {l.stage === "Admitted" ? "✓ Enrolled in Students →" : "Fee pending · Collect →"}
          </Link>
        )}
        {l.isTest && <span className="rounded-md bg-[#FFF6E0] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#8A5A00]">Test</span>}
        {l.value > 0 && <span className="text-[11px] font-bold text-brand-ink">{inr(l.value)}</span>}
      </div>
      <div className="mt-2 flex items-center justify-end gap-2 text-[10.5px] text-[#7B8E89] border-t border-gray-100 pt-1.5">
        <span className="inline-flex items-center gap-1 shrink-0 font-medium text-[#5C716C]" title={`Received: ${formatLeadReceivedAt(l.createdAt, true)}`}>
          <Icon name="clock" size={11} className="text-[#8AA39C]" />
          {formatLeadReceivedAt(l.createdAt)}
        </span>
      </div>
    </article>
  );
}

function getIsoDateOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getNextDayOfWeek(dayOfWeek: number): string {
  const d = new Date();
  const currentDay = d.getDay();
  let diff = dayOfWeek - currentDay;
  if (diff <= 0) diff += 7;
  d.setDate(d.getDate() + diff);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatFriendlyDate(dateStr?: string): string {
  if (!dateStr) return "";
  try {
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      return d.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    }
  } catch {}
  return dateStr;
}

function BmitScheduleModal({
  open,
  lead,
  onClose,
  onSchedule,
  onClear,
}: {
  open: boolean;
  lead: CrmLead;
  onClose: () => void;
  onSchedule: (data: {
    testDate: string;
    testSlot: string;
    testCentre: string;
    testEvaluator: string;
    testNotes?: string;
  }) => void;
  onClear?: () => void;
}) {
  const tomorrow = getIsoDateOffset(1);
  const today = getIsoDateOffset(0);
  const sat = getNextDayOfWeek(6);
  const sun = getNextDayOfWeek(0);

  const [date, setDate] = useState(lead.extra?.["BMIT Test Date"] || tomorrow);
  const [slot, setSlot] = useState(lead.extra?.["BMIT Test Slot"] || "10:00 AM - 11:30 AM");
  const [centre, setCentre] = useState(lead.extra?.["BMIT Location"] || lead.location || ADMISSION_CENTRES[0]?.name || "Moolakulam, Puducherry");
  const [evaluator, setEvaluator] = useState(lead.extra?.["BMIT Evaluator"] || lead.owner || AGENTS[0]);
  const [notes, setNotes] = useState(lead.extra?.["BMIT Notes"] || "");
  const [customSlot, setCustomSlot] = useState("");
  const [isCustomSlot, setIsCustomSlot] = useState(false);

  useEffect(() => {
    if (open) {
      setDate(lead.extra?.["BMIT Test Date"] || tomorrow);
      const existingSlot = lead.extra?.["BMIT Test Slot"] || "10:00 AM - 11:30 AM";
      const presetSlots = [
        "10:00 AM - 11:30 AM",
        "11:30 AM - 01:00 PM",
        "02:00 PM - 03:30 PM",
        "04:00 PM - 05:30 PM",
      ];
      if (presetSlots.includes(existingSlot)) {
        setSlot(existingSlot);
        setIsCustomSlot(false);
      } else {
        setIsCustomSlot(true);
        setCustomSlot(existingSlot);
      }
      setCentre(lead.extra?.["BMIT Location"] || lead.location || ADMISSION_CENTRES[0]?.name || "Moolakulam, Puducherry");
      setEvaluator(lead.extra?.["BMIT Evaluator"] || lead.owner || AGENTS[0]);
      setNotes(lead.extra?.["BMIT Notes"] || "");
    }
  }, [open, lead, tomorrow]);

  const existingDate = lead.extra?.["BMIT Test Date"];
  const isReschedule = Boolean(existingDate);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return;
    const finalSlot = isCustomSlot ? (customSlot.trim() || slot) : slot;
    onSchedule({
      testDate: date,
      testSlot: finalSlot,
      testCentre: centre,
      testEvaluator: evaluator,
      testNotes: notes.trim() || undefined,
    });
  };

  const friendlySelectedDate = formatFriendlyDate(date);

  return (
    <Modal open={open} title={isReschedule ? "Reschedule BMIT Assessment Test" : "Schedule BMIT Assessment Test"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Lead summary card */}
        <div className="rounded-xl border border-purple-100 bg-[#FAF7FD] p-3 text-xs flex items-center justify-between">
          <div>
            <p className="font-extrabold text-brand-ink">{lead.name}</p>
            <p className="text-[#697E78]">{lead.phone} • {lead.interest || "General enquiry"}</p>
          </div>
          <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-900 border border-purple-200">
            BMIT Diagnostic
          </span>
        </div>

        {/* Date Selection */}
        <div>
          <label className="block mb-1 text-[12px] font-bold text-[#324540]">
            1. Select Test Date <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {[
              { label: "Today", val: today },
              { label: "Tomorrow", val: tomorrow },
              { label: "This Saturday", val: sat },
              { label: "This Sunday", val: sun },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setDate(p.val)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  date === p.val
                    ? "bg-purple-700 text-white font-bold shadow-xs"
                    : "border border-purple-200 bg-purple-50 text-purple-900 hover:bg-purple-100"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <input
              type="date"
              required
              min={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#D0DFDB] bg-white px-3.5 text-sm font-semibold text-brand-ink outline-none transition focus:border-purple-600 focus:ring-1 focus:ring-purple-600 cursor-pointer"
            />
          </div>

          {friendlySelectedDate && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[11.5px] font-semibold text-purple-800">
              <Icon name="calendar" size={13} className="text-purple-600" />
              <span>Selected: <strong>{friendlySelectedDate}</strong></span>
            </p>
          )}
        </div>

        {/* Time Slot Selection */}
        <div>
          <label className="block mb-1 text-[12px] font-bold text-[#324540]">
            2. Assessment Time Slot <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-1.5 mb-2">
            {[
              { label: "10:00 AM - 11:30 AM", time: "Morning" },
              { label: "11:30 AM - 01:00 PM", time: "Midday" },
              { label: "02:00 PM - 03:30 PM", time: "Afternoon" },
              { label: "04:00 PM - 05:30 PM", time: "Evening" },
            ].map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  setSlot(s.label);
                  setIsCustomSlot(false);
                }}
                className={`rounded-xl border p-2 text-left transition ${
                  !isCustomSlot && slot === s.label
                    ? "border-purple-600 bg-purple-50 ring-1 ring-purple-600 shadow-xs"
                    : "border-gray-200 bg-white hover:border-purple-300"
                }`}
              >
                <div className="text-[11.5px] font-bold text-brand-ink">{s.label}</div>
                <div className="text-[10px] text-[#7B8E89]">{s.time}</div>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCustomSlot(!isCustomSlot)}
              className="text-[11px] font-semibold text-purple-700 underline hover:text-purple-900"
            >
              {isCustomSlot ? "Pick from preset slots" : "+ Custom slot / time"}
            </button>
          </div>

          {isCustomSlot && (
            <div className="mt-2">
              <input
                type="text"
                placeholder="e.g. 03:00 PM - 04:30 PM"
                value={customSlot}
                onChange={(e) => setCustomSlot(e.target.value)}
                className={inputCls}
              />
            </div>
          )}
        </div>

        {/* Centre / Location Selection */}
        <div>
          <label className="block mb-1 text-[12px] font-bold text-[#324540]">
            3. Test Centre / Campus
          </label>
          <select
            value={centre}
            onChange={(e) => setCentre(e.target.value)}
            className={inputCls}
          >
            {ADMISSION_CENTRES.map((c) => (
              <option key={c.id} value={c.name}>
                📍 {c.name} ({c.city})
              </option>
            ))}
            <option value="Online Assessment (Google Meet / Video Call)">
              🌐 Online Assessment (Google Meet / Video Call)
            </option>
          </select>
        </div>

        {/* Evaluator Selection */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block mb-1 text-[12px] font-bold text-[#324540]">
              Assigned Evaluator
            </label>
            <select
              value={evaluator}
              onChange={(e) => setEvaluator(e.target.value)}
              className={inputCls}
            >
              {AGENTS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block mb-1 text-[12px] font-bold text-[#324540]">
              Candidate Grade / Notes
            </label>
            <input
              type="text"
              placeholder="e.g. Grade 4, Math assessment"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-2">
          {isReschedule && onClear ? (
            <button
              type="button"
              onClick={onClear}
              className="text-xs font-semibold text-rose-600 hover:text-rose-800 transition"
            >
              Cancel appointment
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-bold text-[#5C716C] hover:bg-gray-50 transition"
            >
              Close
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-purple-700 px-4 py-2 text-xs font-bold text-white hover:bg-purple-800 transition shadow-sm"
            >
              <Icon name="calendar" size={14} />
              {isReschedule ? "Update BMIT Schedule" : "Confirm & Schedule BMIT"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

function LeadDetail({
  lead,
  stages,
  isAdmin,
  onPatch,
  onAddStage,
  onToast,
  onCall,
  onDelete,
}: {
  lead: CrmLead;
  stages: Stage[];
  isAdmin: boolean;
  onPatch: (p: { stage?: Stage; owner?: string; centreId?: string; location?: string; value?: number; activity?: string; extra?: Record<string, any> }) => void;
  onAddStage: (name: string) => Promise<{ ok: boolean; stage?: string; error?: string }>;
  onToast: (m: string) => void;
  onCall: (l: { id: string; name: string; phone: string }, channelOverride?: string) => void;
  onDelete?: () => void;
}) {
  const [selectedRoute, setSelectedRoute] = useState("auto");
  const [note, setNote] = useState("");
  const [bmitModalOpen, setBmitModalOpen] = useState(false);
  const [addingStage, setAddingStage] = useState(false);
  const [newStageName, setNewStageName] = useState("");
  const [savingStage, setSavingStage] = useState(false);
  const [stageErr, setStageErr] = useState("");

  const handleQuickAddStage = async () => {
    const trimmed = newStageName.trim();
    if (!trimmed) {
      setStageErr("Enter a stage name");
      return;
    }
    setSavingStage(true);
    setStageErr("");
    const res = await onAddStage(trimmed);
    setSavingStage(false);
    if (!res.ok || !res.stage) {
      setStageErr(res.error || "Could not add stage");
      return;
    }
    setNewStageName("");
    setAddingStage(false);
    onPatch({ stage: res.stage });
    onToast(`Added stage "${res.stage}" and moved ${lead.name}`);
  };

  const act = (what: string) => {
    onPatch({ activity: what });
    onToast(what);
  };
  const wa = lead.phone ? lead.phone.replace(/\D/g, "") : "";
  const timeline = Array.isArray(lead.timeline) ? lead.timeline : [];
  const extraEntries = Object.entries(lead.extra ?? {}).map(([k, v]) => [
    k.replace(/_/g, " "),
    typeof v === "object" ? JSON.stringify(v) : String(v ?? "—"),
  ]);

  const bmitDate = lead.extra?.["BMIT Test Date"];
  const bmitDateFormatted = lead.extra?.["BMIT Test Date Formatted"] || formatFriendlyDate(bmitDate);
  const bmitSlot = lead.extra?.["BMIT Test Slot"] || "10:00 AM - 11:30 AM";
  const bmitCentre = lead.extra?.["BMIT Location"] || lead.location || "Q-School Centre";
  const isBmitScheduled = Boolean(bmitDate);

  const handleScheduleBmit = (data: {
    testDate: string;
    testSlot: string;
    testCentre: string;
    testEvaluator: string;
    testNotes?: string;
  }) => {
    const formatted = formatFriendlyDate(data.testDate);
    const actMsg = `📅 BMIT Assessment Test scheduled for ${formatted} (${data.testSlot}) at ${data.testCentre}`;
    onPatch({
      stage: "BMIT",
      activity: actMsg,
      extra: {
        "BMIT Test Date": data.testDate,
        "BMIT Test Date Formatted": formatted,
        "BMIT Test Slot": data.testSlot,
        "BMIT Location": data.testCentre,
        "BMIT Evaluator": data.testEvaluator,
        ...(data.testNotes ? { "BMIT Notes": data.testNotes } : {}),
      },
    });
    onToast(`BMIT Test scheduled for ${lead.name} on ${formatted}`);
    setBmitModalOpen(false);
  };

  const handleClearBmit = () => {
    onPatch({
      activity: `BMIT Assessment appointment cancelled for ${lead.name}`,
      extra: {
        "BMIT Test Date": "",
        "BMIT Test Date Formatted": "",
        "BMIT Test Slot": "",
        "BMIT Location": "",
        "BMIT Evaluator": "",
        "BMIT Notes": "",
      },
    });
    onToast(`BMIT schedule cleared for ${lead.name}`);
    setBmitModalOpen(false);
  };

  return (
    <div className="space-y-5 text-[13px]">
      <div className="flex flex-wrap gap-2">
        <StatusBadge tone="info">{lead.stage || "Enquiry"}</StatusBadge>
        {(lead.stage === "Application" || lead.stage === "Admitted") && (
          <Link
            href="/admin/enrolments"
            className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11.5px] font-bold text-emerald-800 hover:bg-emerald-700 hover:text-white transition"
          >
            {lead.stage === "Admitted" ? "✓ View in Students & Collect Fee →" : "Fee pending · Collect in Students →"}
          </Link>
        )}
        {lead.slaBreached && <StatusBadge tone="serious">SLA breached</StatusBadge>}
        {lead.isTest && <StatusBadge tone="warning">Test lead</StatusBadge>}
      </div>

      {/* Active BMIT Test Appointment Card */}
      {isBmitScheduled ? (
        <div className="rounded-2xl border border-purple-200 bg-gradient-to-br from-[#FAF5FF] to-[#F3E8FF] p-3.5 shadow-sm space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-700 text-white shadow-sm">
                <Icon name="calendar" size={16} />
              </span>
              <div>
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-purple-700">
                  BMIT Assessment Test
                </span>
                <h4 className="text-[13.5px] font-black text-purple-950">
                  {bmitDateFormatted}
                </h4>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setBmitModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-purple-300 bg-white px-2.5 py-1 text-[11px] font-bold text-purple-700 hover:bg-purple-50 transition shadow-xs"
            >
              <Icon name="edit" size={12} /> Reschedule
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11.5px] border-t border-purple-200/60 pt-2 text-purple-900">
            <div>
              <span className="text-purple-600 font-medium">Slot: </span>
              <span className="font-bold">{bmitSlot}</span>
            </div>
            <div>
              <span className="text-purple-600 font-medium">Centre: </span>
              <span className="font-bold truncate">{bmitCentre}</span>
            </div>
            {lead.extra?.["BMIT Evaluator"] && (
              <div className="col-span-2">
                <span className="text-purple-600 font-medium">Evaluator: </span>
                <span className="font-bold">{lead.extra["BMIT Evaluator"]}</span>
              </div>
            )}
            {lead.extra?.["BMIT Notes"] && (
              <div className="col-span-2 text-purple-800 italic">
                Note: {lead.extra["BMIT Notes"]}
              </div>
            )}
          </div>
        </div>
      ) : lead.stage === "BMIT" ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-amber-700 font-bold text-xs">⚠️ Stage is BMIT, but test date is not set yet.</span>
          </div>
          <button
            type="button"
            onClick={() => setBmitModalOpen(true)}
            className="inline-flex items-center gap-1 rounded-lg bg-purple-700 px-2.5 py-1 text-[11.5px] font-bold text-white hover:bg-purple-800 transition shadow-xs"
          >
            <Icon name="calendar" size={13} /> Select Date
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left column: Lead Information, Stage/Owner & Quick Actions */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-[#E2ECE9] bg-[#FAFDFC] p-4">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
              {[
                ["Phone", lead.phone || "—"],
                ["Email", lead.email || "—"],
                ["Received", formatLeadReceivedAt(lead.createdAt, true)],
                ["Location / Branch", lead.location || "—"],
                ["Source", lead.source || "Walk-in"],
                ["Interested in", lead.interest || "General enquiry"],
                ["Campaign", lead.campaign || "—"],
                ["Form", lead.formName || "—"],
                ...extraEntries,
                ["Lead ID", lead.id],
              ].map(([k, v]) => (
                <div key={k} className="min-w-0">
                  <dt className="text-[11px] font-medium capitalize text-[#7B8E89]">{k}</dt>
                  <dd className="break-words text-[13px] font-medium text-brand-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className={`grid gap-3 ${isAdmin ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-[#41564f]">Stage</span>
                <button
                  type="button"
                  onClick={() => {
                    setAddingStage((v) => !v);
                    setStageErr("");
                  }}
                  className="inline-flex items-center gap-1 rounded-md bg-[#E9F6F2] px-2 py-0.5 text-[11px] font-bold text-brand-deep hover:bg-brand-teal hover:text-white transition"
                  title="Add a new lead stage"
                >
                  <Icon name="plus" size={11} />
                  {addingStage ? "Close" : "Add stage"}
                </button>
              </div>
              <select
                className={inputCls}
                value={lead.stage}
                onChange={(e) => {
                  const nextStage = e.target.value as Stage;
                  onPatch({ stage: nextStage });
                  onToast(stageToast(lead, nextStage));
                  if (nextStage === "BMIT" && !lead.extra?.["BMIT Test Date"]) {
                    setBmitModalOpen(true);
                  }
                }}
              >
                {[...stages, ...(stages.includes(lead.stage) ? [] : [lead.stage])].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            {isAdmin && (
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[#41564f]">Assign Centre</span>
                </div>
                <select
                  className={inputCls}
                  value={leadCentreId(lead) || ""}
                  onChange={(e) => {
                    const cid = e.target.value;
                    const centre = ADMISSION_CENTRES.find((c) => c.id === cid);
                    const loc = centre ? centre.name : "";
                    onPatch({ centreId: cid, location: loc });
                    onToast(loc ? `${lead.name} assigned to ${loc}` : `${lead.name} set to Online / no centre`);
                  }}
                >
                  <option value="">Online / no centre</option>
                  {ADMISSION_CENTRES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          {addingStage && (
            <div className="rounded-xl border border-[#BFE6DC] bg-[#F4FBF9] p-3 space-y-2">
              <p className="text-[11.5px] font-bold text-brand-deep">New Lead Stage</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={40}
                  value={newStageName}
                  onChange={(e) => {
                    setNewStageName(e.target.value);
                    setStageErr("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void handleQuickAddStage();
                    }
                  }}
                  placeholder="e.g. Follow-up, Hot Lead, Trial Booked…"
                  className="h-9 flex-1 rounded-lg border border-[#D0DFDB] bg-white px-3 text-[12.5px] text-brand-ink outline-none focus:border-brand-teal"
                  autoFocus
                />
                <button
                  type="button"
                  disabled={savingStage || !newStageName.trim()}
                  onClick={() => void handleQuickAddStage()}
                  className="inline-flex h-9 items-center gap-1 rounded-lg bg-brand-deep px-3 text-[12px] font-bold text-white hover:opacity-90 disabled:opacity-50"
                >
                  {savingStage ? "Adding…" : "Add"}
                </button>
              </div>
              {stageErr && <p className="text-[11px] font-semibold text-rose-600">{stageErr}</p>}
            </div>
          )}

          {/* 1-Click Call with Failover & Channel Selector (Outbound Route selector is admin-only) */}
          <div className="rounded-2xl border border-[#D9E6E2] bg-[#F7FAF9] p-3.5 space-y-3">
            {isAdmin && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11.5px] font-bold text-[#41564f] flex items-center gap-1.5 shrink-0">
                  <Icon name="phone" size={13} className="text-[#0E937E]" /> Outbound Route:
                </span>
                <select
                  value={selectedRoute}
                  onChange={(e) => setSelectedRoute(e.target.value)}
                  className="min-w-0 flex-1 max-w-full rounded-lg border border-[#D0DFDB] bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-brand-ink focus:border-[#0E937E] focus:outline-none cursor-pointer"
                >
                  <option value="auto">⚡ Auto Failover (SIP ➔ Android ➔ Dongle)</option>
                  <option value="sip">Option 1: Cloud SIP Trunk (Primary)</option>
                  <option value="android_gateway">Option 2: Android Phone Gateway (Wi-Fi SIM)</option>
                  <option value="usb_dongle">Option 4: 4G USB Dongle Modem</option>
                </select>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const route = isAdmin && selectedRoute !== "auto" ? selectedRoute : undefined;
                  onCall(lead, route);
                  act(`1-Click Call originated to ${lead.name} via ${route ?? "Auto-Failover"}`);
                }}
                className="col-span-1 inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-brand-teal bg-[#E9F6F2] px-2 text-[12.5px] font-bold text-[#054038] hover:bg-brand-teal hover:text-white transition shadow-sm"
              >
                <Icon name="phone" size={15} /> 1-Click Call
              </button>
              <a
                href={`https://wa.me/${wa}`}
                target="_blank"
                rel="noreferrer"
                onClick={() => act("WhatsApp chat opened")}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#D9E6E2] bg-white text-[12.5px] font-semibold text-brand-deep hover:border-brand-teal transition"
              >
                <Icon name="message" size={15} /> WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setBmitModalOpen(true)}
                className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border text-[12.5px] font-bold transition shadow-sm ${
                  isBmitScheduled
                    ? "border-purple-600 bg-purple-600 text-white hover:bg-purple-700"
                    : "border-purple-200 bg-purple-50 text-purple-800 hover:bg-purple-100"
                }`}
                title="Schedule or select BMIT assessment test date"
              >
                <Icon name="calendar" size={15} />
                <span>{isBmitScheduled ? "BMIT 📅" : "BMIT"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right column: WhatsApp Chat, Activity Timeline & Notes */}
        <div className="space-y-4 lg:col-span-5">
          <WaChat phone={lead.phone} name={lead.name} leadId={lead.id} onSent={onToast} />
          <div>
            <p className="mb-2 text-[12px] font-semibold text-[#41564f]">Activity</p>
            <ol className="relative max-h-[260px] space-y-3 overflow-y-auto border-l border-[#D7E6E1] pl-4 pr-1">
              {[...timeline].reverse().map((t, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-brand-teal" />
                  <p className="text-brand-ink">{t?.what || "Activity updated"}</p>
                  <p className="text-[11px] text-[#7B8E89]">{t?.when || "Recently"}</p>
                </li>
              ))}
              {timeline.length === 0 && (
                <li className="relative">
                  <p className="text-[11.5px] text-[#7B8E89]">No activity recorded yet.</p>
                </li>
              )}
            </ol>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!note.trim()) return;
              act(`Note: ${note.trim()}`);
              setNote("");
            }}
            className="flex gap-2"
          >
            <input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note…" />
            <Btn type="submit">Add</Btn>
          </form>
        </div>
      </div>

      {onDelete && (
        <div className="border-t border-[#E6EEEB] pt-3 flex justify-end">
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-600 hover:text-white transition"
          >
            <Icon name="trash" size={13} /> Delete lead
          </button>
        </div>
      )}

      {/* Date Picker Modal for BMIT Test */}
      <BmitScheduleModal
        open={bmitModalOpen}
        lead={lead}
        onClose={() => setBmitModalOpen(false)}
        onSchedule={handleScheduleBmit}
        onClear={isBmitScheduled ? handleClearBmit : undefined}
      />
    </div>
  );
}

function ManageStagesModal({
  open,
  onClose,
  stages,
  customStages,
  leads,
  onAddStage,
  onRemoveStage,
  onToast,
}: {
  open: boolean;
  onClose: () => void;
  stages: Stage[];
  customStages: string[];
  leads: CrmLead[];
  onAddStage: (name: string) => Promise<{ ok: boolean; stage?: string; error?: string }>;
  onRemoveStage: (name: string) => Promise<{ ok: boolean; error?: string }>;
  onToast: (m: string) => void;
}) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [err, setErr] = useState("");

  const customSet = new Set(customStages);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setErr("Please enter a stage name");
      return;
    }
    setBusy(true);
    setErr("");
    const res = await onAddStage(trimmed);
    setBusy(false);
    if (!res.ok) {
      setErr(res.error || "Could not add stage");
      return;
    }
    setName("");
    onToast(`Lead stage "${res.stage}" added`);
  };

  const handleRemove = async (stageName: string) => {
    setRemoving(stageName);
    setErr("");
    const res = await onRemoveStage(stageName);
    setRemoving(null);
    if (!res.ok) {
      setErr(res.error || "Could not remove stage");
      return;
    }
    onToast(`Lead stage "${stageName}" removed`);
  };

  return (
    <Modal open={open} title="Lead Stages" onClose={onClose}>
      <div className="space-y-4">
        <form onSubmit={handleAdd} className="space-y-2">
          <Field label="Add a new lead stage">
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={40}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErr("");
                }}
                placeholder="e.g. Follow-up, Hot Lead, Visit Scheduled…"
                className={inputCls}
              />
              <Btn type="submit" icon="plus" disabled={busy || !name.trim()}>
                {busy ? "Adding…" : "Add"}
              </Btn>
            </div>
          </Field>
          {err && <p className="text-[12px] font-semibold text-rose-600">{err}</p>}
        </form>

        <div>
          <p className="mb-2 text-[12px] font-semibold text-[#41564f]">Active Pipeline Stages ({stages.length})</p>
          <ul className="divide-y divide-[#EEF3F1] rounded-xl border border-[#E2ECE9] bg-[#FAFDFC]">
            {stages.map((s) => {
              const theme = getStageTheme(s);
              const count = leads.filter((l) => l.stage === s).length;
              const isCustom = customSet.has(s);
              return (
                <li key={s} className="flex items-center justify-between gap-2 px-3 py-2.5 text-[13px]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${theme.dotBg}`} />
                    <span className="truncate font-semibold text-brand-ink">{s}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${isCustom ? "bg-teal-50 text-teal-800 border border-teal-200" : "bg-[#EEF3F1] text-[#5C716C]"}`}>
                      {isCustom ? "Custom" : "Default"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11.5px] text-[#6b807b]">
                      {count} lead{count === 1 ? "" : "s"}
                    </span>
                    {isCustom && (
                      <button
                        type="button"
                        disabled={removing === s}
                        onClick={() => void handleRemove(s)}
                        className="rounded-lg p-1 text-rose-600 hover:bg-rose-50 disabled:opacity-40 transition"
                        title={count > 0 ? "Move leads out of this stage before removing" : `Remove "${s}"`}
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-[11px] text-[#7B8E89]">
            Custom stages appear immediately in the Stage dropdown, Kanban board, Table, Funnel, and List views for all team members.
          </p>
        </div>

        <div className="flex justify-end pt-1">
          <Btn variant="ghost" onClick={onClose}>
            Done
          </Btn>
        </div>
      </div>
    </Modal>
  );
}

function NewLead({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (b: { name: string; phone: string; interest: string; source: string; owner?: string; value?: number; location?: string; centreId?: string }) => void;
}) {
  const [f, setF] = useState({ name: "", phone: "", interest: "", source: "Walk-in", location: ADMISSION_CENTRES[0].name, centreId: ADMISSION_CENTRES[0].id });
  return (
    <Modal open={open} title="New lead" onClose={onClose}>
      <form
        className="grid grid-cols-2 gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!f.name.trim() || !f.phone.trim()) return;
          onCreate({ ...f, interest: f.interest || "General enquiry", value: 0 });
          setF({ name: "", phone: "", interest: "", source: "Walk-in", location: ADMISSION_CENTRES[0].name, centreId: ADMISSION_CENTRES[0].id });
        }}
      >
        <div className="col-span-2">
          <Field label="Name">
            <input required className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          </Field>
        </div>
        <Field label="Phone">
          <input required className={inputCls} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="+91" />
        </Field>
        <Field label="Source">
          <select className={inputCls} value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })}>
            {["Walk-in", "Phone call", "Referral", "Event", "School visit"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <div className="col-span-2">
          <Field label="Location / Centre">
            <select
              className={inputCls}
              value={f.location}
              onChange={(e) => {
                const c = ADMISSION_CENTRES.find((x) => x.name === e.target.value);
                setF({ ...f, location: e.target.value, centreId: c?.id || "" });
              }}
            >
              {ADMISSION_CENTRES.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="col-span-2">
          <Field label="Interested in">
            <input className={inputCls} value={f.interest} onChange={(e) => setF({ ...f, interest: e.target.value })} placeholder="Course / workshop" />
          </Field>
        </div>
        <div className="col-span-2 flex justify-end gap-2 pt-1">
          <Btn variant="ghost" onClick={onClose}>
            Cancel
          </Btn>
          <Btn type="submit" icon="check">
            Add lead
          </Btn>
        </div>
      </form>
    </Modal>
  );
}

function BulkUploadLeadsModal({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: (summary: string) => void;
}) {
  const [csvText, setCsvText] = useState("");
  const [fileName, setFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sampleTemplate = () => {
    const csv = "Name,Phone,Email,Source,Interest,Location,Owner,Stage,Value\n";
    downloadCsvFile("leads_import_template.csv", csv);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setError(null);
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = String(evt.target?.result || "");
      setCsvText(text);
    };
    reader.onerror = () => setError("Failed to read file.");
    reader.readAsText(file);
  };

  // Parse rows
  const parsedRecords = parseCsvRows(csvText);
  const leadRows = parsedRecords.map((r) => ({
    name: r.name || r.fullname || r.studentname || r.leadname || "",
    phone: r.phone || r.mobile || r.contact || r.phonenumber || "",
    email: r.email || r.mail || "",
    source: r.source || r.leadsource || r.channel || "Bulk Upload",
    interest: r.interest || r.course || r.program || r.interestedin || "General enquiry",
    location: r.location || r.centre || r.center || r.branch || r.city || "",
    owner: r.owner || r.assignedto || r.counselor || "",
    stage: ((r.stage || r.status || "Enquiry") === "Demo" ? "BMIT" : (r.stage || r.status || "Enquiry")) as Stage,
    value: Number(r.value || r.fee || r.amount || 0) || 0,
  }));

  const validRows = leadRows.filter((r) => r.name.trim() || r.phone.trim());

  const handleUpload = async () => {
    if (!validRows.length) {
      setError("Please upload or paste CSV data with at least Name or Phone.");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const res = await fetch("/api/crm/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: validRows }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to import leads");

      onSuccess(
        `Imported ${data.total} leads: ${data.created} new leads created, ${data.duplicate} existing leads updated.`
      );
      setCsvText("");
      setFileName("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal open={open} title="Bulk Upload Leads" onClose={onClose} ratio169>
      <div className="space-y-4 text-xs">
        {/* Helper bar & Download Template */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 rounded-xl bg-[#F0F5F4] p-3 border border-[#E2ECE9]">
          <div className="text-[#41564f]">
            <p className="font-bold text-brand-ink">Upload CSV file or paste spreadsheet data</p>
            <p className="text-[11px] text-[#7B8E89]">Columns: Name, Phone, Email, Source, Interest, Owner, Stage, Value</p>
          </div>
          <button
            type="button"
            onClick={sampleTemplate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D9E6E2] bg-white text-brand-deep font-bold text-xs hover:border-brand-teal transition shadow-2xs self-start sm:self-auto"
          >
            <Icon name="download" size={13} />
            <span>Download CSV Template</span>
          </button>
        </div>

        {/* Dropzone / File Picker */}
        <div className="border-2 border-dashed border-[#D9E6E2] hover:border-brand-teal/60 rounded-2xl p-4 text-center transition bg-[#FBFDFD]">
          <input
            type="file"
            accept=".csv,text/csv,text/plain"
            onChange={handleFileChange}
            id="leads-csv-input"
            className="hidden"
          />
          <label htmlFor="leads-csv-input" className="cursor-pointer flex flex-col items-center gap-1.5">
            <span className="p-2.5 rounded-full bg-[#E9F6F2] text-brand-deep">
              <Icon name="upload" size={18} />
            </span>
            <span className="font-bold text-brand-ink">
              {fileName ? fileName : "Click to select .CSV file or drag & drop"}
            </span>
            <span className="text-[11px] text-[#7B8E89]">Supports standard UTF-8 CSV exports from Google Sheets or Excel</span>
          </label>
        </div>

        {/* Paste CSV Textarea Toggle */}
        <div>
          <label className="block text-[11px] font-bold text-[#41564f] uppercase tracking-wider mb-1">
            Or paste CSV text directly:
          </label>
          <textarea
            rows={4}
            value={csvText}
            onChange={(e) => {
              setCsvText(e.target.value);
              setError(null);
            }}
            placeholder="Name,Phone,Email,Source,Interest"
            className="w-full font-mono text-[11px] p-2.5 rounded-xl border border-[#D9E6E2] bg-white text-brand-ink outline-none focus:border-brand-teal"
          />
        </div>

        {/* Real-time Preview Table */}
        {validRows.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-brand-ink">
                Preview: {validRows.length} {validRows.length === 1 ? "lead" : "leads"} ready to import
              </span>
              <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                ✓ Valid formatting detected
              </span>
            </div>

            <div className="max-h-48 overflow-y-auto rounded-xl border border-[#E2ECE9] bg-white">
              <table className="w-full text-left text-[11.5px] whitespace-nowrap">
                <thead className="bg-[#F7FAF9] border-b border-[#EEF3F1] text-[10.5px] font-bold text-[#41564f] uppercase">
                  <tr>
                    <th className="p-2">Name</th>
                    <th className="p-2">Phone</th>
                    <th className="p-2">Email</th>
                    <th className="p-2">Source</th>
                    <th className="p-2">Interest</th>
                    <th className="p-2">Owner</th>
                    <th className="p-2">Stage</th>
                    <th className="p-2 text-right">Fee (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F4F3]">
                  {validRows.slice(0, 5).map((r, i) => (
                    <tr key={i} className="hover:bg-[#F9FBFB]">
                      <td className="p-2 font-bold text-brand-ink">{r.name || "—"}</td>
                      <td className="p-2 font-mono">{r.phone || "—"}</td>
                      <td className="p-2 text-[#7B8E89]">{r.email || "—"}</td>
                      <td className="p-2">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 font-medium text-[10.5px]">
                          {r.source}
                        </span>
                      </td>
                      <td className="p-2 text-gray-700">{r.interest}</td>
                      <td className="p-2">{r.owner || <span className="text-gray-400 italic">Auto</span>}</td>
                      <td className="p-2">
                        <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-bold">
                          {r.stage}
                        </span>
                      </td>
                      <td className="p-2 text-right font-mono">
                        {r.value ? `₹${r.value.toLocaleString("en-IN")}` : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {validRows.length > 5 && (
                <div className="p-2 text-center text-[10.5px] text-[#7B8E89] bg-[#F7FAF9] border-t border-[#EEF3F1]">
                  ...and {validRows.length - 5} more records
                </div>
              )}
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
            {error}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#EEF3F1]">
          <Btn variant="ghost" onClick={onClose} disabled={uploading}>
            Cancel
          </Btn>
          <Btn
            variant="primary"
            icon="upload"
            onClick={handleUpload}
            disabled={uploading || validRows.length === 0}
          >
            {uploading ? "Importing leads…" : `Confirm & Import ${validRows.length} Leads`}
          </Btn>
        </div>
      </div>
    </Modal>
  );
}

function CallHUD({
  lead,
  status,
  duration,
  channelLabel,
  onEndCall,
}: {
  lead: { id: string; name: string; phone: string };
  status: "connecting" | "ringing" | "connected" | "ended";
  duration: number;
  channelLabel?: string;
  onEndCall: () => void;
}) {
  const min = Math.floor(duration / 60);
  const sec = duration % 60;
  const timeStr = `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;

  const isAndroid = channelLabel?.includes("Option 2");
  const isDongle = channelLabel?.includes("Option 4");

  return (
    <aside
      aria-label="Active Call HUD"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-4 rounded-3xl border border-[#2BD6B4]/40 bg-[#054038] p-4 text-white shadow-2xl backdrop-blur animate-in fade-in slide-in-from-bottom-6"
    >
      <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0E937E] text-[#2BD6B4] shadow-inner">
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2BD6B4] opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-[#2BD6B4]" />
        </span>
        <Icon name="phone" size={24} />
      </div>

      <div className="leading-tight">
        <div className="flex items-center gap-2">
          <p className="text-sm font-extrabold text-white">{lead.name}</p>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
              isAndroid
                ? "bg-amber-400/25 text-amber-200 border border-amber-400/40"
                : isDongle
                ? "bg-purple-400/25 text-purple-200 border border-purple-400/40"
                : "bg-white/15 text-[#2BD6B4]"
            }`}
          >
            {channelLabel || "Cloud SIP Live"}
          </span>
        </div>
        <p className="text-xs text-white/70 font-mono mt-0.5">{lead.phone}</p>
        <p className="text-[11.5px] text-[#A3E5D8] font-bold mt-1">
          {status === "connecting" && "Dialing Counselor first…"}
          {status === "ringing" && "Counselor answered · Ringing Parent…"}
          {status === "connected" && `🟢 Voice Connected · ${timeStr}`}
          {status === "ended" && "Call Ended"}
        </p>
      </div>

      <button
        onClick={onEndCall}
        className="flex h-10 items-center justify-center gap-1.5 rounded-2xl bg-[#E5484D] px-4 text-xs font-black text-white hover:bg-[#C93B40] transition active:scale-95 shadow-md"
      >
        End Call 🔴
      </button>
    </aside>
  );
}
