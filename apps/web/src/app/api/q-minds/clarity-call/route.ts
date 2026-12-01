/**
 * Q-Minds ₹9 Clarity Call Registration API.
 *   POST -> validates form, saves Pending booking + CRM lead, initiates Easebuzz ₹9 checkout & returns paymentUrl.
 *   GET ?regId=... -> returns sanitized booking summary for the confirmation screen.
 */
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
      parentName: b.parentName,
      studentName: b.studentName,
      studentAge: b.studentAge,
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

  const parentName = text(body.parentName, 120);
  const studentName = text(body.studentName, 120);
  const studentAge = text(body.studentAge, 40);
  const phone = text(body.phone, 20);
  const email = text(body.email, 160).toLowerCase();
  const locationRaw = text(body.location, 120);
  const callDate = text(body.callDate, 20);
  const slot = text(body.slot, 60);
  const consent = body.consent === true;

  if (!parentName) return NextResponse.json({ error: "Parent / Guardian Name is required" }, { status: 400 });
  if (!studentName) return NextResponse.json({ error: "Student Name is required" }, { status: 400 });
  if (!studentAge) return NextResponse.json({ error: "Student Age is required" }, { status: 400 });
  if (phone.replace(/\D/g, "").length < 10) return NextResponse.json({ error: "Enter a valid 10-digit Mobile / WhatsApp Number" }, { status: 400 });
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Enter a valid Email Address" }, { status: 400 });
  if (!locationRaw) return NextResponse.json({ error: "Preferred Location is required" }, { status: 400 });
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

  const booking = await createClarityBooking({
    parentName,
    studentName,
    studentAge,
    phone,
    email,
    location,
    centreId: matchedCentre?.id,
    callDate,
    slot,
    utm,
  });

  const base = publicBase(req);

  if (easebuzzConfigured()) {
    try {
      const returnUrl = `${base}/api/q-minds/clarity-call/return`;
      const checkout = await initiatePayment({
        txnid: booking.txnid,
        amount: 9,
        productinfo: "Q-Minds Clarity Call Registration",
        firstname: parentName,
        phone,
        email,
        surl: returnUrl,
        furl: returnUrl,
        udf: {
          udf1: booking.regId,
          udf2: callDate,
          udf3: slot,
        },
      });
      return NextResponse.json({ ok: true, regId: booking.regId, paymentUrl: checkout.url });
    } catch (e) {
      return NextResponse.json(
        { error: (e as Error).message || "Could not start the ₹9 payment gateway. Please try again." },
        { status: 502 },
      );
    }
  }

  // In local dev without Easebuzz keys, allow completing the booking cleanly for testing.
  if (process.env.NODE_ENV !== "production") {
    await markClarityBookingPaid(booking.txnid, { paymentId: `DEV-${booking.regId}`, mode: "Test" });
    return NextResponse.json({
      ok: true,
      regId: booking.regId,
      paymentUrl: `${base}/q-minds-for-adults?booked=1&regId=${encodeURIComponent(booking.regId)}#clarity-call`,
    });
  }

  return NextResponse.json(
    { error: "Online payment gateway is being configured. Please call or WhatsApp +91 99444 54840 to confirm your ₹9 clarity call." },
    { status: 503 },
  );
}
