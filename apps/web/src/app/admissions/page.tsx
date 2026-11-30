import type { Metadata } from "next";
import { AdmissionEnquiryForm } from "@/components/admission-enquiry-form";
import { AdmissionsInteractiveSections } from "@/components/admissions-interactive";
import { Icon } from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { QuantumAtomOrbital, QuantumWaveStream } from "@/components/ui/quantum-effects";

export const metadata: Metadata = {
  title: "Admission | Unlock Your Child’s True Potential with Q-School",
  description:
    "Give your child the opportunity to discover their unique abilities, develop essential life skills and prepare for the future through Q-School’s innovative learning programmes.",
  alternates: { canonical: "/admissions" },
  openGraph: {
    title: "Unlock Your Child’s True Potential with Q-School",
    description: "Complete the admission application form and our admission team will contact you.",
    type: "website",
  },
};

const PHONE = "+91 99444 54840";
const WHATSAPP = "https://wa.me/919944454840?text=Hi%20Q-School%2C%20I%20want%20to%20know%20about%20admissions.";

const STATS = [
  { v: "25,000+", l: "Learners Guided" },
  { v: "4.9 / 5", l: "Parent Rating" },
  { v: "Max 15", l: "Students / Batch" },
  { v: "6 – 14", l: "Years Age Group" },
];

export default function AdmissionsLanding() {
  return (
    <>
      <SiteHeader />

      <main className="bg-[#f4faf8] pb-24 md:pb-0">
        {/* Hero + form */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#03221E] via-[#054038] to-[#085A4E] py-12 text-white lg:py-16">
          <QuantumWaveStream theme="dark" className="opacity-65" />
          <QuantumAtomOrbital theme="dark" size={420} className="pointer-events-none absolute -right-24 -top-24 opacity-35" />
          <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-[#2BD6B4]/15 blur-3xl" aria-hidden />

          <div className="container-qs relative z-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#2BD6B4]/35 bg-[#2BD6B4]/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#2BD6B4]">
                <span className="h-2 w-2 rounded-full bg-[#2BD6B4] animate-pulse" />
                Admissions Open · Ages 6–14
              </span>
              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                Unlock Your Child&apos;s True Potential with <span className="text-[#2BD6B4]">Q-School</span>
              </h1>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/90">
                Give your child the opportunity to discover their unique abilities, develop essential life skills and prepare for the future through Q-School&apos;s innovative learning programmes.
              </p>
              <p className="mt-3 max-w-xl text-base text-white/75">
                Complete the form below and our admission team will contact you.
              </p>

              {/* Trust stats strip */}
              <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {STATS.map((s) => (
                  <div key={s.l} className="rounded-2xl border border-white/15 bg-white/10 px-3.5 py-3 backdrop-blur-sm">
                    <p className="text-lg font-extrabold text-[#2BD6B4]">{s.v}</p>
                    <p className="text-[11.5px] font-medium text-white/75">{s.l}</p>
                  </div>
                ))}
              </div>

              <ul className="mt-6 space-y-2.5">
                {[
                  "Starts with a 1-on-1 BMIT assessment & parent counselling",
                  "Guided personally by the Q-School admission team",
                  "Flexible full or instalment fee options with GST invoice & receipt",
                ].map((x) => (
                  <li key={x} className="flex items-start gap-3 text-[15px] text-white/90">
                    <span className="icon-3d mt-0.5 h-6 w-6 shrink-0 rounded-full" style={{ ["--c" as string]: "#0E937E" }}>
                      <Icon name="check" size={14} strokeWidth={3} className="text-white" />
                    </span>
                    {x}
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap gap-3">
                <a href={`tel:${PHONE.replace(/\s/g, "")}`} className="btn-3d btn-3d-mint inline-flex items-center rounded-xl px-5 py-3 text-sm font-extrabold text-brand-deep">
                  Call {PHONE}
                </a>
                <a href={WHATSAPP} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-xl border border-white/30 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/15">
                  Chat on WhatsApp
                </a>
              </div>
            </div>
            <div className="lg:col-span-5">
              <AdmissionEnquiryForm />
            </div>
          </div>
        </section>

        <AdmissionsInteractiveSections />

        {/* Final CTA */}
        <section className="relative overflow-hidden bg-brand-deep py-14 text-center text-white">
          <QuantumWaveStream theme="dark" className="opacity-50" />
          <div className="container-qs relative z-10">
            <h2 className="text-2xl font-extrabold sm:text-3xl">Ready to unlock your child&apos;s potential?</h2>
            <p className="mt-2 text-white/80">Complete the admission application form and our admission team will contact you shortly.</p>
            <a href="#enquire" className="btn-3d btn-3d-mint mt-6 inline-flex items-center rounded-xl px-7 py-3.5 text-sm font-extrabold text-brand-deep">
              Submit Application
            </a>
          </div>
        </section>
      </main>

      <SiteFooter stickyCtaSpace />

      {/* Mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e2ece9] bg-white/95 p-3 backdrop-blur md:hidden">
        <a href="#enquire" className="btn-3d btn-3d-teal flex w-full items-center justify-center rounded-xl py-3.5 text-sm font-extrabold">
          Submit Application
        </a>
      </div>
    </>
  );
}
