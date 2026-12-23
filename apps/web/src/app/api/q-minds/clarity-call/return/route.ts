/**
 * Easebuzz browser return handler (surl & furl) for Q-Minds ₹9 Clarity Call bookings.
 * Verifies Easebuzz's reverse SHA-512 hash, marks the booking Paid/Failed, and redirects back to the landing page.
 */
import { NextResponse } from "next/server";
import { easebuzzModeFor, publicBase, verifyResponse } from "@/lib/payments/easebuzz";
import { getClarityBookingByTxn, markClarityBookingFailed, markClarityBookingPaid, sendConfirmations } from "@/lib/q-minds/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const base = publicBase(req);
  const raw = await req.text();
  const params: Record<string, string> = {};
  for (const [k, v] of new URLSearchParams(raw)) params[k] = v;

  const txnid = params.txnid || "";
  const returnPage = params.udf5 === "qminds-workshop" ? "qminds-workshop" : "q-minds-for-adults";
  const existing = txnid ? await getClarityBookingByTxn(txnid).catch(() => null) : null;
  const regId = params.udf1 || existing?.regId || "";

  if (!verifyResponse(params)) {
    return NextResponse.redirect(`${base}/${returnPage}?payment=failed&regId=${encodeURIComponent(regId)}#clarity-call`, 303);
  }

  const status = (params.status || "").toLowerCase();
  if (status === "success") {
    const paymentId = params.easepayid || params.bank_ref_num || txnid;
    const mode = easebuzzModeFor(params.mode);
    const paid = await markClarityBookingPaid(txnid, { paymentId, mode }).catch(() => null);
    const finalId = paid?.regId || regId;

    // If DB was unavailable during checkout/return, still trigger best-effort WhatsApp/email confirmation.
    if (!paid) {
      await sendConfirmations({
        regId: finalId || txnid,
        txnid,
        parentName: params.firstname || "Participant",
        studentName: params.firstname || "Participant",
        studentAge: params.udf4 || "",
        phone: params.phone || "",
        email: params.email || "",
        location: "Adyar, Chennai",
        callDate: params.udf2 || "",
        slot: params.udf3 || "",
        amount: 9,
        status: "Paid",
        paymentId,
        paymentMode: mode,
        paidAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      }).catch(() => {});
    }

    const qs = new URLSearchParams({
      booked: "1",
      regId: finalId,
      name: paid?.parentName || params.firstname || "",
      age: paid?.studentAge || params.udf4 || "",
      date: paid?.callDate || params.udf2 || "",
      slot: paid?.slot || params.udf3 || "",
      phone: paid?.phone || params.phone || "",
      pid: paymentId,
    });
    return NextResponse.redirect(`${base}/${returnPage}?${qs.toString()}#clarity-call`, 303);
  }

  await markClarityBookingFailed(txnid).catch(() => {});
  return NextResponse.redirect(`${base}/${returnPage}?payment=failed&regId=${encodeURIComponent(regId)}#clarity-call`, 303);
}
