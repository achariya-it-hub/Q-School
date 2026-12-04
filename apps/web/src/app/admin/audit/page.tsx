"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/shell";
import {
  Btn,
  Card,
  Drawer,
  Figure,
  Modal,
  PageHeader,
  SearchInput,
  Segmented,
  Toast,
  useToast,
} from "@/components/admin/ui";
import { Icon } from "@/components/icons";
import type { AuditAction, AuditLog, UserActivitySummary, UserPresenceStatus } from "@/lib/audit/store";

function timeAgo(iso: string | null): string {
  if (!iso) return "Never";
  const ms = Date.now() - Date.parse(iso);
  if (!Number.isFinite(ms) || ms < 0) return "Just now";
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function fmtDateTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

const STATUS_BADGE: Record<UserPresenceStatus, { label: string; cls: string; dot: string }> = {
  online: { label: "Active now", cls: "bg-emerald-100 text-emerald-800 border-emerald-200", dot: "bg-emerald-500 animate-pulse" },
  today: { label: "Active today", cls: "bg-teal-50 text-teal-800 border-teal-200", dot: "bg-teal-500" },
  recent: { label: "Active this week", cls: "bg-sky-50 text-sky-800 border-sky-200", dot: "bg-sky-500" },
  inactive: { label: "Inactive (7d+)", cls: "bg-amber-50 text-amber-800 border-amber-200", dot: "bg-amber-500" },
  never: { label: "Never logged in", cls: "bg-gray-100 text-gray-600 border-gray-200", dot: "bg-gray-400" },
};

export default function AuditTrailPage() {
  const [tab, setTab] = useState<"monitor" | "logs">("monitor");

  // Audit Logs state
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState({
    total: 0,
    creates: 0,
    updates: 0,
    deletes: 0,
    todayCount: 0,
  });
  const [modules, setModules] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // User Activity Monitor state
  const [users, setUsers] = useState<UserActivitySummary[]>([]);
  const [userSummary, setUserSummary] = useState({
    totalUsers: 0,
    onlineNow: 0,
    activeToday: 0,
    loginsToday: 0,
    inactiveUsers: 0,
  });
  const [usersLoading, setUsersLoading] = useState(true);
  const [userSearch, setUserSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | UserPresenceStatus>("all");
  const [selectedUser, setSelectedUser] = useState<UserActivitySummary | null>(null);

  // Filters (All Audit Logs tab)
  const [search, setSearch] = useState("");
  const [selectedModule, setSelectedModule] = useState("all");
  const [selectedAction, setSelectedAction] = useState("all");
  const [selectedActor, setSelectedActor] = useState("all");
  const [page, setPage] = useState(0);
  const limit = 50;

  // Detail Modal
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const [toast, show] = useToast();

  const fetchUserMonitor = useCallback(async () => {
    setUsersLoading(true);
    try {
      const res = await fetch("/api/admin/audit?view=users", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load user activity");
      setUsers(data.users || []);
      if (data.summary) setUserSummary(data.summary);
      setSelectedUser((prev) =>
        prev ? (data.users || []).find((u: UserActivitySummary) => u.email.toLowerCase() === prev.email.toLowerCase()) || prev : null
      );
    } catch {
      show("Could not load user activity monitor");
    } finally {
      setUsersLoading(false);
    }
  }, [show]);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams({
        limit: String(limit),
        offset: String(page * limit),
      });
      if (selectedModule !== "all") q.set("module", selectedModule);
      if (selectedAction !== "all") q.set("action", selectedAction);
      if (selectedActor !== "all") q.set("user", selectedActor);
      if (search.trim()) q.set("search", search.trim());

      const res = await fetch(`/api/admin/audit?${q.toString()}`, { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load audit logs");

      setLogs(data.logs || []);
      setTotal(data.total || 0);
      if (data.stats) setStats(data.stats);
      if (data.modules) setModules(data.modules);
    } catch {
      show("Could not load audit trail records");
    } finally {
      setLoading(false);
    }
  }, [selectedModule, selectedAction, selectedActor, search, page, show]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  useEffect(() => {
    fetchUserMonitor();
  }, [fetchUserMonitor]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter !== "all" && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        (u.centre || "").toLowerCase().includes(q) ||
        (u.lastActionSummary || "").toLowerCase().includes(q)
      );
    });
  }, [users, userSearch, statusFilter]);

  const handleRefreshAll = () => {
    void fetchUserMonitor();
    void fetchLogs();
  };

  const handleExportUsersCSV = () => {
    if (!filteredUsers.length) return show("No user activity rows to export");
    const headers = [
      "Name",
      "Email",
      "Role",
      "Status",
      "Last Login",
      "Last IP",
      "Device",
      "Last Active",
      "Last Action",
      "Today Actions",
      "Total Actions",
      "Logins",
      "Creates",
      "Updates",
      "Deletes",
    ];
    const rows = filteredUsers.map((u) => [
      `"${u.name.replace(/"/g, '""')}"`,
      `"${u.email}"`,
      `"${u.role}"`,
      `"${STATUS_BADGE[u.status].label}"`,
      `"${fmtDateTime(u.lastLoginAt)}"`,
      `"${u.lastLoginIp || ""}"`,
      `"${u.lastLoginDevice || ""}"`,
      `"${fmtDateTime(u.lastActiveAt)}"`,
      `"${(u.lastActionSummary || "").replace(/"/g, '""')}"`,
      String(u.todayActions),
      String(u.totalActions),
      String(u.loginCount),
      String(u.creates),
      String(u.updates),
      String(u.deletes),
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `qschool-user-activity-${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    show("User activity monitor exported!");
  };

  const handleExportCSV = () => {
    if (!logs.length) return show("No logs to export");
    const headers = ["Timestamp", "Action", "Module", "Entity ID", "Entity Name", "Summary", "Performed By", "IP Address"];
    const rows = logs.map((l) => [
      `"${new Date(l.timestamp).toLocaleString("en-IN")}"`,
      `"${l.action}"`,
      `"${l.module}"`,
      `"${l.entityId || ""}"`,
      `"${l.entityName || ""}"`,
      `"${l.summary.replace(/"/g, '""')}"`,
      `"${l.performedBy || ""}"`,
      `"${l.ipAddress || ""}"`,
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `qschool-audit-trail-${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    show("Audit trail exported successfully!");
  };

  const getActionBadge = (action: AuditAction) => {
    switch (action) {
      case "CREATE":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">CREATE</span>;
      case "UPDATE":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">UPDATE</span>;
      case "DELETE":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">DELETE</span>;
      case "PAYOUT":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200">PAYOUT</span>;
      case "STATUS_CHANGE":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">STATUS</span>;
      case "LOGIN":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-100 text-sky-800 border border-sky-200">LOGIN</span>;
      case "LOGOUT":
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">LOGOUT</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-800 border border-gray-200">{action}</span>;
    }
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        {/* Header */}
        <PageHeader
          title="Audit Trail & User Activity Monitor"
          sub="Monitor user logins, last active status, and complete history of creations, edits, and deletions across all modules."
        >
          <Btn variant="ghost" icon="download" onClick={tab === "monitor" ? handleExportUsersCSV : handleExportCSV}>
            {tab === "monitor" ? "Export Users CSV" : "Export Logs CSV"}
          </Btn>
          <Btn variant="ghost" icon="filter" onClick={handleRefreshAll}>
            Refresh
          </Btn>
        </PageHeader>

        {/* View Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented
            label="Audit view"
            value={tab}
            onChange={(v) => setTab(v as "monitor" | "logs")}
            options={[
              { value: "monitor", label: `User Activity Monitor (${userSummary.totalUsers})` },
              { value: "logs", label: `All Audit Logs (${stats.total})` },
            ]}
          />
          {tab === "logs" && selectedActor !== "all" && (
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-900">
              <span>Filtering by user: {selectedActor}</span>
              <button
                type="button"
                onClick={() => {
                  setSelectedActor("all");
                  setPage(0);
                }}
                className="rounded-full px-1.5 text-teal-700 hover:bg-teal-100"
                title="Clear user filter"
              >
                ✕
              </button>
            </div>
          )}
        </div>

        {/* ───────────────── TAB 1: USER ACTIVITY MONITOR ───────────────── */}
        {tab === "monitor" && (
          <div className="space-y-5">
            {/* User Activity KPIs */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <Figure label="Monitored Users" value={String(userSummary.totalUsers)} sub="Console & ERP accounts" icon="users" />
              <Figure label="Active Now" value={String(userSummary.onlineNow)} sub="Active in last 15 mins" icon="checkCircle" />
              <Figure label="Active Today" value={String(userSummary.activeToday)} sub="Users with activity today" icon="clock" />
              <Figure label="Logins Today" value={String(userSummary.loginsToday)} sub="Sign-ins recorded today" icon="shield" />
              <Figure label="Inactive / Never" value={String(userSummary.inactiveUsers)} sub="7+ days or no sign-in yet" icon="alert" />
            </div>

            {/* User Monitor Filters */}
            <Card className="p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="w-full md:max-w-sm">
                  <SearchInput
                    placeholder="Search user by name, email, role, or recent action…"
                    value={userSearch}
                    onChange={setUserSearch}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as "all" | UserPresenceStatus)}
                    className="h-10 rounded-xl border border-[#DCE4E2] bg-white px-3 text-xs font-medium text-brand-ink outline-none focus:border-brand-teal"
                  >
                    <option value="all">All Statuses</option>
                    <option value="online">Active now (15m)</option>
                    <option value="today">Active today</option>
                    <option value="recent">Active this week</option>
                    <option value="inactive">Inactive (7d+)</option>
                    <option value="never">Never logged in</option>
                  </select>
                </div>
              </div>
            </Card>

            {/* User Activity Table */}
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8FBFA] border-b border-[#E7EFEA] text-[11px] font-semibold text-[#5A736D] uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-4">User</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Last Login &amp; Device</th>
                      <th className="py-3.5 px-4">Last Action</th>
                      <th className="py-3.5 px-4">Activity Breakdown</th>
                      <th className="py-3.5 px-4 text-right">Monitor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7EFEA]">
                    {usersLoading ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-sm text-[#7A938D]">
                          Loading user activity monitor…
                        </td>
                      </tr>
                    ) : filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-14 text-center text-xs text-[#7A938D]">
                          No users match your current filter.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u) => {
                        const badge = STATUS_BADGE[u.status];
                        const initials = (u.name || u.email)
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((p) => p[0]?.toUpperCase() || "")
                          .join("");
                        return (
                          <tr key={u.email} className="hover:bg-[#F9FCFA] transition">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E3F4F0] text-[12px] font-bold text-brand-deep">
                                  {initials || "U"}
                                </div>
                                <div className="min-w-0">
                                  <p className="font-bold text-brand-ink truncate">{u.name}</p>
                                  <p className="text-[11px] text-[#6b807b] truncate">{u.email}</p>
                                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                                    <span className="inline-block rounded bg-[#EEF3F1] px-1.5 py-0.5 text-[10px] font-semibold text-[#34514A]">
                                      {u.role}
                                    </span>
                                    {u.centre && (
                                      <span className="text-[10px] text-[#7A938D]">· {u.centre}</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}>
                                <span className={`h-2 w-2 rounded-full ${badge.dot}`} />
                                {badge.label}
                              </span>
                              <p className="mt-1 text-[10.5px] text-[#7A938D]">
                                {u.lastActiveAt ? `Seen ${timeAgo(u.lastActiveAt)}` : "No recorded activity"}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {u.lastLoginAt ? (
                                <div>
                                  <p className="font-semibold text-brand-ink">{fmtDateTime(u.lastLoginAt)}</p>
                                  <p className="text-[10.5px] text-[#7A938D]">
                                    {timeAgo(u.lastLoginAt)}
                                    {u.loginCount > 0 ? ` · ${u.loginCount} login${u.loginCount === 1 ? "" : "s"}` : ""}
                                  </p>
                                  {(u.lastLoginIp || u.lastLoginDevice) && (
                                    <p className="text-[10px] font-mono text-[#8A9F99]">
                                      {[u.lastLoginDevice, u.lastLoginIp].filter(Boolean).join(" · ")}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <span className="text-[#99AEA8]">Not recorded yet</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 max-w-[260px]">
                              {u.lastActionSummary ? (
                                <div className="space-y-1">
                                  <div className="flex items-center gap-1.5">
                                    {u.lastActionType && getActionBadge(u.lastActionType)}
                                    {u.lastActionModule && (
                                      <span className="rounded bg-[#EBF2F0] px-1.5 py-0.5 text-[10px] font-medium text-[#34514A]">
                                        {u.lastActionModule}
                                      </span>
                                    )}
                                  </div>
                                  <p className="truncate font-medium text-brand-ink" title={u.lastActionSummary}>
                                    {u.lastActionSummary}
                                  </p>
                                </div>
                              ) : (
                                <span className="text-[#99AEA8]">No actions yet</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <p className="font-bold text-brand-ink">
                                {u.todayActions} today <span className="font-normal text-[#7A938D]">/ {u.totalActions} total</span>
                              </p>
                              <div className="mt-1 flex flex-wrap gap-1 text-[10px] font-semibold">
                                <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-700">+{u.creates}</span>
                                <span className="rounded bg-amber-50 px-1.5 py-0.5 text-amber-700">✎{u.updates}</span>
                                <span className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-700">✕{u.deletes}</span>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setSelectedUser(u)}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#E9F6F2] px-3 py-1.5 text-xs font-bold text-brand-deep hover:bg-brand-teal hover:text-white transition"
                              >
                                <Icon name="eye" size={14} />
                                Activity
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* ───────────────── TAB 2: ALL AUDIT LOGS ───────────────── */}
        {tab === "logs" && (
          <div className="space-y-5">
            {/* Figures / Stats */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <Figure label="Total Audit Events" value={String(stats.total)} sub="All recorded operations" icon="clipboard" />
              <Figure label="Creations" value={String(stats.creates)} sub="New records created" icon="plus" />
              <Figure label="Modifications" value={String(stats.updates)} sub="Edits & updates" icon="edit" />
              <Figure label="Deletions" value={String(stats.deletes)} sub="Removed entries" icon="trash" />
              <Figure label="Today's Activity" value={String(stats.todayCount)} sub="Operations today" icon="clock" />
            </div>

        {/* Filters Card */}
        <Card className="p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="w-full md:max-w-sm">
              <SearchInput
                placeholder="Search audit logs (user, entity, changes)..."
                value={search}
                onChange={setSearch}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Module Filter */}
              <select
                value={selectedModule}
                onChange={(e) => {
                  setSelectedModule(e.target.value);
                  setPage(0);
                }}
                className="h-10 rounded-xl border border-[#DCE4E2] bg-white px-3 text-xs font-medium text-brand-ink outline-none focus:border-brand-teal"
              >
                <option value="all">All Modules</option>
                <option value="Authentication">Authentication</option>
                <option value="CRM">CRM</option>
                <option value="Users">Users</option>
                <option value="Students">Students</option>
                <option value="Partners & Referrals">Partners & Referrals</option>
                <option value="Fees & Payments">Fees & Payments</option>
                <option value="Courses">Courses</option>
                <option value="Leads">Leads</option>
                <option value="Staff & Payroll">Staff & Payroll</option>
                <option value="Inventory">Inventory</option>
                <option value="Expenses">Expenses</option>
                <option value="Settings">Settings</option>
                {modules.filter((m) => !["Authentication", "CRM", "Users", "Students", "Partners & Referrals", "Fees & Payments", "Courses", "Leads", "Staff & Payroll", "Inventory", "Expenses", "Settings"].includes(m)).map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>

              {/* Action Filter */}
              <select
                value={selectedAction}
                onChange={(e) => {
                  setSelectedAction(e.target.value);
                  setPage(0);
                }}
                className="h-10 rounded-xl border border-[#DCE4E2] bg-white px-3 text-xs font-medium text-brand-ink outline-none focus:border-brand-teal"
              >
                <option value="all">All Actions</option>
                <option value="LOGIN">LOGIN</option>
                <option value="LOGOUT">LOGOUT</option>
                <option value="CREATE">CREATE</option>
                <option value="UPDATE">UPDATE</option>
                <option value="DELETE">DELETE</option>
                <option value="PAYOUT">PAYOUT</option>
                <option value="STATUS_CHANGE">STATUS_CHANGE</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Audit Log Table */}
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FBFA] border-b border-[#E7EFEA] text-[11px] font-semibold text-[#5A736D] uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4">Action</th>
                  <th className="py-3.5 px-4">Module</th>
                  <th className="py-3.5 px-4">Activity Summary</th>
                  <th className="py-3.5 px-4">Entity</th>
                  <th className="py-3.5 px-4">Performed By</th>
                  <th className="py-3.5 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7EFEA]">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-sm text-[#7A938D]">
                      Loading audit logs...
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EBF7F4] text-brand-teal mb-3">
                        <Icon name="shield" size={24} />
                      </div>
                      <p className="text-sm font-semibold text-brand-ink">No audit logs found</p>
                      <p className="mt-1 text-xs text-[#7A938D]">
                        Modifications, edits, and deletions will automatically appear here.
                      </p>
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => {
                    const dateObj = new Date(log.timestamp);
                    const formattedDate = dateObj.toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    });
                    const formattedTime = dateObj.toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                      hour12: true,
                    });

                    return (
                      <tr key={log.id} className="hover:bg-[#F9FCFA] transition">
                        {/* Timestamp */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <p className="font-semibold text-brand-ink">{formattedDate}</p>
                          <p className="text-[10px] text-[#7A938D] font-mono">{formattedTime}</p>
                        </td>

                        {/* Action Badge */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {getActionBadge(log.action)}
                        </td>

                        {/* Module */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#EBF2F0] text-[#34514A]">
                            {log.module}
                          </span>
                        </td>

                        {/* Summary */}
                        <td className="py-3.5 px-4 max-w-xs">
                          <p className="font-medium text-brand-ink truncate" title={log.summary}>
                            {log.summary}
                          </p>
                        </td>

                        {/* Entity */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {log.entityName ? (
                            <div>
                              <p className="font-medium text-brand-ink">{log.entityName}</p>
                              {log.entityId && <p className="text-[10px] font-mono text-[#7A938D]">{log.entityId}</p>}
                            </div>
                          ) : (
                            <span className="text-[#99AEA8]">—</span>
                          )}
                        </td>

                        {/* Performed By */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <p className="font-medium text-brand-ink">{log.performedBy || "Admin"}</p>
                          {log.ipAddress && (
                            <p className="text-[10px] font-mono text-[#99AEA8]">{log.ipAddress}</p>
                          )}
                        </td>

                        {/* Action button */}
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedLog(log)}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-brand-teal hover:bg-[#EBF7F4] transition"
                          >
                            <Icon name="eye" size={14} />
                            Diff / Details
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {total > limit && (
            <div className="flex items-center justify-between border-t border-[#E7EFEA] px-4 py-3 bg-[#F8FBFA] text-xs text-[#5A736D]">
              <p>
                Showing <span className="font-semibold">{page * limit + 1}</span> to{" "}
                <span className="font-semibold">{Math.min((page + 1) * limit, total)}</span> of{" "}
                <span className="font-semibold">{total}</span> records
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-lg border border-[#DCE4E2] bg-white px-2.5 py-1 font-semibold disabled:opacity-40 hover:bg-gray-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={(page + 1) * limit >= total}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-[#DCE4E2] bg-white px-2.5 py-1 font-semibold disabled:opacity-40 hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </Card>
          </div>
        )}

        {/* User Activity Drill-Down Drawer */}
        <Drawer
          open={!!selectedUser}
          onClose={() => setSelectedUser(null)}
          title={selectedUser ? `${selectedUser.name} — User Activity` : ""}
          wide
        >
          {selectedUser && (
            <div className="space-y-5 text-xs">
              {/* Top Profile & Session Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2ECE9] bg-[#FAFDFC] p-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-base font-bold text-brand-ink">{selectedUser.name}</p>
                    <span className="rounded-md bg-[#E3F4F0] px-2 py-0.5 text-[11px] font-bold text-brand-deep">
                      {selectedUser.role}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[selectedUser.status].cls}`}>
                      <span className={`h-2 w-2 rounded-full ${STATUS_BADGE[selectedUser.status].dot}`} />
                      {STATUS_BADGE[selectedUser.status].label}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12px] text-[#6b807b]">
                    {selectedUser.email}
                    {selectedUser.centre ? ` · ${selectedUser.centre}` : ""}
                  </p>
                </div>
                <Btn
                  variant="ghost"
                  icon="arrowRight"
                  onClick={() => {
                    const actor = selectedUser.email;
                    setSelectedUser(null);
                    setSelectedActor(actor);
                    setPage(0);
                    setTab("logs");
                  }}
                >
                  View all logs
                </Btn>
              </div>

              {/* Login & Session Details */}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-[#E2ECE9] bg-white p-3">
                  <p className="text-[11px] font-medium text-[#7A938D]">Last Login</p>
                  <p className="mt-1 font-bold text-brand-ink">{fmtDateTime(selectedUser.lastLoginAt)}</p>
                  <p className="text-[10.5px] text-[#7A938D]">{timeAgo(selectedUser.lastLoginAt)}</p>
                </div>
                <div className="rounded-xl border border-[#E2ECE9] bg-white p-3">
                  <p className="text-[11px] font-medium text-[#7A938D]">Last Logout</p>
                  <p className="mt-1 font-bold text-brand-ink">{fmtDateTime(selectedUser.lastLogoutAt)}</p>
                  <p className="text-[10.5px] text-[#7A938D]">{selectedUser.lastLogoutAt ? timeAgo(selectedUser.lastLogoutAt) : "No logout recorded"}</p>
                </div>
                <div className="rounded-xl border border-[#E2ECE9] bg-white p-3">
                  <p className="text-[11px] font-medium text-[#7A938D]">Last IP &amp; Device</p>
                  <p className="mt-1 font-bold text-brand-ink truncate">{selectedUser.lastLoginDevice || "—"}</p>
                  <p className="text-[10.5px] font-mono text-[#7A938D]">{selectedUser.lastLoginIp || "—"}</p>
                </div>
                <div className="rounded-xl border border-[#E2ECE9] bg-white p-3">
                  <p className="text-[11px] font-medium text-[#7A938D]">Activity Count</p>
                  <p className="mt-1 font-bold text-brand-ink">
                    {selectedUser.todayActions} today · {selectedUser.totalActions} total
                  </p>
                  <p className="text-[10.5px] text-[#7A938D]">{selectedUser.loginCount} login{selectedUser.loginCount === 1 ? "" : "s"}</p>
                </div>
              </div>

              {/* Modules Worked In */}
              {selectedUser.modules.length > 0 && (
                <div>
                  <p className="mb-2 text-[11.5px] font-bold uppercase tracking-wider text-[#5A736D]">Modules Used</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedUser.modules.map((m) => (
                      <span
                        key={m.module}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE8E4] bg-[#F4FAF8] px-3 py-1 text-[11.5px] font-semibold text-brand-deep"
                      >
                        {m.module}
                        <span className="rounded-full bg-white px-1.5 py-0.2 text-[10.5px] font-bold text-brand-teal">
                          {m.count}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Chronological Activity Timeline */}
              <div>
                <p className="mb-3 text-[11.5px] font-bold uppercase tracking-wider text-[#5A736D]">
                  Recent Activity Timeline ({selectedUser.recentLogs.length})
                </p>
                {selectedUser.recentLogs.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#DCE4E2] py-8 text-center text-[#7A938D]">
                    No actions recorded for this user yet. Logins and edits will appear here automatically.
                  </p>
                ) : (
                  <ol className="relative space-y-3 border-l-2 border-[#D7E6E1] pl-5">
                    {selectedUser.recentLogs.map((log) => (
                      <li key={log.id} className="relative rounded-xl border border-[#EEF3F1] bg-white p-3 shadow-2xs">
                        <span className="absolute -left-[27px] top-4 h-3 w-3 rounded-full border-2 border-white bg-brand-teal" />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {getActionBadge(log.action)}
                            <span className="rounded bg-[#EBF2F0] px-2 py-0.5 text-[10.5px] font-semibold text-[#34514A]">
                              {log.module}
                            </span>
                            {log.entityName && (
                              <span className="text-[11px] font-semibold text-brand-ink">· {log.entityName}</span>
                            )}
                          </div>
                          <span className="text-[10.5px] text-[#7A938D]">
                            {fmtDateTime(log.timestamp)} ({timeAgo(log.timestamp)})
                          </span>
                        </div>
                        <p className="mt-1.5 font-medium text-brand-ink">{log.summary}</p>
                        <div className="mt-1.5 flex items-center justify-between">
                          <span className="text-[10px] font-mono text-[#8A9F99]">
                            {log.ipAddress ? `IP: ${log.ipAddress}` : ""}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedLog(log)}
                            className="text-[11px] font-semibold text-brand-teal hover:underline"
                          >
                            View details →
                          </button>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          )}
        </Drawer>

        {/* Detailed Diff Modal */}
        <Modal
          open={!!selectedLog}
          onClose={() => setSelectedLog(null)}
          title={`Audit Log Details · ${selectedLog?.action} (${selectedLog?.module})`}
        >
          {selectedLog && (
            <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
              <div className="rounded-xl bg-[#F4F8F7] p-4 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[#5A736D]">Log ID:</span>
                  <span className="font-mono font-medium text-brand-ink">{selectedLog.id}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5A736D]">Timestamp:</span>
                  <span className="font-medium text-brand-ink">
                    {new Date(selectedLog.timestamp).toLocaleString("en-IN", {
                      dateStyle: "full",
                      timeStyle: "medium",
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5A736D]">Performed By:</span>
                  <span className="font-medium text-brand-teal">{selectedLog.performedBy}</span>
                </div>
                {selectedLog.ipAddress && (
                  <div className="flex items-center justify-between">
                    <span className="text-[#5A736D]">IP Address:</span>
                    <span className="font-mono text-brand-ink">{selectedLog.ipAddress}</span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-[#DDE6E4] pt-2">
                  <span className="text-[#5A736D]">Action / Module:</span>
                  <span>{getActionBadge(selectedLog.action)} on {selectedLog.module}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5A736D]">Summary:</span>
                  <span className="font-semibold text-brand-ink">{selectedLog.summary}</span>
                </div>
              </div>

              {/* Previous Data vs New Data Diff */}
              {(selectedLog.previousData || selectedLog.newData) && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#5A736D]">
                    Data Change Comparison
                  </h4>
                  <div className="grid gap-3 md:grid-cols-2">
                    {/* Previous Data */}
                    <div>
                      <p className="text-[11px] font-semibold text-rose-700 mb-1 flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-rose-500 inline-block" />
                        Previous Value / Snapshot
                      </p>
                      <pre className="rounded-xl bg-rose-50/70 border border-rose-200 p-3 text-[11px] font-mono text-rose-950 overflow-x-auto max-h-56">
                        {selectedLog.previousData
                          ? JSON.stringify(selectedLog.previousData, null, 2)
                          : "None (New record created)"}
                      </pre>
                    </div>

                    {/* New Data */}
                    <div>
                      <p className="text-[11px] font-semibold text-emerald-700 mb-1 flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block" />
                        Updated / New Value
                      </p>
                      <pre className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 text-[11px] font-mono text-emerald-950 overflow-x-auto max-h-56">
                        {selectedLog.newData
                          ? JSON.stringify(selectedLog.newData, null, 2)
                          : "None (Record deleted)"}
                      </pre>
                    </div>
                  </div>
                </div>
              )}

              {/* Extra Details */}
              {selectedLog.details && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#5A736D] mb-1">
                    Additional Context / Metadata
                  </h4>
                  <pre className="rounded-xl bg-gray-50 border border-gray-200 p-3 text-[11px] font-mono text-gray-800 overflow-x-auto">
                    {JSON.stringify(selectedLog.details, null, 2)}
                  </pre>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Btn variant="ghost" onClick={() => setSelectedLog(null)}>
                  Close
                </Btn>
              </div>
            </div>
          )}
        </Modal>

        {toast && <Toast msg={toast} />}
      </div>
    </AdminShell>
  );
}
