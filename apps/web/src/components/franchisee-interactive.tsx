"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";

const PILLARS = [
  {
    id: "academics",
    label: "Curriculum & BMIT",
    title: "Structured, Future-Ready Academic System",
    desc: "Deliver Q-School's proven programmes for ages 6–14, anchored by the 1-on-1 Brain Mapping Intelligence Test (BMIT) and our Q-5D™ pedagogy.",
    bullets: [
      "Complete age-wise lesson plans, workbooks and student kits",
      "Standardised BMIT diagnostic & parent counselling framework",
      "Continuous curriculum updates from Q-School's academic council",
    ],
    image: "/images/rbiq/rbiq-hero.jpg",
  },
  {
    id: "tech",
    label: "ERP, CRM & App",
    title: "All-in-One Digital Operations Platform",
    desc: "Run your entire learning centre smoothly from day one with Q-School's integrated ERP, CRM pipeline, fee management and mobile app.",
    bullets: [
      "Automated lead capture, BMIT booking & follow-up tracking",
      "One-click fee collection, payment links, receipts & GST invoices",
      "Real-time centre dashboard, attendance & parent progress reports",
    ],
    image: "/images/rbiq/abacus.jpg",
  },
  {
    id: "training",
    label: "Training & Launch",
    title: "Faculty Certification & Centre Onboarding",
    desc: "You don't need to build teaching methods from scratch. We train and certify your mentors and guide your physical centre setup.",
    bullets: [
      "Structured mentor & centre-head certification programme",
      "Classroom layout, branding and learning-material setup kit",
      "Dedicated onboarding support for your opening batches",
    ],
    image: "/images/rbiq/cup-stacking.jpg",
  },
  {
    id: "growth",
    label: "Marketing & Growth",
    title: "Local Admissions & Brand Playbook",
    desc: "Launch with ready-to-use creatives, parent workshop formats and BMIT campaign playbooks designed to build trust in your neighbourhood.",
    bullets: [
      "Tested parent-outreach & BMIT camp templates",
      "Digital lead-generation creatives & admissions landing pages",
      "Ongoing guidance from our business development team",
    ],
    image: "/images/bmit-hero.png",
  },
];

const FORMATS = [
  { id: "studio", name: "Neighbourhood Learning Studio", area: "800 – 1,200 sq. ft.", idealFor: "Educators, tuitions & first-time edu-preneurs", maxBatches: "4–8 batches / week" },
  { id: "flagship", name: "Flagship Q-School Centre", area: "1,500 – 2,500 sq. ft.", idealFor: "Multi-room centres, schools & regional partners", maxBatches: "10–18 batches / week" },
] as const;

const STEPS = [
  { t: "Submit application", d: "Complete the franchisee partnership application form on this page." },
  { t: "Discovery call", d: "Our business development team connects with you to understand your city and vision." },
  { t: "Territory & model review", d: "Review space guidelines, commercial structure and city availability." },
  { t: "Launch your centre", d: "Complete faculty training, centre setup and open admissions with Q-School." },
];

const FAQ = [
  { q: "Do I need prior experience in running a school?", a: "Passion for education and strong local commitment matter most. Q-School provides full academic training, faculty certification and operational playbooks." },
  { q: "What space is recommended for a Q-School centre?", a: "Typically 800–1,200 sq. ft. for a Neighbourhood Studio or 1,500–2,500 sq. ft. for a Flagship Centre. Our business development team reviews your location with you." },
  { q: "Does Q-School provide software for admissions and fees?", a: "Yes. Every partner centre gets access to the Q-School ERP & LMS for leads, BMIT events, admissions, fee collection, receipts, GST invoices and student tracking." },
  { q: "How soon will the business development team contact me?", a: "Once you submit your application, our business development team reviews your city and reaches out shortly to schedule a discovery call." },
];

export function FranchiseeInteractiveSections() {
  const [pillarId, setPillarId] = useState(PILLARS[0].id);
  const [formatId, setFormatId] = useState<(typeof FORMATS)[number]["id"]>("studio");
  const [students, setStudents] = useState(80);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const pillar = PILLARS.find((p) => p.id === pillarId) ?? PILLARS[0];
  const format = FORMATS.find((f) => f.id === formatId) ?? FORMATS[0];
  const batches = Math.max(2, Math.ceil(students / 15));
  const mentors = Math.max(2, Math.ceil(batches / 3));

  return (
    <>
      {/* 1. Interactive Partnership Pillars */}
      <section className="container-qs py-16">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-block rounded-full bg-brand-teal100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
              Partner Ecosystem
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-brand-deep sm:text-3xl">What Q-School partners receive</h2>
            <p className="mt-1.5 text-[15px] text-[#41564f]">Explore each pillar of our franchisee support system.</p>
          </div>
          <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#CFE3DD] bg-white p-1.5 shadow-sm">
            {PILLARS.map((p) => {
              const on = p.id === pillarId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPillarId(p.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition sm:text-sm ${
                    on ? "bg-brand-deep text-[#2BD6B4] shadow" : "text-[#41564f] hover:bg-[#eef8f5]"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 items-center gap-8 overflow-hidden rounded-3xl border border-[#CFE3DD] bg-white p-6 shadow-sm lg:grid-cols-12 lg:p-8">
          <div className="lg:col-span-6">
            <span className="text-xs font-extrabold uppercase tracking-wider text-brand-teal">{pillar.label}</span>
            <h3 className="mt-2 text-2xl font-extrabold text-brand-deep">{pillar.title}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-[#41564f]">{pillar.desc}</p>
            <ul className="mt-5 space-y-3">
              {pillar.bullets.map((b) => (
                <li key={b} className="flex items-start gap-3 text-[14.5px] text-[#2b3d38]">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-teal text-white">
                    <Icon name="check" size={12} strokeWidth={3} />
                  </span>
                  {b}
                </li>
              ))}
            </ul>
            <a
              href="#apply"
              className="btn-3d btn-3d-teal mt-6 inline-flex items-center rounded-xl px-5 py-3 text-sm font-extrabold"
            >
              Discuss this with our BD team →
            </a>
          </div>
          <div className="overflow-hidden rounded-2xl border border-[#E2ECE9] bg-brand-deep lg:col-span-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={pillar.image} alt={pillar.title} className="aspect-[16/10] w-full object-cover" />
          </div>
        </div>
      </section>

      {/* 2. Interactive Centre Scale Planner */}
      <section className="bg-white py-16">
        <div className="container-qs">
          <div className="rounded-3xl border border-[#CFE3DD] bg-gradient-to-br from-[#042B25] via-[#054038] to-[#085A4E] p-6 text-white shadow-xl sm:p-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="inline-block rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#2BD6B4]">
                  Interactive Centre Planner
                </span>
                <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">Visualise your Q-School centre</h2>
                <p className="mt-2 text-sm leading-relaxed text-white/80">
                  Choose a centre format and move the slider to estimate batch capacity and team size for your city.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {FORMATS.map((f) => {
                    const on = f.id === formatId;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setFormatId(f.id);
                          setStudents(f.id === "studio" ? 75 : 150);
                        }}
                        className={`rounded-2xl border p-4 text-left transition ${
                          on
                            ? "border-[#2BD6B4] bg-white/15 shadow-lg"
                            : "border-white/15 bg-white/5 hover:bg-white/10"
                        }`}
                      >
                        <p className="text-sm font-extrabold text-white">{f.name}</p>
                        <p className="mt-1 text-xs text-[#2BD6B4] font-semibold">{f.area}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6">
                  <div className="flex items-center justify-between text-sm font-bold">
                    <span className="text-white/85">Target active learners</span>
                    <span className="rounded-lg bg-[#2BD6B4] px-2.5 py-0.5 text-brand-deep font-extrabold">
                      {students} students
                    </span>
                  </div>
                  <input
                    type="range"
                    min={30}
                    max={240}
                    step={15}
                    value={students}
                    onChange={(e) => setStudents(Number(e.target.value))}
                    aria-label="Target active learners"
                    className="mt-3 w-full cursor-pointer accent-[#2BD6B4]"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-white/60">
                    <span>30 learners</span>
                    <span>135 learners</span>
                    <span>240 learners</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:col-span-6">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
                  <p className="text-xs font-bold uppercase tracking-wider text-white/65">Recommended Space</p>
                  <p className="mt-2 text-xl font-extrabold text-[#2BD6B4]">{format.area}</p>
                  <p className="mt-1 text-xs text-white/75">{format.idealFor}</p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
                  <p className="text-xs font-bold uppercase tracking-wider text-white/65">Small Batches (Max 15)</p>
                  <p className="mt-2 text-2xl font-extrabold text-white">{batches} batches</p>
                  <p className="mt-1 text-xs text-white/75">Grouped by ages 6–8, 9–11 &amp; 12–14</p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
                  <p className="text-xs font-bold uppercase tracking-wider text-white/65">Certified Mentors</p>
                  <p className="mt-2 text-2xl font-extrabold text-white">{mentors} faculty</p>
                  <p className="mt-1 text-xs text-white/75">Trained &amp; certified by Q-School</p>
                </div>
                <div className="rounded-2xl border border-[#2BD6B4]/40 bg-[#2BD6B4]/15 p-5 backdrop-blur">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#2BD6B4]">Commercial Details</p>
                  <p className="mt-2 text-sm font-bold text-white">Shared on discovery call</p>
                  <a href="#apply" className="mt-3 inline-block text-xs font-extrabold text-[#2BD6B4] underline">
                    Request partnership deck →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Partnership Roadmap */}
      <section className="container-qs py-16">
        <span className="inline-block rounded-full bg-brand-teal100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
          4-Step Journey
        </span>
        <h2 className="mt-2 text-2xl font-extrabold text-brand-deep sm:text-3xl">How the partnership works</h2>
        <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li
              key={s.t}
              className="group rounded-2xl border border-[#CFE3DD] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-brand-teal hover:shadow-md"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-deep text-sm font-black text-[#2BD6B4] transition group-hover:bg-brand-teal group-hover:text-white">
                0{i + 1}
              </span>
              <h3 className="mt-4 font-extrabold text-brand-deep">{s.t}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-[#41564f]">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Interactive Partner FAQ */}
      <section className="bg-white py-16">
        <div className="container-qs">
          <h2 className="text-2xl font-extrabold text-brand-deep sm:text-3xl">Frequently asked questions</h2>
          <div className="mt-6 space-y-3">
            {FAQ.map((f, i) => {
              const isOpen = openFaq === i;
              return (
                <div
                  key={f.q}
                  className={`overflow-hidden rounded-2xl border transition ${
                    isOpen ? "border-brand-teal bg-[#f8fcfb] shadow-sm" : "border-[#E2ECE9] bg-white"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-extrabold text-brand-deep"
                  >
                    <span>{f.q}</span>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-black transition ${
                        isOpen ? "bg-brand-teal text-white rotate-45" : "bg-[#eef8f5] text-brand-deep"
                      }`}
                    >
                      +
                    </span>
                  </button>
                  {isOpen && <p className="border-t border-[#e2ece9] px-5 py-4 text-[14.5px] leading-relaxed text-[#41564f]">{f.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
