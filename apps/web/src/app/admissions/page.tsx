import type { Metadata } from "next";
import { ADMISSION_CENTRES, QSCHOOL_PROGRAMS } from "@qschool/shared";
import { AdmissionEnquiryForm } from "@/components/admission-enquiry-form";
import { Icon } from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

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

const WHY = [
  { t: "Mentor-led classes", d: "48 live, mentor-led classes a year in small groups, so every child is seen and heard." },
  { t: "Starts with the BMIT", d: "A one-to-one Brain Mapping Intelligence Test and parent counselling shows your child's natural strengths first." },
  { t: "Ages 6 to 14, level by level", d: "Programmes are matched to age, so each child learns at the right depth." },
  { t: "Active centres and online", d: "Learn at a Q-School centre near you or join the live online cohort." },
];

const STEPS = [
  { t: "Submit application", d: "Complete the admission application form on this page." },
  { t: "Admission team call", d: "Our admission team contacts you to understand your child." },
  { t: "BMIT assessment", d: "A one-to-one session at your preferred centre." },
  { t: "Choose programme", d: "We recommend the programme and centre that fit best." },
  { t: "Enrol & pay first fee", d: "Complete enrolment. Fees can be paid in full or in instalments." },
  { t: "Admitted", d: "Your admission is confirmed when the first fee is received." },
];

const FAQ = [
  { q: "Which ages can join?", a: "Children aged 6 to 14 (grouped across 6–8, 9–11, and 12–14 years). The programme is matched to your child's age." },
  { q: "What is the BMIT assessment?", a: "BMIT is a one-to-one Brain Mapping Intelligence Test with parent counselling. It helps us understand how your child learns and which programme suits them." },
  { q: "Is there an online option?", a: "Yes. Choose the Live online cohort in the form and our admission team will explain the timings." },
  { q: "How are fees paid?", a: "Fees can be paid in full or in instalments. Our admission team explains the fee structure for your child's programme during counselling." },
  { q: "When is the admission confirmed?", a: "Once enrolment is complete and the first fee is received. You get a receipt and a GST invoice for every payment." },
];

export default function AdmissionsLanding() {
  return (
    <>
      <SiteHeader />

      <main className="bg-[#f4faf8] pb-24 md:pb-0">
        {/* Hero + form */}
        <section className="bg-brand-deep py-12 text-white lg:py-16">
          <div className="container-qs grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-block rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#2BD6B4]">
                Admissions Open · Ages 6–14
              </span>
              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                Unlock Your Child&apos;s True Potential with <span className="text-[#2BD6B4]">Q-School</span>
              </h1>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/85">
                Give your child the opportunity to discover their unique abilities, develop essential life skills and prepare for the future through Q-School&apos;s innovative learning programmes.
              </p>
              <p className="mt-3 max-w-xl text-base text-white/75">
                Complete the form below and our admission team will contact you.
              </p>
              <ul className="mt-6 space-y-3">
                {["Start with a one-to-one BMIT assessment", "Guided by our Q-School admission team", "Flexible full or instalment fee options with GST invoice & receipt"].map((x) => (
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
              <AdmissionEnquiryForm />
            </div>
          </div>
        </section>

        {/* Why Q-School */}
        <section className="container-qs py-14">
          <h2 className="text-2xl font-extrabold text-brand-deep sm:text-3xl">Why parents choose Q-School</h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((w) => (
              <div key={w.t} className="rounded-2xl border border-[#CFE3DD] bg-white p-5 shadow-sm">
                <h3 className="text-base font-extrabold text-brand-deep">{w.t}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#41564f]">{w.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Programmes by age */}
        <section className="bg-white py-14">
          <div className="container-qs">
            <h2 className="text-2xl font-extrabold text-brand-deep sm:text-3xl">The right programme for every age</h2>
            <p className="mt-2 max-w-2xl text-[15px] text-[#41564f]">Each programme includes Q School, Q Learning and the annual kit and study material. Our admission team shares the fee structure and instalment options.</p>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {QSCHOOL_PROGRAMS.map((p) => (
                <div key={p.id} className="rounded-2xl border border-[#E2ECE9] bg-[#F8FCFB] p-5">
                  <span className="inline-block rounded-full bg-brand-teal100 px-3 py-1 text-xs font-extrabold text-brand-deep">{p.ageRange}</span>
                  <h3 className="mt-3 text-lg font-extrabold text-brand-deep">{p.name}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[#41564f]">{p.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How admission works */}
        <section className="container-qs py-14">
          <h2 className="text-2xl font-extrabold text-brand-deep sm:text-3xl">How admission works</h2>
          <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.t} className="flex gap-4 rounded-2xl border border-[#CFE3DD] bg-white p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-deep text-sm font-black text-[#2BD6B4]">{i + 1}</span>
                <div>
                  <h3 className="font-extrabold text-brand-deep">{s.t}</h3>
                  <p className="mt-1 text-[14px] leading-relaxed text-[#41564f]">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Centres */}
        <section className="bg-white py-14">
          <div className="container-qs">
            <h2 className="text-2xl font-extrabold text-brand-deep sm:text-3xl">Find a centre near you</h2>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {ADMISSION_CENTRES.map((c) => (
                <div key={c.id} className="rounded-xl border border-[#E2ECE9] bg-[#F8FCFB] px-4 py-3">
                  <p className="text-sm font-extrabold text-brand-deep">{c.name.split(",")[0]}</p>
                  <p className="text-[12.5px] text-[#5d716b]">{c.city}</p>
                </div>
              ))}
              <div className="rounded-xl border border-brand-teal bg-brand-teal100/60 px-4 py-3">
                <p className="text-sm font-extrabold text-brand-deep">Live online</p>
                <p className="text-[12.5px] text-[#5d716b]">From anywhere</p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="container-qs py-14">
          <h2 className="text-2xl font-extrabold text-brand-deep sm:text-3xl">Questions parents ask</h2>
          <div className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-2">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-[#CFE3DD] bg-white p-5">
                <summary className="cursor-pointer list-none font-extrabold text-brand-deep">{f.q}</summary>
                <p className="mt-2 text-[14px] leading-relaxed text-[#41564f]">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-brand-deep py-12 text-center text-white">
          <div className="container-qs">
            <h2 className="text-2xl font-extrabold sm:text-3xl">Ready to begin?</h2>
            <p className="mt-2 text-white/80">Complete the form and our admission team will contact you shortly.</p>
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
