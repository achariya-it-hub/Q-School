/**
 * Q-Minds ₹9 Clarity Call Registration API.
 *   POST -> validates form, saves Pending booking + CRM lead, initiates Easebuzz ₹9 checkout & returns paymentUrl.
 *   GET ?regId=... -> returns sanitized booking summary for the confirmation screen.
 */
import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { ADMISSION_CENTRES } from "@qschool/shared";
import { clientIp, rateLimited } from "@/lib/rate-limit";
import { easebuzzConfigured, initiatePayment, publicBase } from "@/lib/payments/easebuzz";
import { CLARITY_SLOTS, createClarityBooking, getClarityBooking, markClarityBookingPaid } from "@/lib/q-minds/store";

export const dynamic = "force-dynamic";

const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

export async function GET(req: Request) {
  const regId = new URL(req.url).searchParams.get("regId")?.trim() || "";
  if (!regId) return NextResponse.json({ error: "regId is required" }, { status: 400 });
  const b = await getClarityBooking(regId);
  if (!b) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  return NextResponse.json({
    ok: true,
    booking: {
      regId: b.regId,
      fullName: b.parentName,
      parentName: b.parentName,
      studentName: b.studentName,
      age: b.studentAge,
      studentAge: b.studentAge,
      phone: b.phone,
      location: b.location,
      callDate: b.callDate,
      slot: b.slot,
      amount: b.amount,
      status: b.status,
      paymentId: b.paymentId,
      paidAt: b.paidAt,
    },
  });
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Honeypot
  if (text(body.website, 200)) return NextResponse.json({ ok: true });

  if (rateLimited(`qminds-clarity:${clientIp(req)}`, 8, 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute and try again." }, { status: 429 });
  }

  const fullName = text(body.fullName || body.parentName, 120);
  const studentName = text(body.studentName || fullName, 120);
  const age = text(body.age || body.studentAge, 40);
  const phone = text(body.phone, 20);
  const email = text(body.email, 160).toLowerCase();
  const locationRaw = text(body.location, 120) || "Adyar, Chennai";
  const callDate = text(body.callDate, 20);
  const slot = text(body.slot, 60);
  const consent = body.consent === true;

  if (!fullName) return NextResponse.json({ error: "Full Name is required" }, { status: 400 });
  if (!age) return NextResponse.json({ error: "Age is required" }, { status: 400 });
  if (phone.replace(/\D/g, "").length < 10) return NextResponse.json({ error: "Enter a valid 10-digit Mobile / WhatsApp Number" }, { status: 400 });
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Enter a valid Email Address" }, { status: 400 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(callDate)) return NextResponse.json({ error: "Select a Preferred Clarity Call Date" }, { status: 400 });
  if (!slot || !(CLARITY_SLOTS as readonly string[]).includes(slot)) {
    return NextResponse.json({ error: "Select one of the 15-minute appointment slots" }, { status: 400 });
  }
  if (!consent) return NextResponse.json({ error: "Please accept the contact consent and booking terms" }, { status: 400 });

  const matchedCentre = ADMISSION_CENTRES.find((c) => c.id === locationRaw || c.name === locationRaw);
  const location = matchedCentre ? matchedCentre.name : locationRaw;

  const utm: Record<string, string> = {};
  for (const [k, label] of [
    ["utm_source", "UTM Source"],
    ["utm_medium", "UTM Medium"],
    ["utm_campaign", "UTM Campaign"],
    ["ref", "Referred By"],
  ] as const) {
    const v = text(body[k], 100);
    if (v) utm[label] = v;
  }

  const suffix = randomBytes(3).toString("hex").toUpperCase();
  const regId = `QM-${new Date().getFullYear()}-${suffix}`;
  const txnid = `QMCALL_${suffix}_${Date.now().toString().slice(-6)}`;

  const sourcePathRaw = text(body.sourcePath, 80);
  const referer = req.headers.get("referer") || "";
  const returnPage =
    sourcePathRaw.includes("qminds-workshop") || referer.includes("qminds-workshop")
      ? "qminds-workshop"
      : "q-minds-for-adults";

  // Best-effort DB + CRM save: never block the ₹9 Easebuzz payment if Postgres is temporarily unavailable.
  try {
    await createClarityBooking({
      regId,
      txnid,
      parentName: fullName,
      studentName,
      studentAge: age,
      phone,
      email,
      location,
      centreId: matchedCentre?.id ?? "ad",
      callDate,
      slot,
      utm,
    });
  } catch (err) {
    console.error("[q-minds] createClarityBooking failed (continuing to payment):", err);
  }

  const base = publicBase(req);

  if (easebuzzConfigured()) {
    try {
      const returnUrl = `${base}/api/q-minds/clarity-call/return`;
      const checkout = await initiatePayment({
        txnid,
        amount: 9,
        productinfo: "QMinds Adults Clarity Call",
        firstname: fullName,
        phone,
        email,
        surl: returnUrl,
        furl: returnUrl,
        udf: {
          udf1: regId,
          udf2: callDate,
          udf3: slot.replace(/[^A-Za-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(),
          udf4: age.replace(/[^A-Za-z0-9 ]/g, "").slice(0, 10),
          udf5: returnPage,
        },
      });
      return NextResponse.json({ ok: true, regId, paymentUrl: checkout.url });
    } catch (e) {
      return NextResponse.json(
        { error: (e as Error).message || "Could not start the ₹9 payment gateway. Please try again." },
        { status: 502 },
      );
    }
  }

  // In local dev without Easebuzz keys, allow completing the booking cleanly for testing.
  if (process.env.NODE_ENV !== "production") {
    await markClarityBookingPaid(txnid, { paymentId: `DEV-${regId}`, mode: "Test" }).catch(() => {});
    return NextResponse.json({
      ok: true,
      regId,
      paymentUrl: `${base}/${returnPage}?booked=1&regId=${encodeURIComponent(regId)}#clarity-call`,
    });
  }

  return NextResponse.json(
    { error: "Online payment gateway is being configured. Please call or WhatsApp +91 99444 54840 to confirm your ₹9 clarity call." },
    { status: 503 },
  );
}
