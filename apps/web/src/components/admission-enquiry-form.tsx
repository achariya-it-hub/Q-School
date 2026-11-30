"use client";

import { useEffect, useState } from "react";
import { ADMISSION_CENTRES } from "@qschool/shared";

const AGE_GROUPS = ["6–8 years", "9–11 years", "12–14 years"] as const;
const ONLINE = "online";

const field =
  "w-full rounded-xl border border-[#dce8e4] bg-white px-4 py-3 text-sm text-brand-ink outline-none transition focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/20";

/**
 * Admission application form for the /admissions page.
 * Posts to /api/leads, which routes directly to the Q-School admission team in the CRM pipeline.
 */
export function AdmissionEnquiryForm({ id = "enquire" }: { id?: string }) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [ageGroup, setAgeGroup] = useState("");
  const [centre, setCentre] = useState("");
  const [track, setTrack] = useState<Record<string, string>>({});

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t: Record<string, string> = {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "ref"]) {
      const v = q.get(k);
      if (v) t[k] = v;
    }
    setTrack(t);
    const onAge = (ev: Event) => {
      const v = (ev as CustomEvent<string>).detail;
      if (v) setAgeGroup(v);
    };
    const onCentre = (ev: Event) => {
      const v = (ev as CustomEvent<string>).detail;
      if (v) setCentre(v);
    };
    window.addEventListener("qs:select-age", onAge);
    window.addEventListener("qs:select-centre", onCentre);
    return () => {
      window.removeEventListener("qs:select-age", onAge);
      window.removeEventListener("qs:select-centre", onCentre);
    };
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    const f = new FormData(e.currentTarget);
    const centre = String(f.get("centre") || "");
    const centreLabel = centre === ONLINE ? "Live online cohort" : ADMISSION_CENTRES.find((c) => c.id === centre)?.name || "";
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          landing: "admission",
          name: f.get("parentName"),
          phone: f.get("phone"),
          email: f.get("email"),
          childAge: f.get("childAge"),
          interest: ageGroup ? `Admission (${ageGroup})` : "Admission enquiry",
          centreId: centre === ONLINE ? undefined : centre,
          city: centreLabel,
          message: f.get("message"),
          consent: f.get("consent") === "on",
          website: f.get("website"), // honeypot
          ...track,
        }),
      });
      if (res.ok) {
        setStatus("done");
        return;
      }
      const j = await res.json().catch(() => ({}));
      setError(j.error || "Something went wrong. Please try again or call us.");
      setStatus("error");
    } catch {
      setError("We couldn't reach the server. Please check your connection and try again.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div id={id} className="rounded-3xl border border-brand-teal bg-white p-7 text-center shadow-2xl sm:p-9">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-teal100 text-3xl text-brand-deep">✓</span>
        <h3 className="mt-4 text-2xl font-extrabold text-brand-deep">Application Received</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-[#334b45]">
          Thank you for your interest in Q-School. Your application has been received. Our admission team will contact you shortly.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <a href="/admission" className="btn-3d btn-3d-teal inline-flex items-center justify-center rounded-xl px-4 py-3 text-sm font-extrabold">
            Fill the full admission form
          </a>
          <a
            href="https://wa.me/919944454840?text=Hi%20Q-School%2C%20I%20just%20submitted%20an%20admission%20application."
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center rounded-xl border border-brand-teal px-4 py-3 text-sm font-extrabold text-brand-deep hover:bg-brand-teal100"
          >
            Chat on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <form id={id} onSubmit={onSubmit} className="space-y-3.5 rounded-3xl border border-white/30 bg-white p-6 text-brand-ink shadow-2xl sm:p-8">
      <div>
        <h2 className="text-xl font-extrabold text-brand-deep sm:text-2xl">Admission Application Form</h2>
        <p className="mt-1 text-[13px] text-[#5d716b]">Complete the form below and our admission team will contact you.</p>
      </div>

      {/* Honeypot: hidden from people, bots fill it */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      <div>
        <label htmlFor="adm-parent" className="mb-1 block text-xs font-bold text-[#41564f]">
          Parent / guardian name <span className="text-red-500">*</span>
        </label>
        <input id="adm-parent" name="parentName" required maxLength={120} placeholder="Full name" autoComplete="name" className={field} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="adm-phone" className="mb-1 block text-xs font-bold text-[#41564f]">
            Mobile number <span className="text-red-500">*</span>
          </label>
          <input
            id="adm-phone"
            name="phone"
            required
            type="tel"
            inputMode="tel"
            pattern="[0-9+ \-]{10,16}"
            title="Enter a 10-digit mobile number"
            placeholder="10-digit mobile number"
            autoComplete="tel"
            className={field}
          />
        </div>
        <div>
          <label htmlFor="adm-email" className="mb-1 block text-xs font-bold text-[#41564f]">
            Email address <span className="font-normal text-[#6b807b]">(optional)</span>
          </label>
          <input id="adm-email" name="email" type="email" maxLength={160} placeholder="you@example.com" autoComplete="email" className={field} />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="adm-age" className="mb-1 block text-xs font-bold text-[#41564f]">
            Child&apos;s age <span className="text-red-500">*</span>
          </label>
          <select
            id="adm-age"
            name="childAge"
            required
            value={ageGroup}
            onChange={(e) => setAgeGroup(e.target.value)}
            className={`${field} ${ageGroup ? "" : "text-[#6b807b]"}`}
          >
            <option value="" disabled>
              Select age group
            </option>
            {AGE_GROUPS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="adm-centre" className="mb-1 block text-xs font-bold text-[#41564f]">
            Preferred centre <span className="text-red-500">*</span>
          </label>
          <select
            id="adm-centre"
            name="centre"
            required
            value={centre}
            onChange={(e) => setCentre(e.target.value)}
            className={`${field} ${centre ? "" : "text-[#6b807b]"}`}
          >
            <option value="" disabled>
              Select active centre
            </option>
            {ADMISSION_CENTRES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
            <option value={ONLINE}>Live online cohort</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="adm-details" className="mb-1 block text-xs font-bold text-[#41564f]">
          Enquiry details <span className="font-normal text-[#6b807b]">(optional)</span>
        </label>
        <textarea
          id="adm-details"
          name="message"
          rows={3}
          maxLength={500}
          placeholder="Tell us about your child or any questions you have"
          className={`${field} resize-none`}
        />
      </div>

      <label className="flex items-start gap-2.5 text-[12px] leading-relaxed text-[#5d716b]">
        <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 shrink-0 accent-[#0E937E]" />
        <span>I agree to be contacted by the Q-School admission team via phone, WhatsApp or email regarding this application.</span>
      </label>

      <button type="submit" disabled={status === "loading"} className="btn-3d btn-3d-teal w-full rounded-xl py-3.5 text-[15px] font-extrabold disabled:opacity-70">
        {status === "loading" ? "Submitting…" : "Submit Application"}
      </button>
      {status === "error" && <p role="alert" className="text-center text-[13px] font-semibold text-red-600">{error}</p>}
    </form>
  );
}
