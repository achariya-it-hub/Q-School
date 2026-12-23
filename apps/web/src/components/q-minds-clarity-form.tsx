"use client";

import { useEffect, useState } from "react";

const FORENOON_SLOTS = [
  "10:30–10:45 AM IST",
  "11:30–11:45 AM IST",
  "12:30–12:45 PM IST",
] as const;

const AFTERNOON_SLOTS = [
  "2:30–2:45 PM IST",
  "3:30–3:45 PM IST",
] as const;

const field =
  "h-[46px] w-full rounded-xl border border-[#dce8e4] bg-white px-4 text-sm text-brand-ink outline-none transition focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/20";

interface ConfirmedBooking {
  regId: string;
  fullName?: string;
  parentName: string;
  age?: string;
  studentAge: string;
  phone?: string;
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
  const [slot, setSlot] = useState<string>(FORENOON_SLOTS[0]);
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
      const fallbackBooking: ConfirmedBooking = {
        regId,
        fullName: q.get("name") || "Participant",
        parentName: q.get("name") || "Participant",
        age: q.get("age") || "",
        studentAge: q.get("age") || "",
        phone: q.get("phone") || "",
        location: "Adyar, Chennai",
        callDate: q.get("date") || "",
        slot: q.get("slot") || "",
        amount: 9,
        status: "Paid",
        paymentId: q.get("pid") || undefined,
      };
      fetch(`/api/q-minds/clarity-call?regId=${encodeURIComponent(regId)}`, { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => {
          if (d?.ok && d.booking) {
            setConfirmed(d.booking);
          } else {
            setConfirmed(fallbackBooking);
          }
          setStatus("done");
        })
        .catch(() => {
          setConfirmed(fallbackBooking);
          setStatus("done");
        });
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
          fullName: f.get("fullName"),
          age: f.get("age"),
          phone: f.get("phone"),
          email: f.get("email"),
          callDate: f.get("callDate"),
          slot,
          consent: f.get("consent") === "on",
          website: f.get("website"), // honeypot
          sourcePath: window.location.pathname,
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
    const participantName = confirmed.fullName || confirmed.parentName;
    const participantAge = confirmed.age || confirmed.studentAge;
    const phoneDisplay = confirmed.phone || "your registered number";
    const slotText = /IST/i.test(confirmed.slot) ? confirmed.slot : `${confirmed.slot} IST`;
    const waText = encodeURIComponent(
      `Hi Q-School, my Q-Minds for Adults ₹9 Clarity Call is booked!\nRegistration ID: ${confirmed.regId}\nName: ${participantName} (Age ${participantAge})\nAppointment: ${confirmed.callDate} at ${slotText}\nPhone: ${phoneDisplay}`,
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
          YOUR CLARITY CALL IS BOOKED!
        </h3>
        <p className="mx-auto mt-3 max-w-lg text-[15px] font-medium leading-relaxed text-[#1f3b35]">
          Your clarity call is booked for <span className="font-extrabold text-brand-deep">{confirmed.callDate}</span> at{" "}
          <span className="font-extrabold text-brand-deep">{slotText}</span>. Our team will call you on{" "}
          <span className="font-extrabold text-brand-deep">{phoneDisplay}</span>.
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
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5d716b]">Participant</p>
            <p className="font-bold text-brand-deep">
              {participantName} (Age {participantAge})
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5d716b]">Appointment</p>
            <p className="font-bold text-brand-deep">
              {confirmed.callDate} · {slotText}
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs text-[#5d716b]">
          ₹9 is exclusively for clarity-call registration. It is not the workshop fee, an advance payment or an instalment.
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
            Book Your 15-Minute Clarity Call
          </span>
          <h3 className="mt-2 text-xl font-extrabold text-brand-deep sm:text-2xl">Registration Form</h3>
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

      <div className="grid gap-3.5 sm:grid-cols-12">
        <div className="sm:col-span-8">
          <label htmlFor="qm-fullname" className="mb-1.5 block whitespace-nowrap text-xs font-bold text-[#41564f]">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input id="qm-fullname" name="fullName" required maxLength={120} placeholder="Your full name" autoComplete="name" className={field} />
        </div>
        <div className="sm:col-span-4">
          <label htmlFor="qm-age" className="mb-1.5 block whitespace-nowrap text-xs font-bold text-[#41564f]">
            Age <span className="text-red-500">*</span>
          </label>
          <input id="qm-age" name="age" required type="number" min={18} max={99} placeholder="e.g. 32" className={field} />
        </div>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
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
        <div>
          <label htmlFor="qm-email" className="mb-1.5 block whitespace-nowrap text-xs font-bold text-[#41564f]">
            Email Address <span className="text-red-500">*</span>
          </label>
          <input id="qm-email" name="email" required type="email" maxLength={160} placeholder="you@example.com" autoComplete="email" className={field} />
        </div>
      </div>

      <div>
        <label htmlFor="qm-date" className="mb-1.5 block whitespace-nowrap text-xs font-bold text-[#41564f]">
          Preferred Clarity-Call Date <span className="text-red-500">*</span>
        </label>
        <input id="qm-date" name="callDate" required type="date" min={minDate} className={field} />
      </div>

      <div className="space-y-3">
        <p className="text-xs font-bold text-[#41564f]">
          Select Your 15-Minute Appointment Slot <span className="text-red-500">*</span>
        </p>

        {/* Forenoon Slots */}
        <div>
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#668079]">Forenoon</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {FORENOON_SLOTS.map((s) => {
              const active = slot === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSlot(s)}
                  className={`flex min-h-[42px] items-center justify-center rounded-xl border px-3 py-2 text-center text-[12px] font-bold transition ${
                    active
                      ? "border-brand-deep bg-brand-deep text-white shadow-sm"
                      : "border-[#dce8e4] bg-[#f7faf9] text-brand-ink hover:border-brand-teal hover:bg-[#eef8f5]"
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>

        {/* Afternoon Slots */}
        <div>
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#668079]">Afternoon</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {AFTERNOON_SLOTS.map((s) => {
              const active = slot === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSlot(s)}
                  className={`flex min-h-[42px] items-center justify-center rounded-xl border px-3 py-2 text-center text-[12px] font-bold transition ${
                    active
                      ? "border-brand-deep bg-brand-deep text-white shadow-sm"
                      : "border-[#dce8e4] bg-[#f7faf9] text-brand-ink hover:border-brand-teal hover:bg-[#eef8f5]"
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs leading-relaxed text-[#41564f]">
        <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#b8d3cb] accent-brand-teal" />
        <span>
          I agree that Q-School may contact me about this booking by phone, WhatsApp or email. I understand that ₹9 covers the clarity call only.
        </span>
      </label>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] font-semibold text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="btn-3d btn-3d-teal w-full rounded-xl py-4 text-sm font-extrabold uppercase tracking-wide disabled:opacity-60"
      >
        {status === "loading" ? "Redirecting to Secure ₹9 Checkout…" : "BOOK MY CLARITY CALL @ ₹9"}
      </button>

      <p className="text-center text-[11.5px] leading-relaxed text-[#5d716b]">
        ₹9 is exclusively for clarity-call registration. It is not the workshop fee, an advance payment or an instalment.
      </p>
    </form>
  );
}
