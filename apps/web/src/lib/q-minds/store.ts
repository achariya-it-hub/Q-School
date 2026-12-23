/**
 * Server-only store for Q-Minds ₹9 Clarity Call registrations.
 * Persisted via lib/persist.ts (Postgres qs_meta in production, JSON file locally).
 */
import { randomBytes } from "crypto";
import { dataFile } from "@/lib/data-dir";
import { persistRead, persistWrite } from "@/lib/persist";
import { ingestLead, updateLeadByPhone } from "@/lib/crm/store";
import { recordAuditLog } from "@/lib/audit/store";

const FILE = dataFile("q-minds-clarity-calls.json");

export const FORENOON_SLOTS = [
  "10:30–10:45 AM IST",
  "11:30–11:45 AM IST",
  "12:30–12:45 PM IST",
] as const;

export const AFTERNOON_SLOTS = [
  "2:30–2:45 PM IST",
  "3:30–3:45 PM IST",
] as const;

export const CLARITY_SLOTS = [
  ...FORENOON_SLOTS,
  ...AFTERNOON_SLOTS,
] as const;

export interface ClarityCallBooking {
  regId: string;
  txnid: string;
  parentName: string;
  studentName: string;
  studentAge: string;
  phone: string;
  email: string;
  location: string;
  centreId?: string;
  callDate: string; // YYYY-MM-DD
  slot: string;
  amount: number; // ₹9
  status: "Pending" | "Paid" | "Failed";
  paymentId?: string;
  paymentMode?: string;
  paidAt?: string;
  leadId?: string;
  createdAt: string;
}

let chain: Promise<unknown> = Promise.resolve();
function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn);
  chain = run.catch(() => undefined);
  return run;
}

async function readAll(): Promise<ClarityCallBooking[]> {
  try {
    const raw = await persistRead(FILE);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeAll(list: ClarityCallBooking[]): Promise<void> {
  await persistWrite(FILE, JSON.stringify(list.slice(0, 5000), null, 2));
}

export async function getClarityBooking(regId: string): Promise<ClarityCallBooking | null> {
  const list = await readAll();
  return list.find((b) => b.regId === regId) ?? null;
}

export async function getClarityBookingByTxn(txnid: string): Promise<ClarityCallBooking | null> {
  const list = await readAll();
  return list.find((b) => b.txnid === txnid) ?? null;
}

export async function createClarityBooking(input: {
  regId?: string;
  txnid?: string;
  parentName: string;
  studentName: string;
  studentAge: string;
  phone: string;
  email: string;
  location: string;
  centreId?: string;
  callDate: string;
  slot: string;
  utm?: Record<string, string>;
}): Promise<ClarityCallBooking> {
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  const regId = input.regId || `QM-${new Date().getFullYear()}-${suffix}`;
  const txnid = input.txnid || `QMCALL_${suffix}_${Date.now().toString().slice(-6)}`;

  // Ingest into CRM immediately so the team can follow up even if payment is dropped.
  const displayName =
    input.studentName && input.studentName !== input.parentName
      ? `${input.studentName} (Parent: ${input.parentName})`
      : input.parentName;
  const ingested = await ingestLead({
    sourceKey: "website",
    source: "Q-Minds for Adults Clarity Call",
    name: displayName,
    phone: input.phone,
    email: input.email,
    interest: "Q-Minds for Adults — Jan 2027 Workshop (Adyar, Chennai)",
    location: input.location,
    centreId: input.centreId,
    formName: "Q-Minds for Adults ₹9 Clarity Call",
    message: `Clarity Call requested for ${input.callDate} (${input.slot}) · Age: ${input.studentAge} · Reg ID: ${regId} · Payment pending (₹9)`,
    extra: {
      "Registration ID": regId,
      "Student Name": input.studentName,
      "Parent Name": input.parentName,
      Age: input.studentAge,
      "Clarity Call Date": input.callDate,
      "Appointment Slot": input.slot,
      "Clarity Call Fee": "₹9 (Pending)",
      ...(input.utm || {}),
    },
  });

  const booking: ClarityCallBooking = {
    regId,
    txnid,
    parentName: input.parentName,
    studentName: input.studentName,
    studentAge: input.studentAge,
    phone: input.phone,
    email: input.email,
    location: input.location,
    centreId: input.centreId,
    callDate: input.callDate,
    slot: input.slot,
    amount: 9,
    status: "Pending",
    leadId: ingested.lead.id,
    createdAt: new Date().toISOString(),
  };

  await locked(async () => {
    const all = await readAll();
    all.unshift(booking);
    await writeAll(all);
  });

  return booking;
}

/** Best-effort WhatsApp Cloud API + Resend email confirmation when env keys are configured. */
export async function sendConfirmations(b: ClarityCallBooking): Promise<void> {
  const msg =
    `THANK YOU! YOUR CLARITY CALL IS BOOKED.\n\n` +
    `Registration ID: ${b.regId}\n` +
    `Payment: ₹${b.amount} Confirmed${b.paymentId ? ` (${b.paymentId})` : ""}\n` +
    `Parent: ${b.parentName}\n` +
    `Student: ${b.studentName} (Age ${b.studentAge})\n` +
    `Appointment: ${b.callDate} · ${b.slot}\n` +
    `Preferred Location: ${b.location}\n\n` +
    `Our Q-School team will connect with you at your confirmed appointment time to explain the programme and guide you through the enrolment process.\n` +
    `www.theqschool.com`;

  const waToken = (process.env.WHATSAPP_TOKEN || "").trim();
  const waPhoneId = (process.env.WHATSAPP_PHONE_ID || "").trim();
  if (waToken && waPhoneId) {
    const digits = b.phone.replace(/\D/g, "").slice(-10);
    if (digits.length === 10) {
      await fetch(`https://graph.facebook.com/v20.0/${encodeURIComponent(waPhoneId)}/messages`, {
        method: "POST",
        headers: { Authorization: `Bearer ${waToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: `91${digits}`,
          type: "text",
          text: { body: msg },
        }),
      }).catch(() => {});
    }
  }

  const resendKey = (process.env.RESEND_API_KEY || "").trim();
  const fromEmail = (process.env.RESEND_FROM || "Q-School <info@theqschool.com>").trim();
  if (resendKey && b.email) {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: fromEmail,
        to: [b.email],
        subject: `Q-School Clarity Call Confirmed — ${b.regId}`,
        text: msg,
      }),
    }).catch(() => {});
  }
}

export async function markClarityBookingPaid(
  txnid: string,
  pay: { paymentId?: string; mode?: string },
): Promise<ClarityCallBooking | null> {
  const updated = await locked(async () => {
    const all = await readAll();
    const idx = all.findIndex((b) => b.txnid === txnid);
    if (idx < 0) return null;
    if (all[idx].status === "Paid") return all[idx]; // idempotent
    all[idx] = {
      ...all[idx],
      status: "Paid",
      paymentId: pay.paymentId || all[idx].paymentId,
      paymentMode: pay.mode || "UPI",
      paidAt: new Date().toISOString(),
    };
    await writeAll(all);
    return all[idx];
  });

  if (!updated) return null;

  await updateLeadByPhone(updated.phone, {
    activity: `Q-Minds ₹9 Clarity Call PAID (${updated.regId}) · Appointment: ${updated.callDate} ${updated.slot}${updated.paymentId ? ` · Ref ${updated.paymentId}` : ""}`,
    extra: {
      "Clarity Call Fee": `₹9 Paid (${updated.paymentMode || "Online"})`,
      "Clarity Payment Ref": updated.paymentId || updated.txnid,
    },
  }).catch(() => {});

  await recordAuditLog({
    action: "CREATE",
    module: "Q-Minds Clarity Call",
    entityId: updated.regId,
    entityName: `${updated.studentName} (${updated.parentName})`,
    summary: `₹9 Clarity Call confirmed (${updated.regId}) for ${updated.callDate} ${updated.slot} · ${updated.location}`,
    performedBy: "Easebuzz",
    newData: { regId: updated.regId, amount: 9, paymentId: updated.paymentId, callDate: updated.callDate, slot: updated.slot },
  }).catch(() => {});

  await sendConfirmations(updated);
  return updated;
}

export async function markClarityBookingFailed(txnid: string): Promise<ClarityCallBooking | null> {
  return locked(async () => {
    const all = await readAll();
    const idx = all.findIndex((b) => b.txnid === txnid);
    if (idx < 0) return null;
    if (all[idx].status === "Paid") return all[idx];
    all[idx] = { ...all[idx], status: "Failed" };
    await writeAll(all);
    return all[idx];
  });
}
