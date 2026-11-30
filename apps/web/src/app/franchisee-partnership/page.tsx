import type { Metadata } from "next";
import { FranchiseePartnershipForm } from "@/components/franchisee-partnership-form";
import { Icon } from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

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

const HIGHLIGHTS = [
  { t: "Proven curriculum & BMIT", d: "Structured programmes for ages 6–14 backed by our BMIT assessment and Q-5D™ framework." },
  { t: "Faculty training & certification", d: "Complete mentor onboarding, teaching playbooks and ongoing academic guidance from Q-School." },
  { t: "Integrated ERP & LMS platform", d: "Manage leads, BMIT bookings, admissions, fees, GST invoices and student progress in one system." },
  { t: "Brand & launch support", d: "Centre setup guidelines, marketing collateral and launch assistance for your city." },
];

const STEPS = [
  { t: "Submit application", d: "Complete the franchisee partnership application form on this page." },
  { t: "Discovery call", d: "Our business development team connects with you to discuss your city and goals." },
  { t: "Model & location review", d: "Review space requirements, investment structure and territory availability." },
  { t: "Launch your centre", d: "Complete training, centre setup and open admissions with Q-School support." },
];

export default function FranchiseePartnershipPage() {
  return (
    <>
      <SiteHeader />

      <main className="bg-[#f4faf8] pb-24 md:pb-0">
        {/* Hero + form */}
        <section className="bg-brand-deep py-12 text-white lg:py-16">
          <div className="container-qs grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-block rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#2BD6B4]">
                Franchisee Partnership
              </span>
              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                Partner with Q-School. <span className="text-[#2BD6B4]">Shape the Future of Education.</span>
              </h1>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/85">
                Join Q-School in its mission to transform education and develop future-ready learners. Become a franchisee partner and explore the opportunity to bring Q-School&apos;s innovative learning ecosystem to your location.
              </p>
              <p className="mt-3 max-w-xl text-base text-white/75">
                Complete the form below and our business development team will contact you.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Structured learning programmes for children aged 6–14",
                  "End-to-end academic, technology and launch support",
                  "Dedicated business development and centre onboarding team",
                ].map((x) => (
                  <li key={x} className="flex items-start gap-3 text-[15px] text-white/90">
                    <span className="icon-3d mt-0.5 h-6 w-6 shrink-0 rounded-full" style={{ ["--c" as string]: "#0E937E" }}>
                      <Icon name="check" size={14} strokeWidth={3} className="text-white" />
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={`tel:${PHONE.replace(/\s/g, "")}`} className="btn-3d btn-3d-mint inline-flex items-center rounded-xl px-5 py-3 text-sm font-extrabold text-brand-deep">
                  Call {PHONE}
                </a>
                <a href={WHATSAPP} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-xl border border-white/30 px-5 py-3 text-sm font-bold text-white hover:bg-white/10">
                  Chat on WhatsApp
                </a>
              </div>
            </div>
            <div className="lg:col-span-5">
              <FranchiseePartnershipForm />
            </div>
          </div>
        </section>

        {/* Why partner with Q-School */}
        <section className="container-qs py-14">
          <h2 className="text-2xl font-extrabold text-brand-deep sm:text-3xl">What Q-School partners receive</h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HIGHLIGHTS.map((h) => (
              <div key={h.t} className="rounded-2xl border border-[#CFE3DD] bg-white p-5 shadow-sm">
                <h3 className="text-base font-extrabold text-brand-deep">{h.t}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#41564f]">{h.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Partnership process */}
        <section className="bg-white py-14">
          <div className="container-qs">
            <h2 className="text-2xl font-extrabold text-brand-deep sm:text-3xl">How the partnership works</h2>
            <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s.t} className="flex gap-4 rounded-2xl border border-[#E2ECE9] bg-[#F8FCFB] p-5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-deep text-sm font-black text-[#2BD6B4]">{i + 1}</span>
                  <div>
                    <h3 className="font-extrabold text-brand-deep">{s.t}</h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-[#41564f]">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-brand-deep py-12 text-center text-white">
          <div className="container-qs">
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
