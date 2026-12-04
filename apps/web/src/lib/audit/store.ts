/**
 * Audit Trail Store (Server-only).
 * Tracks creates, modifications, updates, deletions and sensitive actions
 * across all modules and pages in Q-School LMS / ERP.
 * File-backed persistence in DATA_DIR: audit-logs.json
 */
import { persistRead, persistWrite } from "@/lib/persist";
import { existsSync, readFileSync } from "fs";
import { dataFile } from "@/lib/data-dir";
import { getCurrentUserEmail } from "@/lib/crm/auth";
import { DEFAULT_USERS } from "@/lib/default-users";
import { getDbUsers } from "@/lib/db";

export type AuditAction = "CREATE" | "UPDATE" | "DELETE" | "LOGIN" | "LOGOUT" | "STATUS_CHANGE" | "PAYOUT";

export interface AuditLog {
  id: string; // aud_1729...
  timestamp: string; // ISO
  action: AuditAction;
  module: string; // "Students" | "Users" | "Fees & Payments" | "Courses" | "Partners & Referrals" | "Staff & Payroll" | "Inventory" | "Settings" | "Leads" | "Expenses"
  entityId?: string;
  entityName?: string;
  summary: string;
  performedBy: string; // User email / admin
  ipAddress?: string;
  previousData?: any;
  newData?: any;
  details?: Record<string, any>;
}

export interface AuditFilterParams {
  module?: string;
  action?: string;
  user?: string;
  search?: string;
  limit?: number;
  offset?: number;
  startDate?: string;
  endDate?: string;
}

export type UserPresenceStatus = "online" | "today" | "recent" | "inactive" | "never";

export interface UserActivitySummary {
  email: string;
  name: string;
  role: string;
  centre?: string;
  status: UserPresenceStatus;
  lastLoginAt: string | null;
  lastLoginIp: string | null;
  lastLoginDevice: string | null;
  lastLogoutAt: string | null;
  lastActiveAt: string | null;
  lastActionSummary: string | null;
  lastActionModule: string | null;
  lastActionType: AuditAction | null;
  totalActions: number;
  todayActions: number;
  loginCount: number;
  creates: number;
  updates: number;
  deletes: number;
  statusChanges: number;
  modules: { module: string; count: number }[];
  recentLogs: AuditLog[];
}

const AUDIT_FILE = dataFile("audit-logs.json");

let chain: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn);
  chain = run.catch(() => undefined);
  return run;
}

async function readLogs(): Promise<AuditLog[]> {
  try {
    const raw = await persistRead(AUDIT_FILE);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLogs(logs: AuditLog[]): Promise<void> {
  await persistWrite(AUDIT_FILE, JSON.stringify(logs));
}

/**
 * Record an audit trail entry. Safe to call anywhere on the server.
 */
export async function recordAuditLog(entry: {
  action: AuditAction;
  module: string;
  entityId?: string;
  entityName?: string;
  summary: string;
  performedBy?: string;
  ipAddress?: string;
  previousData?: any;
  newData?: any;
  details?: Record<string, any>;
}): Promise<AuditLog> {
  return serial(async () => {
    const logs = await readLogs();
    let actor = entry.performedBy?.trim();
    if (!actor) {
      try {
        actor = getCurrentUserEmail();
      } catch {
        actor = "Admin";
      }
    }
    const newLog: AuditLog = {
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      action: entry.action,
      module: entry.module,
      entityId: entry.entityId,
      entityName: entry.entityName,
      summary: entry.summary,
      performedBy: actor || "Admin",
      ipAddress: entry.ipAddress,
      previousData: entry.previousData,
      newData: entry.newData,
      details: entry.details,
    };

    // Prepend latest logs, keep the newest 3,000 (the whole trail is one database record)
    logs.unshift(newLog);
    if (logs.length > 3000) {
      logs.length = 3000;
    }

    await writeLogs(logs);
    return newLog;
  });
}

/**
 * Query audit logs with search, filter, and pagination
 */
export async function getAuditLogs(params: AuditFilterParams = {}): Promise<{
  logs: AuditLog[];
  total: number;
  stats: {
    total: number;
    creates: number;
    updates: number;
    deletes: number;
    todayCount: number;
  };
  modules: string[];
}> {
  const allLogs = await readLogs();
  const today = new Date().toISOString().split("T")[0];

  const modulesSet = new Set<string>();
  let creates = 0;
  let updates = 0;
  let deletes = 0;
  let todayCount = 0;

  for (const log of allLogs) {
    if (log.module) modulesSet.add(log.module);
    if (log.action === "CREATE") creates++;
    if (log.action === "UPDATE") updates++;
    if (log.action === "DELETE") deletes++;
    if (log.timestamp && log.timestamp.startsWith(today)) todayCount++;
  }

  let filtered = allLogs;

  if (params.module && params.module !== "all") {
    filtered = filtered.filter((l) => l.module.toLowerCase() === params.module!.toLowerCase());
  }

  if (params.action && params.action !== "all") {
    filtered = filtered.filter((l) => l.action.toLowerCase() === params.action!.toLowerCase());
  }

  if (params.user && params.user !== "all") {
    const u = params.user.trim().toLowerCase();
    filtered = filtered.filter((l) => (l.performedBy || "").toLowerCase() === u);
  }

  if (params.search?.trim()) {
    const q = params.search.trim().toLowerCase();
    filtered = filtered.filter(
      (l) =>
        (l.summary && l.summary.toLowerCase().includes(q)) ||
        (l.entityName && l.entityName.toLowerCase().includes(q)) ||
        (l.entityId && l.entityId.toLowerCase().includes(q)) ||
        (l.performedBy && l.performedBy.toLowerCase().includes(q)) ||
        (l.module && l.module.toLowerCase().includes(q))
    );
  }

  if (params.startDate) {
    filtered = filtered.filter((l) => l.timestamp >= params.startDate!);
  }

  if (params.endDate) {
    filtered = filtered.filter((l) => l.timestamp <= params.endDate!);
  }

  const total = filtered.length;
  const offset = params.offset || 0;
  const limit = params.limit || 50;
  const pagedLogs = filtered.slice(offset, offset + limit);

  return {
    logs: pagedLogs,
    total,
    stats: {
      total: allLogs.length,
      creates,
      updates,
      deletes,
      todayCount,
    },
    modules: Array.from(modulesSet).sort(),
  };
}

function parseDevice(ua?: string): string | null {
  if (!ua || typeof ua !== "string") return null;
  const browser = /Edg\//i.test(ua)
    ? "Edge"
    : /Chrome\//i.test(ua)
      ? "Chrome"
      : /Firefox\//i.test(ua)
        ? "Firefox"
        : /Safari\//i.test(ua)
          ? "Safari"
          : "Browser";
  const os = /Windows/i.test(ua)
    ? "Windows"
    : /Android/i.test(ua)
      ? "Android"
      : /iPhone|iPad|iOS/i.test(ua)
        ? "iOS"
        : /Mac OS X/i.test(ua)
          ? "macOS"
          : /Linux/i.test(ua)
            ? "Linux"
            : "";
  return os ? `${browser} · ${os}` : browser;
}

function formatRoleLabel(r?: string): string {
  if (!r) return "Staff";
  if (r === "CentreManager" || r === "CentreHead") return "Centre Head";
  return r;
}

/**
 * Aggregate per-user monitoring data: last login, last logout, last action,
 * online/today/inactive status, action breakdown, modules touched, and recent timeline.
 */
export async function getUserActivityMonitor(): Promise<{
  users: UserActivitySummary[];
  summary: {
    totalUsers: number;
    onlineNow: number;
    activeToday: number;
    loginsToday: number;
    inactiveUsers: number;
  };
}> {
  const allLogs = await readLogs();

  // Collect known console/ERP users from DB, users.json, and DEFAULT_USERS
  const directory = new Map<string, { email: string; name: string; role: string; centre?: string }>();
  for (const u of DEFAULT_USERS) {
    if (!u.email || /^student$/i.test(u.role || "")) continue;
    directory.set(u.email.toLowerCase(), {
      email: u.email,
      name: u.name || u.email,
      role: formatRoleLabel(u.role),
    });
  }

  try {
    const file = dataFile("users.json");
    if (existsSync(file)) {
      const parsed = JSON.parse(readFileSync(file, "utf8"));
      if (Array.isArray(parsed)) {
        for (const u of parsed) {
          if (!u?.email || /^student$/i.test(u.role || "")) continue;
          directory.set(String(u.email).toLowerCase(), {
            email: String(u.email),
            name: String(u.name || u.email),
            role: formatRoleLabel(u.role),
            centre: u.centre || u.location || undefined,
          });
        }
      }
    }
  } catch {}

  try {
    const dbUsers = await getDbUsers();
    if (Array.isArray(dbUsers)) {
      for (const u of dbUsers) {
        if (!u?.email || /^student$/i.test(u.role || "")) continue;
        directory.set(String(u.email).toLowerCase(), {
          email: String(u.email),
          name: String(u.name || u.email),
          role: formatRoleLabel(u.role),
          centre: (u as any).centre || (u as any).location || undefined,
        });
      }
    }
  } catch {}

  // Group audit logs by actor (case-insensitive)
  const logsByActor = new Map<string, AuditLog[]>();
  for (const log of allLogs) {
    const rawActor = (log.performedBy || "Admin").trim();
    const key = rawActor.toLowerCase();
    if (!logsByActor.has(key)) logsByActor.set(key, []);
    logsByActor.get(key)!.push(log);
    if (!directory.has(key)) {
      directory.set(key, {
        email: rawActor,
        name: rawActor.includes("@") ? rawActor.split("@")[0] : rawActor,
        role: rawActor.toLowerCase() === "admin" ? "Super Admin" : "User",
      });
    }
  }

  const now = Date.now();
  const todayStr = new Date().toISOString().split("T")[0];
  const FIFTEEN_MIN = 15 * 60 * 1000;
  const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

  let onlineNow = 0;
  let activeToday = 0;
  let loginsToday = 0;
  let inactiveUsers = 0;

  const users: UserActivitySummary[] = [];

  for (const [key, info] of directory.entries()) {
    const actorLogs = logsByActor.get(key) ?? [];
    // Logs are stored newest-first
    let lastLoginAt: string | null = null;
    let lastLoginIp: string | null = null;
    let lastLoginDevice: string | null = null;
    let lastLogoutAt: string | null = null;
    let todayActions = 0;
    let loginCount = 0;
    let creates = 0;
    let updates = 0;
    let deletes = 0;
    let statusChanges = 0;
    const modCounts = new Map<string, number>();

    for (const l of actorLogs) {
      if (l.timestamp && l.timestamp.startsWith(todayStr)) todayActions++;
      if (l.action === "LOGIN") {
        loginCount++;
        if (l.timestamp && l.timestamp.startsWith(todayStr)) loginsToday++;
        if (!lastLoginAt) {
          lastLoginAt = l.timestamp;
          lastLoginIp = l.ipAddress || null;
          lastLoginDevice = parseDevice(l.details?.userAgent);
        }
      } else if (l.action === "LOGOUT") {
        if (!lastLogoutAt) lastLogoutAt = l.timestamp;
      } else if (l.action === "CREATE") {
        creates++;
      } else if (l.action === "UPDATE") {
        updates++;
      } else if (l.action === "DELETE") {
        deletes++;
      } else if (l.action === "STATUS_CHANGE") {
        statusChanges++;
      }
      if (l.module) {
        modCounts.set(l.module, (modCounts.get(l.module) ?? 0) + 1);
      }
    }

    const latest = actorLogs[0] ?? null;
    const lastActiveAt = latest?.timestamp ?? null;
    const lastActiveMs = lastActiveAt ? Date.parse(lastActiveAt) : 0;
    const loggedOutAfterLastActive =
      !!lastLogoutAt && !!lastActiveAt && Date.parse(lastLogoutAt) >= lastActiveMs && latest?.action === "LOGOUT";

    let status: UserPresenceStatus = "never";
    if (lastActiveAt && lastActiveMs > 0) {
      const age = now - lastActiveMs;
      if (age <= FIFTEEN_MIN && !loggedOutAfterLastActive) {
        status = "online";
        onlineNow++;
        activeToday++;
      } else if (lastActiveAt.startsWith(todayStr)) {
        status = "today";
        activeToday++;
      } else if (age <= SEVEN_DAYS) {
        status = "recent";
      } else {
        status = "inactive";
        inactiveUsers++;
      }
    } else {
      inactiveUsers++;
    }

    const modules = Array.from(modCounts.entries())
      .map(([module, count]) => ({ module, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    users.push({
      email: info.email,
      name: info.name,
      role: info.role,
      centre: info.centre,
      status,
      lastLoginAt,
      lastLoginIp,
      lastLoginDevice,
      lastLogoutAt,
      lastActiveAt,
      lastActionSummary: latest?.summary ?? null,
      lastActionModule: latest?.module ?? null,
      lastActionType: latest?.action ?? null,
      totalActions: actorLogs.length,
      todayActions,
      loginCount,
      creates,
      updates,
      deletes,
      statusChanges,
      modules,
      recentLogs: actorLogs.slice(0, 20),
    });
  }

  users.sort((a, b) => {
    const ta = a.lastActiveAt ? Date.parse(a.lastActiveAt) : 0;
    const tb = b.lastActiveAt ? Date.parse(b.lastActiveAt) : 0;
    if (tb !== ta) return tb - ta;
    return a.name.localeCompare(b.name);
  });

  return {
    users,
    summary: {
      totalUsers: users.length,
      onlineNow,
      activeToday,
      loginsToday,
      inactiveUsers,
    },
  };
}
