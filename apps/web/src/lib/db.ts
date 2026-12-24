import { neon } from "@neondatabase/serverless";
import postgres from "postgres";
import { DEFAULT_USERS, type SeedUser, type UserRole } from "@/lib/default-users";
import { DEFAULT_STAFF, type StaffLogin } from "@/lib/default-staff";

export interface DbUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  location?: string;
  centreId?: string;
  status: "Active" | "Suspended";
  joined: string;
  phone?: string;
  password?: string;
}

function getDbUrl(): string | null {
  const url = (
    process.env.SB_POSTGRES_URL ||
    process.env.SB_DATABASE_URL ||
    process.env.SUPABASE_POSTGRES_URL ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL
  )?.trim();
  return url || null;
}

export function isDbConfigured(): boolean {
  return !!getDbUrl();
}

type SqlTag = (strings: TemplateStringsArray, ...values: any[]) => Promise<any[]>;

let cachedUrl: string | null = null;
let cachedPg: ReturnType<typeof postgres> | null = null;

function getSql(): SqlTag | null {
  const url = getDbUrl();
  if (!url) return null;
  if (url.includes(".neon.tech")) {
    return neon(url) as unknown as SqlTag;
  }
  if (!cachedPg || cachedUrl !== url) {
    cachedUrl = url;
    cachedPg = postgres(url, {
      ssl: { rejectUnauthorized: false },
      max: 5,
      idle_timeout: 20,
      connect_timeout: 20,
      prepare: false,
      onnotice: () => {},
    });
  }
  return cachedPg as unknown as SqlTag;
}

let initPromise: Promise<void> | null = null;

export async function ensureTables(): Promise<boolean> {
  const sql = getSql();
  if (!sql) return false;

  if (!initPromise) {
    initPromise = (async () => {
      try {
        await sql`
          CREATE TABLE IF NOT EXISTS qs_users (
            id VARCHAR(64) PRIMARY KEY,
            name VARCHAR(128) NOT NULL,
            email VARCHAR(160) UNIQUE NOT NULL,
            role VARCHAR(64) NOT NULL,
            location VARCHAR(128),
            centre_id VARCHAR(32),
            status VARCHAR(32) NOT NULL DEFAULT 'Active',
            joined VARCHAR(32),
            phone VARCHAR(32),
            password VARCHAR(128),
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `;

        await sql`
          CREATE TABLE IF NOT EXISTS qs_staff_logins (
            email VARCHAR(160) PRIMARY KEY,
            name VARCHAR(128) NOT NULL,
            salt VARCHAR(64) NOT NULL,
            hash VARCHAR(128) NOT NULL,
            centre VARCHAR(32),
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `;

        await sql`
          CREATE TABLE IF NOT EXISTS qs_crm_leads (
            id VARCHAR(64) PRIMARY KEY,
            data JSONB NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `;

        await sql`
          CREATE TABLE IF NOT EXISTS qs_student_progress (
            id VARCHAR(64) PRIMARY KEY,
            data JSONB NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `;

        await sql`
          CREATE TABLE IF NOT EXISTS qs_students (
            id VARCHAR(64) PRIMARY KEY,
            data JSONB NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `;

        await sql`
          CREATE TABLE IF NOT EXISTS qs_meta (
            key VARCHAR(128) PRIMARY KEY,
            value TEXT,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `;

        // One-time cleanup of all pre-launch test leads & demo data in production DB
        const resetCheck = await sql`SELECT value FROM qs_meta WHERE key = 'reset_test_leads_2026_11_13_v1' LIMIT 1;`;
        if (!resetCheck.length) {
          await sql`DELETE FROM qs_crm_leads;`;
          await sql`DELETE FROM qs_student_progress;`;
          await sql`DELETE FROM qs_students;`;
          await sql`
            INSERT INTO qs_meta (key, value, updated_at)
            VALUES ('reset_test_leads_2026_11_13_v1', 'done', NOW())
            ON CONFLICT (key) DO UPDATE SET value = 'done', updated_at = NOW();
          `;
        }

        // Check if qs_users is empty, seed if so
        const envAdminPw = (process.env.ADMIN_PASSWORD || "").trim().replace(/^["']|["']$/g, "");
        const userCount = await sql`SELECT COUNT(*)::int as count FROM qs_users;`;
        if (userCount[0]?.count === 0) {
          for (const u of DEFAULT_USERS) {
            const pw = u.role === "Admin" && envAdminPw ? envAdminPw : (u.password ?? null);
            await sql`
              INSERT INTO qs_users (id, name, email, role, location, centre_id, status, joined, phone, password)
              VALUES (${u.id}, ${u.name}, ${u.email.toLowerCase()}, ${u.role}, ${u.location ?? null}, ${u.centreId ?? null}, ${u.status}, ${u.joined}, ${u.phone ?? ""}, ${pw})
              ON CONFLICT (email) DO NOTHING;
            `;
          }
        }

        // Check if qs_staff_logins is empty, seed if so
        const staffCount = await sql`SELECT COUNT(*)::int as count FROM qs_staff_logins;`;
        if (staffCount[0]?.count === 0) {
          for (const s of DEFAULT_STAFF) {
            await sql`
              INSERT INTO qs_staff_logins (email, name, salt, hash, centre)
              VALUES (${s.email.toLowerCase()}, ${s.name}, ${s.salt}, ${s.hash}, ${s.centre ?? null})
              ON CONFLICT (email) DO NOTHING;
            `;
          }
        }
      } catch (err) {
        console.error("[db] Failed to initialize tables:", err);
      }
    })();
  }

  await initPromise;
  return true;
}

/* ─────────── Users Operations ─────────── */

export async function getDbUsers(): Promise<DbUser[] | null> {
  const sql = getSql();
  if (!sql) return null;
  await ensureTables();
  try {
    const rows = await sql`
      SELECT id, name, email, role, location, centre_id as "centreId", status, joined, phone, password
      FROM qs_users
      ORDER BY created_at DESC;
    `;
    return rows.map((r: any) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      role: r.role,
      location: r.location || undefined,
      centreId: r.centreId || undefined,
      status: r.status,
      joined: r.joined,
      phone: r.phone || "",
      password: r.password || undefined,
    }));
  } catch (err) {
    console.error("[db] getDbUsers error:", err);
    return null;
  }
}

export async function findDbUserByEmail(email: string): Promise<DbUser | null> {
  const sql = getSql();
  if (!sql) return null;
  await ensureTables();
  try {
    const rows = await sql`
      SELECT id, name, email, role, location, centre_id as "centreId", status, joined, phone, password
      FROM qs_users
      WHERE LOWER(email) = ${email.trim().toLowerCase()}
      LIMIT 1;
    `;
    if (!rows.length) return null;
    const r = rows[0];
    return {
      id: r.id,
      name: r.name,
      email: r.email,
      role: r.role,
      location: r.location || undefined,
      centreId: r.centreId || undefined,
      status: r.status,
      joined: r.joined,
      phone: r.phone || "",
      password: r.password || undefined,
    };
  } catch (err) {
    console.error("[db] findDbUserByEmail error:", err);
    return null;
  }
}

export async function insertDbUser(user: DbUser): Promise<boolean> {
  const sql = getSql();
  if (!sql) return false;
  await ensureTables();
  try {
    await sql`
      INSERT INTO qs_users (id, name, email, role, location, centre_id, status, joined, phone, password)
      VALUES (${user.id}, ${user.name}, ${user.email.toLowerCase()}, ${user.role}, ${user.location ?? null}, ${user.centreId ?? null}, ${user.status}, ${user.joined}, ${user.phone ?? ""}, ${user.password ?? null})
      ON CONFLICT (email) DO UPDATE SET
        name = EXCLUDED.name,
        role = EXCLUDED.role,
        location = EXCLUDED.location,
        centre_id = EXCLUDED.centre_id,
        status = EXCLUDED.status,
        phone = EXCLUDED.phone,
        password = COALESCE(EXCLUDED.password, qs_users.password);
    `;
    return true;
  } catch (err) {
    console.error("[db] insertDbUser error:", err);
    return false;
  }
}

export async function updateDbUser(user: Partial<DbUser> & { id: string }): Promise<boolean> {
  const sql = getSql();
  if (!sql) return false;
  await ensureTables();
  try {
    const existing = await sql`SELECT * FROM qs_users WHERE id = ${user.id} LIMIT 1;`;
    if (!existing.length) return false;
    const cur = existing[0];

    await sql`
      UPDATE qs_users SET
        name = ${user.name ?? cur.name},
        email = ${user.email ? user.email.toLowerCase() : cur.email},
        role = ${user.role ?? cur.role},
        location = ${user.location !== undefined ? user.location : cur.location},
        centre_id = ${user.centreId !== undefined ? user.centreId : cur.centre_id},
        status = ${user.status ?? cur.status},
        phone = ${user.phone !== undefined ? user.phone : cur.phone},
        password = ${user.password ? user.password : cur.password}
      WHERE id = ${user.id};
    `;
    return true;
  } catch (err) {
    console.error("[db] updateDbUser error:", err);
    return false;
  }
}

export async function deleteDbUser(id: string): Promise<boolean> {
  const sql = getSql();
  if (!sql) return false;
  await ensureTables();
  try {
    await sql`DELETE FROM qs_users WHERE id = ${id};`;
    return true;
  } catch (err) {
    console.error("[db] deleteDbUser error:", err);
    return false;
  }
}

/* ─────────── Staff Logins Operations ─────────── */

export async function getDbStaffLogins(): Promise<StaffLogin[] | null> {
  const sql = getSql();
  if (!sql) return null;
  await ensureTables();
  try {
    const rows = await sql`
      SELECT name, email, salt, hash, centre
      FROM qs_staff_logins
      ORDER BY name ASC;
    `;
    return rows.map((r: any) => ({
      name: r.name,
      email: r.email,
      salt: r.salt,
      hash: r.hash,
      centre: r.centre || undefined,
    }));
  } catch (err) {
    console.error("[db] getDbStaffLogins error:", err);
    return null;
  }
}

export async function findDbStaffLogin(email: string): Promise<StaffLogin | null> {
  const sql = getSql();
  if (!sql) return null;
  await ensureTables();
  try {
    const rows = await sql`
      SELECT name, email, salt, hash, centre
      FROM qs_staff_logins
      WHERE LOWER(email) = ${email.trim().toLowerCase()}
      LIMIT 1;
    `;
    if (!rows.length) return null;
    const r = rows[0];
    return {
      name: r.name,
      email: r.email,
      salt: r.salt,
      hash: r.hash,
      centre: r.centre || undefined,
    };
  } catch (err) {
    console.error("[db] findDbStaffLogin error:", err);
    return null;
  }
}

export async function saveDbStaffLogin(login: StaffLogin): Promise<boolean> {
  const sql = getSql();
  if (!sql) return false;
  await ensureTables();
  try {
    await sql`
      INSERT INTO qs_staff_logins (email, name, salt, hash, centre)
      VALUES (${login.email.toLowerCase()}, ${login.name}, ${login.salt}, ${login.hash}, ${login.centre ?? null})
      ON CONFLICT (email) DO UPDATE SET
        name = EXCLUDED.name,
        salt = EXCLUDED.salt,
        hash = EXCLUDED.hash,
        centre = EXCLUDED.centre;
    `;
    return true;
  } catch (err) {
    console.error("[db] saveDbStaffLogin error:", err);
    return false;
  }
}

/* ─────────── CRM Leads Operations ─────────── */

export async function getDbLeads(): Promise<any[] | null> {
  const sql = getSql();
  if (!sql) return null;
  await ensureTables();
  try {
    const rows = await sql`SELECT data FROM qs_crm_leads ORDER BY updated_at DESC;`;
    return rows.map((r: any) => r.data);
  } catch (err) {
    console.error("[db] getDbLeads error:", err);
    return null;
  }
}

export async function saveDbLead(lead: any): Promise<boolean> {
  const sql = getSql();
  if (!sql) return false;
  await ensureTables();
  try {
    await sql`
      INSERT INTO qs_crm_leads (id, data, updated_at)
      VALUES (${lead.id}, ${JSON.stringify(lead)}::jsonb, NOW())
      ON CONFLICT (id) DO UPDATE SET
        data = EXCLUDED.data,
        updated_at = NOW();
    `;
    return true;
  } catch (err) {
    console.error("[db] saveDbLead error:", err);
    return false;
  }
}

export async function saveDbLeadsBulk(leads: any[]): Promise<boolean> {
  const sql = getSql();
  if (!sql || !leads.length) return false;
  await ensureTables();
  try {
    for (const lead of leads) {
      await sql`
        INSERT INTO qs_crm_leads (id, data, updated_at)
        VALUES (${lead.id}, ${JSON.stringify(lead)}::jsonb, NOW())
        ON CONFLICT (id) DO UPDATE SET
          data = EXCLUDED.data,
          updated_at = NOW();
      `;
    }
    return true;
  } catch (err) {
    console.error("[db] saveDbLeadsBulk error:", err);
    return false;
  }
}

export async function deleteDbLead(id: string): Promise<boolean> {
  const sql = getSql();
  if (!sql) return false;
  await ensureTables();
  try {
    await sql`DELETE FROM qs_crm_leads WHERE id = ${id};`;
    return true;
  } catch (err) {
    console.error("[db] deleteDbLead error:", err);
    return false;
  }
}

export async function deleteDbLeadsByIds(ids: string[]): Promise<boolean> {
  const sql = getSql();
  if (!sql || !ids.length) return false;
  await ensureTables();
  try {
    for (const id of ids) {
      await sql`DELETE FROM qs_crm_leads WHERE id = ${id};`;
    }
    return true;
  } catch (err) {
    console.error("[db] deleteDbLeadsByIds error:", err);
    return false;
  }
}

export async function clearDbLeads(): Promise<boolean> {
  const sql = getSql();
  if (!sql) return false;
  await ensureTables();
  try {
    await sql`DELETE FROM qs_crm_leads;`;
    return true;
  } catch (err) {
    console.error("[db] clearDbLeads error:", err);
    return false;
  }
}

/* ─────────── Student Progress Operations ─────────── */

export async function getDbProgress(): Promise<any[] | null> {
  const sql = getSql();
  if (!sql) return null;
  await ensureTables();
  try {
    const rows = await sql`
      SELECT data FROM qs_student_progress
      ORDER BY updated_at DESC;
    `;
    return rows.map((r: any) => r.data);
  } catch (err) {
    console.error("[db] getDbProgress error:", err);
    return null;
  }
}

export async function saveDbProgress(item: any): Promise<boolean> {
  const sql = getSql();
  if (!sql) return false;
  await ensureTables();
  try {
    await sql`
      INSERT INTO qs_student_progress (id, data, updated_at)
      VALUES (${item.id}, ${JSON.stringify(item)}::jsonb, NOW())
      ON CONFLICT (id) DO UPDATE SET
        data = EXCLUDED.data,
        updated_at = NOW();
    `;
    return true;
  } catch (err) {
    console.error("[db] saveDbProgress error:", err);
    return false;
  }
}

export async function saveDbProgressBulk(items: any[]): Promise<boolean> {
  const sql = getSql();
  if (!sql || !items.length) return false;
  await ensureTables();
  try {
    for (const item of items) {
      await sql`
        INSERT INTO qs_student_progress (id, data, updated_at)
        VALUES (${item.id}, ${JSON.stringify(item)}::jsonb, NOW())
        ON CONFLICT (id) DO UPDATE SET
          data = EXCLUDED.data,
          updated_at = NOW();
      `;
    }
    return true;
  } catch (err) {
    console.error("[db] saveDbProgressBulk error:", err);
    return false;
  }
}

export async function deleteDbProgress(id: string): Promise<boolean> {
  const sql = getSql();
  if (!sql) return false;
  await ensureTables();
  try {
    await sql`DELETE FROM qs_student_progress WHERE id = ${id};`;
    return true;
  } catch (err) {
    console.error("[db] deleteDbProgress error:", err);
    return false;
  }
}

/* ─────────── Students Admissions Operations ─────────── */

export async function getDbStudents(): Promise<any[] | null> {
  const sql = getSql();
  if (!sql) return null;
  await ensureTables();
  try {
    const rows = await sql`
      SELECT data FROM qs_students
      ORDER BY created_at DESC;
    `;
    return rows.map((r: any) => r.data);
  } catch (err) {
    console.error("[db] getDbStudents error:", err);
    return null;
  }
}

export async function saveDbStudent(student: any): Promise<boolean> {
  const sql = getSql();
  if (!sql) return false;
  await ensureTables();
  try {
    await sql`
      INSERT INTO qs_students (id, data, updated_at)
      VALUES (${student.id}, ${JSON.stringify(student)}::jsonb, NOW())
      ON CONFLICT (id) DO UPDATE SET
        data = EXCLUDED.data,
        updated_at = NOW();
    `;
    return true;
  } catch (err) {
    console.error("[db] saveDbStudent error:", err);
    return false;
  }
}

export async function saveDbStudentsBulk(students: any[]): Promise<boolean> {
  const sql = getSql();
  if (!sql || !students.length) return false;
  await ensureTables();
  try {
    for (const student of students) {
      await sql`
        INSERT INTO qs_students (id, data, updated_at)
        VALUES (${student.id}, ${JSON.stringify(student)}::jsonb, NOW())
        ON CONFLICT (id) DO UPDATE SET
          data = EXCLUDED.data,
          updated_at = NOW();
      `;
    }
    return true;
  } catch (err) {
    console.error("[db] saveDbStudentsBulk error:", err);
    return false;
  }
}

export async function getDbMetaJson<T = any>(key: string): Promise<T | null> {
  const sql = getSql();
  if (!sql) return null;
  await ensureTables();
  try {
    const rows = await sql`SELECT value FROM qs_meta WHERE key = ${key} LIMIT 1;`;
    if (!rows.length || !rows[0]?.value) return null;
    return JSON.parse(rows[0].value) as T;
  } catch (err) {
    console.error("[db] getDbMetaJson error:", err);
    return null;
  }
}

export async function setDbMetaJson(key: string, data: unknown): Promise<boolean> {
  const sql = getSql();
  if (!sql) return false;
  await ensureTables();
  try {
    const raw = JSON.stringify(data);
    await sql`
      INSERT INTO qs_meta (key, value, updated_at)
      VALUES (${key}, ${raw}, NOW())
      ON CONFLICT (key) DO UPDATE SET
        value = EXCLUDED.value,
        updated_at = NOW();
    `;
    return true;
  } catch (err) {
    console.error("[db] setDbMetaJson error:", err);
    return false;
  }
}

/** Text value of a meta key. `ok:false` means the database itself failed (callers must not treat that as "empty"). */
export async function getDbMetaText(key: string): Promise<{ ok: true; value: string | null } | { ok: false }> {
  const sql = getSql();
  if (!sql) return { ok: false };
  await ensureTables();
  try {
    const rows = await sql`SELECT value FROM qs_meta WHERE key = ${key} LIMIT 1;`;
    return { ok: true, value: rows.length ? (rows[0]?.value ?? "") : null };
  } catch (err) {
    console.error("[db] getDbMetaText error:", err);
    return { ok: false };
  }
}

export async function setDbMetaText(key: string, value: string): Promise<boolean> {
  const sql = getSql();
  if (!sql) return false;
  await ensureTables();
  try {
    await sql`
      INSERT INTO qs_meta (key, value, updated_at)
      VALUES (${key}, ${value}, NOW())
      ON CONFLICT (key) DO UPDATE SET
        value = EXCLUDED.value,
        updated_at = NOW();
    `;
    return true;
  } catch (err) {
    console.error("[db] setDbMetaText error:", err);
    return false;
  }
}

export async function deleteDbMetaKeys(keys: string[]): Promise<boolean> {
  const sql = getSql();
  if (!sql || !keys.length) return false;
  await ensureTables();
  try {
    for (const k of keys) await sql`DELETE FROM qs_meta WHERE key = ${k};`;
    return true;
  } catch (err) {
    console.error("[db] deleteDbMetaKeys error:", err);
    return false;
  }
}

export async function resetDbDemoData(): Promise<boolean> {
  const sql = getSql();
  if (!sql) return false;
  await ensureTables();
  try {
    await sql`DELETE FROM qs_crm_leads;`;
    await sql`DELETE FROM qs_student_progress;`;
    await sql`DELETE FROM qs_students;`;
    await sql`DELETE FROM qs_meta WHERE key IN ('finance_accounts_v1', 'expenses_v1', 'leaves_v1', 'stock_v1');`;
    return true;
  } catch (err) {
    console.error("[db] resetDbDemoData error:", err);
    return false;
  }
}


