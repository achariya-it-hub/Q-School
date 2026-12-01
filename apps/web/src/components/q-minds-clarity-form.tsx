"use client";

import { useEffect, useState } from "react";
import { ADMISSION_CENTRES } from "@qschool/shared";

const SLOTS = [
  "10:00 AM – 10:15 AM",
  "11:30 AM – 11:45 AM",
  "02:30 PM – 02:45 PM",
  "04:30 PM – 04:45 PM",
  "06:30 PM – 06:45 PM",
] as const;

const field =
  "h-[46px] w-full rounded-xl border border-[#dce8e4] bg-white px-4 text-sm text-brand-ink outline-none transition focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/20";

interface ConfirmedBooking {
  regId: string;
  parentName: string;
  studentName: string;
  studentAge: string;
  location: string;
  callDate: string;
  slot: string;
  amount: number;
  status: string;
  paymentId?: string;
}

export function QMindsClarityForm({ id = "clarity-call-form" }: { id?: string }) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [slot, setSlot] = useState<string>(SLOTS[0]);
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);
  const [paymentWarning, setPaymentWarning] = useState("");
  const [track, setTrack] = useState<Record<string, string>>({});
  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    const today = new Date();
    setMinDate(today.toISOString().slice(0, 10));

    const q = new URLSearchParams(window.location.search);
    const t: Record<string, string> = {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "ref"]) {
      const v = q.get(k);
      if (v) t[k] = v;
    }
    setTrack(t);

    const booked = q.get("booked");
    const payment = q.get("payment");
    const regId = q.get("regId");
    if (booked === "1" && regId) {
      fetch(`/api/q-minds/clarity-call?regId=${encodeURIComponent(regId)}`, { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => {
          if (d?.ok && d.booking) {
            setConfirmed(d.booking);
            setStatus("done");
          }
        })
        .catch(() => {});
    } else if (payment === "failed") {
      setPaymentWarning("Payment was cancelled or could not be completed. You can retry your ₹9 clarity call booking below.");
    }
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    setPaymentWarning("");
    const f = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/q-minds/clarity-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parentName: f.get("parentName"),
          studentName: f.get("studentName"),
          studentAge: f.get("studentAge"),
          phone: f.get("phone"),
          email: f.get("email"),
          location: f.get("location"),
          callDate: f.get("callDate"),
          slot,
          consent: f.get("consent") === "on",
          website: f.get("website"), // honeypot
          ...track,
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j.paymentUrl) {
        window.location.href = j.paymentUrl;
        return;
      }
      setError(j.error || "Could not start payment. Please try again.");
      setStatus("error");
    } catch {
      setError("We couldn't reach the server. Please check your connection and try again.");
      setStatus("error");
    }
  }

  if (status === "done" && confirmed) {
    const waText = encodeURIComponent(
      `Hi Q-School, my Q-Minds ₹9 Clarity Call is booked!\nRegistration ID: ${confirmed.regId}\nParent: ${confirmed.parentName}\nStudent: ${confirmed.studentName} (Age ${confirmed.studentAge})\nAppointment: ${confirmed.callDate} (${confirmed.slot})\nLocation: ${confirmed.location}`,
    );
    return (
      <div id={id} className="rounded-3xl border-2 border-brand-teal bg-white p-7 text-center shadow-2xl sm:p-9">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-teal100 text-3xl font-black text-brand-deep">
          ✓
        </span>
        <span className="mt-4 inline-block rounded-full bg-[#EAF7EA] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0A7F0A]">
          ₹{confirmed.amount} Payment Confirmed
        </span>
        <h3 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-brand-deep">
          THANK YOU! YOUR CLARITY CALL IS BOOKED.
        </h3>
        <p className="mx-auto mt-2 max-w-lg text-[15px] leading-relaxed text-[#334b45]">
          Our Q-School team will connect with you at your confirmed appointment time to explain the programme and guide you through the enrolment process.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-[#CFE3DD] bg-[#F4FAF8] p-5 text-left text-sm sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5d716b]">Registration ID</p>
            <p className="font-mono font-extrabold text-brand-deep">{confirmed.regId}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5d716b]">Payment Reference</p>
            <p className="font-mono font-bold text-brand-teal">{confirmed.paymentId || "Confirmed (₹9)"}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5d716b]">Appointment Date &amp; Slot</p>
            <p className="font-bold text-brand-deep">
              {confirmed.callDate} · {confirmed.slot}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5d716b]">Student &amp; Location</p>
            <p className="font-bold text-brand-deep">
              {confirmed.studentName} (Age {confirmed.studentAge}) · {confirmed.location}
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs text-[#5d716b]">
          Your registration ID, payment confirmation and appointment details are shared via email &amp; WhatsApp.
        </p>

        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <a
            href={`https://wa.me/919944454840?text=${waText}`}
            target="_blank"
            rel="noreferrer"
            className="btn-3d btn-3d-teal inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-extrabold"
          >
            Save / Share on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <form id={id} onSubmit={onSubmit} className="space-y-4 rounded-3xl border border-[#CFE3DD] bg-white p-6 text-brand-ink shadow-2xl sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef3f1] pb-4">
        <div>
          <span className="inline-block rounded-full bg-[#FFF8E1] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#8A5A00]">
            15-Minute Personalised Clarity Call
          </span>
          <h3 className="mt-2 text-xl font-extrabold text-brand-deep sm:text-2xl">Clarity Call Registration</h3>
        </div>
        <div className="flex flex-col items-center justify-center rounded-2xl bg-brand-deep px-5 py-2.5 text-center text-white shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#2BD6B4]">Registration Fee</p>
          <p className="mt-0.5 text-2xl font-black leading-none">₹9</p>
        </div>
      </div>

      {paymentWarning && (
        <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[13px] font-semibold text-amber-800">
          {paymentWarning}
        </p>
      )}

      {/* Honeypot */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="qm-parent" className="mb-1.5 block whitespace-nowrap text-xs font-bold text-[#41564f]">
            Parent / Guardian Name <span className="text-red-500">*</span>
          </label>
          <input id="qm-parent" name="parentName" required maxLength={120} placeholder="Full name" autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor="qm-student" className="mb-1.5 block whitespace-nowrap text-xs font-bold text-[#41564f]">
            Student Name <span className="text-red-500">*</span>
          </label>
          <input id="qm-student" name="studentName" required maxLength={120} placeholder="Student's full name" className={field} />
        </div>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-12">
        <div className="sm:col-span-4">
          <label htmlFor="qm-age" className="mb-1.5 block whitespace-nowrap text-xs font-bold text-[#41564f]">
            Student Age <span className="text-red-500">*</span>
          </label>
          <input id="qm-age" name="studentAge" required type="number" min={5} max={25} placeholder="e.g. 10" className={field} />
        </div>
        <div className="sm:col-span-8">
          <label htmlFor="qm-phone" className="mb-1.5 block whitespace-nowrap text-xs font-bold text-[#41564f]">
            Mobile / WhatsApp Number <span className="text-red-500">*</span>
          </label>
          <input
            id="qm-phone"
            name="phone"
            required
            type="tel"
            inputMode="tel"
            pattern="[0-9+ \-]{10,16}"
            title="Enter a 10-digit mobile number"
            placeholder="10-digit mobile / WhatsApp number"
            autoComplete="tel"
            className={field}
          />
        </div>
      </div>

      <div>
        <label htmlFor="qm-email" className="mb-1.5 block whitespace-nowrap text-xs font-bold text-[#41564f]">
          Email Address <span className="text-red-500">*</span>
        </label>
        <input id="qm-email" name="email" required type="email" maxLength={160} placeholder="you@example.com" autoComplete="email" className={field} />
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="qm-loc" className="mb-1.5 block whitespace-nowrap text-xs font-bold text-[#41564f]">
            Preferred Location <span className="text-red-500">*</span>
          </label>
          <select id="qm-loc" name="location" required defaultValue="" className={`${field} text-[#41564f]`}>
            <option value="" disabled>
              Select preferred location
            </option>
            {ADMISSION_CENTRES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
            <option value="Live Online">Live Online</option>
          </select>
        </div>
        <div>
          <label htmlFor="qm-date" className="mb-1.5 block whitespace-nowrap text-xs font-bold text-[#41564f]">
            Preferred Clarity Call Date <span className="text-red-500">*</span>
          </label>
          <input id="qm-date" name="callDate" required type="date" min={minDate} className={field} />
        </div>
      </div>

      <div>
        <span className="mb-2 block text-xs font-bold text-[#41564f]">
          Select Your 15-Minute Appointment Slot <span className="text-red-500">*</span>
        </span>
        <div className="flex flex-wrap gap-2">
          {SLOTS.map((s) => {
            const on = slot === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setSlot(s)}
                className={`min-w-[165px] flex-1 rounded-xl border px-3 py-2.5 text-center text-xs font-bold transition ${
                  on
                    ? "border-brand-teal bg-brand-deep text-[#2BD6B4] shadow"
                    : "border-[#dce8e4] bg-[#F8FCFB] text-[#41564f] hover:border-brand-teal"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex items-start gap-2.5 text-[12px] leading-relaxed text-[#5d716b]">
        <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 shrink-0 accent-[#0E937E]" />
        <span>
          I consent to be contacted by the Q-School team via phone, WhatsApp and email, and I accept the booking terms (₹9 is exclusively for clarity-call registration and is not the workshop fee, an advance payment or an instalment).
        </span>
      </label>

      <button
        type="submit"
        disabled={status === "loading"}
        className="btn-3d btn-3d-teal w-full rounded-xl py-4 text-sm font-extrabold uppercase tracking-wide disabled:opacity-70 sm:text-[15px]"
      >
        {status === "loading" ? "Redirecting to secure payment…" : "PAY ₹9 & CONFIRM YOUR BOOKING"}
      </button>

      <p className="text-center text-[11.5px] text-[#6b807b]">
        Secured by Easebuzz Payment Gateway · UPI, Cards &amp; Net Banking accepted
      </p>
      {status === "error" && (
        <p role="alert" className="text-center text-[13px] font-semibold text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}
