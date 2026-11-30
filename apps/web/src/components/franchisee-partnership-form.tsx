"use client";

import { useEffect, useState } from "react";

const field =
  "w-full rounded-xl border border-[#dce8e4] bg-white px-4 py-3 text-sm text-brand-ink outline-none transition focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/20";

/**
 * Franchisee Partnership application form for /franchisee-partnership.
 * Posts to /api/leads with landing="franchisee", routing straight to the business development / franchisee partnership team.
 */
export function FranchiseePartnershipForm({ id = "apply" }: { id?: string }) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [track, setTrack] = useState<Record<string, string>>({});

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t: Record<string, string> = {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "ref"]) {
      const v = q.get(k);
      if (v) t[k] = v;
    }
    setTrack(t);
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    const f = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          landing: "franchisee",
          name: f.get("applicantName"),
          phone: f.get("phone"),
          email: f.get("email"),
          city: f.get("location"),
          organisation: f.get("organisation"),
          interest: "Franchisee Partnership",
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
          Thank you for your interest in becoming a Q-School Franchisee Partner. Our business development team will contact you shortly.
        </p>
        <div className="mt-6 flex justify-center">
          <a
            href="https://wa.me/919944454840?text=Hi%20Q-School%2C%20I%20just%20submitted%20a%20Franchisee%20Partnership%20application."
            target="_blank"
            rel="noreferrer"
            className="btn-3d btn-3d-teal inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-extrabold"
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
        <h2 className="text-xl font-extrabold text-brand-deep sm:text-2xl">Franchisee Partnership Application</h2>
        <p className="mt-1 text-[13px] text-[#5d716b]">Complete the form below and our business development team will contact you.</p>
      </div>

      {/* Honeypot */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      <div>
        <label htmlFor="fr-name" className="mb-1 block text-xs font-bold text-[#41564f]">
          Applicant name <span className="text-red-500">*</span>
        </label>
        <input id="fr-name" name="applicantName" required maxLength={120} placeholder="Full name" autoComplete="name" className={field} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="fr-phone" className="mb-1 block text-xs font-bold text-[#41564f]">
            Mobile number <span className="text-red-500">*</span>
          </label>
          <input
            id="fr-phone"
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
          <label htmlFor="fr-email" className="mb-1 block text-xs font-bold text-[#41564f]">
            Email address <span className="text-red-500">*</span>
          </label>
          <input id="fr-email" name="email" required type="email" maxLength={160} placeholder="you@example.com" autoComplete="email" className={field} />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="fr-location" className="mb-1 block text-xs font-bold text-[#41564f]">
            Preferred city / location <span className="text-red-500">*</span>
          </label>
          <input id="fr-location" name="location" required maxLength={100} placeholder="e.g. Chennai, Bengaluru" className={field} />
        </div>
        <div>
          <label htmlFor="fr-org" className="mb-1 block text-xs font-bold text-[#41564f]">
            Organisation name <span className="font-normal text-[#6b807b]">(optional)</span>
          </label>
          <input id="fr-org" name="organisation" maxLength={160} placeholder="School / trust / company" className={field} />
        </div>
      </div>

      <div>
        <label htmlFor="fr-details" className="mb-1 block text-xs font-bold text-[#41564f]">
          Enquiry details <span className="font-normal text-[#6b807b]">(optional)</span>
        </label>
        <textarea
          id="fr-details"
          name="message"
          rows={3}
          maxLength={500}
          placeholder="Tell us about your location, space or background in education"
          className={`${field} resize-none`}
        />
      </div>

      <label className="flex items-start gap-2.5 text-[12px] leading-relaxed text-[#5d716b]">
        <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 shrink-0 accent-[#0E937E]" />
        <span>I agree to be contacted by the Q-School business development team via phone, WhatsApp or email regarding this partnership application.</span>
      </label>

      <button type="submit" disabled={status === "loading"} className="btn-3d btn-3d-teal w-full rounded-xl py-3.5 text-[15px] font-extrabold disabled:opacity-70">
        {status === "loading" ? "Submitting…" : "Submit Application"}
      </button>
      {status === "error" && <p role="alert" className="text-center text-[13px] font-semibold text-red-600">{error}</p>}
    </form>
  );
}
