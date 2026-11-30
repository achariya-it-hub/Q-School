import type { Metadata } from "next";
import { FranchiseeInteractiveSections } from "@/components/franchisee-interactive";
import { FranchiseePartnershipForm } from "@/components/franchisee-partnership-form";
import { Icon } from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { QuantumAtomOrbital, QuantumWaveStream } from "@/components/ui/quantum-effects";

export const metadata: Metadata = {
  title: "Franchisee Partnership | Partner with Q-School",
  description:
    "Join Q-School in its mission to transform education and develop future-ready learners. Become a franchisee partner and bring Q-School’s innovative learning ecosystem to your location.",
  alternates: { canonical: "/franchisee-partnership" },
  openGraph: {
    title: "Partner with Q-School. Shape the Future of Education.",
    description: "Become a Q-School franchisee partner. Complete the application form and our business development team will contact you.",
    type: "website",
  },
};

const PHONE = "+91 99444 54840";
const WHATSAPP = "https://wa.me/919944454840?text=Hi%20Q-School%2C%20I%20am%20interested%20in%20a%20Franchisee%20Partnership.";

const TRUST = [
  { v: "Ages 6–14", l: "Structured Programmes" },
  { v: "ERP + LMS", l: "Complete Tech Stack" },
  { v: "100%", l: "Faculty Certification" },
  { v: "End-to-End", l: "Launch Support" },
];

export default function FranchiseePartnershipPage() {
  return (
    <>
      <SiteHeader />

      <main className="bg-[#f4faf8] pb-24 md:pb-0">
        {/* Hero + form */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#03221E] via-[#054038] to-[#085A4E] py-12 text-white lg:py-16">
          <QuantumWaveStream theme="dark" className="opacity-65" />
          <QuantumAtomOrbital theme="dark" size={420} className="pointer-events-none absolute -right-24 -top-24 opacity-35" />
          <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-[#FFC845]/10 blur-3xl" aria-hidden />

          <div className="container-qs relative z-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD875]/35 bg-[#FFC845]/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#FFD875]">
                <span className="h-2 w-2 rounded-full bg-[#FFD875] animate-pulse" />
                Franchisee Partnership Opportunity
              </span>
              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                Partner with Q-School. <span className="text-[#2BD6B4]">Shape the Future of Education.</span>
              </h1>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/90">
                Join Q-School in its mission to transform education and develop future-ready learners. Become a franchisee partner and explore the opportunity to bring Q-School&apos;s innovative learning ecosystem to your location.
              </p>
              <p className="mt-3 max-w-xl text-base text-white/75">
                Complete the form below and our business development team will contact you.
              </p>

              {/* Highlights strip */}
              <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {TRUST.map((t) => (
                  <div key={t.l} className="rounded-2xl border border-white/15 bg-white/10 px-3.5 py-3 backdrop-blur-sm">
                    <p className="text-base font-extrabold text-[#2BD6B4]">{t.v}</p>
                    <p className="text-[11.5px] font-medium text-white/75">{t.l}</p>
                  </div>
                ))}
              </div>

              <ul className="mt-6 space-y-2.5">
                {[
                  "Proven curriculum backed by BMIT diagnostics & Q-5D™ methodology",
                  "Integrated Q-School ERP, CRM, billing & mobile app included",
                  "Dedicated business development & centre onboarding team",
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
              <FranchiseePartnershipForm />
            </div>
          </div>
        </section>

        <FranchiseeInteractiveSections />

        {/* Final CTA */}
        <section className="relative overflow-hidden bg-brand-deep py-14 text-center text-white">
          <QuantumWaveStream theme="dark" className="opacity-50" />
          <div className="container-qs relative z-10">
            <h2 className="text-2xl font-extrabold sm:text-3xl">Bring Q-School to your city</h2>
            <p className="mt-2 text-white/80">Submit your partnership application and our business development team will reach out shortly.</p>
            <a href="#apply" className="btn-3d btn-3d-mint mt-6 inline-flex items-center rounded-xl px-7 py-3.5 text-sm font-extrabold text-brand-deep">
              Submit Application
            </a>
          </div>
        </section>
      </main>

      <SiteFooter stickyCtaSpace />

      {/* Mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e2ece9] bg-white/95 p-3 backdrop-blur md:hidden">
        <a href="#apply" className="btn-3d btn-3d-teal flex w-full items-center justify-center rounded-xl py-3.5 text-sm font-extrabold">
          Submit Application
        </a>
      </div>
    </>
  );
}
