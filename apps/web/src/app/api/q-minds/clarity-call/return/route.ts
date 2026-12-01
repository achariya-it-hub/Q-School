/**
 * Easebuzz browser return handler (surl & furl) for Q-Minds ₹9 Clarity Call bookings.
 * Verifies Easebuzz's reverse SHA-512 hash, marks the booking Paid/Failed, and redirects back to /q-minds-for-adults.
 */
import { NextResponse } from "next/server";
import { easebuzzModeFor, publicBase, verifyResponse } from "@/lib/payments/easebuzz";
import { getClarityBookingByTxn, markClarityBookingFailed, markClarityBookingPaid } from "@/lib/q-minds/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const base = publicBase(req);
  const raw = await req.text();
  const params: Record<string, string> = {};
  for (const [k, v] of new URLSearchParams(raw)) params[k] = v;

  const txnid = params.txnid || "";
  const regId = params.udf1 || (txnid ? (await getClarityBookingByTxn(txnid))?.regId : "") || "";

  if (!verifyResponse(params)) {
    return NextResponse.redirect(`${base}/q-minds-for-adults?payment=failed&regId=${encodeURIComponent(regId)}#clarity-call`, 303);
  }

  const status = (params.status || "").toLowerCase();
  if (status === "success") {
    const paid = await markClarityBookingPaid(txnid, {
      paymentId: params.easepayid || params.bank_ref_num || txnid,
      mode: easebuzzModeFor(params.mode),
    });
    const finalId = paid?.regId || regId;
    return NextResponse.redirect(`${base}/q-minds-for-adults?booked=1&regId=${encodeURIComponent(finalId)}#clarity-call`, 303);
  }

  await markClarityBookingFailed(txnid).catch(() => {});
  return NextResponse.redirect(`${base}/q-minds-for-adults?payment=failed&regId=${encodeURIComponent(regId)}#clarity-call`, 303);
}
