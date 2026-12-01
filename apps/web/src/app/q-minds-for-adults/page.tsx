import type { Metadata } from "next";
import { Icon } from "@/components/icons";
import { QMindsClarityForm } from "@/components/q-minds-clarity-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { QuantumAtomOrbital, QuantumWaveStream } from "@/components/ui/quantum-effects";

export const metadata: Metadata = {
  title: "Q-Minds for Adults | Q-School — Explore Your Potential",
  description:
    "Q-Minds is an initiative by Q-School exploring human potential through Unlimited Midbrain Activation, Quantum Learning & Development, and the Upcoming January 2027 Student Workshop. Book your ₹9 Clarity Call.",
  alternates: { canonical: "/q-minds-for-adults" },
  openGraph: {
    title: "Q-Minds for Adults | What If Your Mind Is Capable of More Than You Imagine?",
    description: "Explore Your Potential. Expand Your Thinking. Discover New Possibilities. Book your personalised clarity call for just ₹9.",
    type: "website",
  },
};

const PROGRAMMES = [
  {
    badge: "Programme 01",
    title: "UNLIMITED MIDBRAIN ACTIVATION",
    desc: "Explore new approaches to focus, concentration, sensory awareness, observation, imagination and visualisation through guided learning activities.",
    highlights: ["Focus & Concentration", "Sensory Awareness", "Observation & Visualisation", "Guided Developmental Practices"],
    image: "/images/rbiq/rbiq-hero.jpg",
  },
  {
    badge: "Programme 02",
    title: "QUANTUM LEARNING & DEVELOPMENT",
    desc: "Explore conscious awareness, deep learning, creative thinking, practical application and personal development through Q-School's quantum learning philosophy.",
    highlights: ["Conscious Awareness", "Deep Learning Methods", "Creative Thinking", "Practical Application"],
    image: "/images/rbiq/abacus.jpg",
  },
];

const WORKSHOP_DETAILS = [
  { label: "Workshop Dates", value: "23 & 24 January 2027" },
  { label: "Participants", value: "Students Only" },
  { label: "Workshop Duration", value: "2 Days" },
  { label: "Follow-up Classes", value: "12 Classes" },
  { label: "Programme Duration", value: "3 Months" },
  { label: "Batch Capacity", value: "20 Students" },
];

const CLARITY_BENEFITS = [
  { title: "15-Minute Personalised Clarity Call", desc: "Focused session tailored to your child's learning goals and questions." },
  { title: "Five Appointment Slots", desc: "Pick a convenient 15-minute window that fits your daily schedule." },
  { title: "One-on-One Consultation", desc: "Speak directly with our Q-School team — not a generic group webinar." },
  { title: "Programme & Enrolment Guidance", desc: "Understand the learning approach, January 2027 workshop details and next steps." },
];

export default function QMindsForAdultsPage() {
  return (
    <>
      <SiteHeader />

      <main className="bg-[#f4faf8] pb-24 md:pb-0">
        {/* 02. Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#021B17] via-[#054038] to-[#085A4E] py-16 text-white lg:py-24">
          <QuantumWaveStream theme="dark" className="opacity-70" />
          <QuantumAtomOrbital theme="dark" size={460} className="pointer-events-none absolute -right-24 -top-24 opacity-40" />
          <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-[#FFC845]/15 blur-3xl" aria-hidden />

          <div className="container-qs relative z-10 max-w-4xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD875]/45 bg-[#FFC845]/15 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-[#FFD875]">
              <span className="h-2 w-2 rounded-full bg-[#FFD875] animate-pulse" />
              Q-MINDS FOR ADULTS
            </span>
            <h1 className="mt-5 text-3xl font-black uppercase leading-tight tracking-tight sm:text-5xl lg:text-[54px]">
              WHAT IF YOUR MIND IS CAPABLE OF <span className="text-[#2BD6B4]">MORE THAN YOU IMAGINE?</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg font-medium text-white/90 sm:text-xl">
              Explore Your Potential. Expand Your Thinking. Discover New Possibilities.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <a
                href="#about"
                className="btn-3d btn-3d-mint inline-flex items-center rounded-xl px-7 py-4 text-sm font-extrabold uppercase tracking-wide text-brand-deep"
              >
                EXPLORE Q-MINDS
              </a>
              <a
                href="#clarity-call"
                className="inline-flex items-center rounded-xl border border-white/35 bg-white/10 px-7 py-4 text-sm font-extrabold uppercase tracking-wide text-white backdrop-blur transition hover:bg-white/20"
              >
                BOOK YOUR CLARITY CALL @ ₹9
              </a>
            </div>
          </div>
        </section>

        {/* 03. About Q-Minds */}
        <section id="about" className="container-qs py-16">
          <div className="mx-auto max-w-4xl rounded-3xl border border-[#CFE3DD] bg-white p-8 text-center shadow-sm sm:p-12">
            <span className="inline-block rounded-full bg-brand-teal100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
              About Q-Minds
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-brand-deep sm:text-3xl">
              Conscious Awareness. Structured Learning. Guided Growth.
            </h2>
            <p className="mx-auto mt-4 max-w-3xl text-base leading-relaxed text-[#334b45] sm:text-lg">
              Q-Minds is an initiative by Q-School that explores human potential through conscious awareness, structured learning, creative thinking and guided developmental practices.
            </p>
          </div>
        </section>

        {/* 04. Our Programmes */}
        <section id="programmes" className="bg-white py-16">
          <div className="container-qs">
            <div className="text-center">
              <span className="inline-block rounded-full bg-brand-teal100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                Our Programmes
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-brand-deep sm:text-3xl">Two Transformative Pathways</h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {PROGRAMMES.map((p) => (
                <div
                  key={p.title}
                  className="group overflow-hidden rounded-3xl border border-[#CFE3DD] bg-[#F8FCFB] shadow-sm transition hover:-translate-y-1 hover:border-brand-teal hover:shadow-xl"
                >
                  <div className="relative h-56 overflow-hidden bg-brand-deep">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt={p.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/85 via-brand-deep/20 to-transparent" />
                    <span className="absolute bottom-4 left-5 rounded-full bg-[#2BD6B4] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                      {p.badge}
                    </span>
                  </div>
                  <div className="p-7">
                    <h3 className="text-xl font-black uppercase tracking-tight text-brand-deep">{p.title}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-[#41564f]">{p.desc}</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {p.highlights.map((h) => (
                        <span key={h} className="rounded-full border border-[#CFE3DD] bg-white px-3 py-1 text-xs font-bold text-brand-deep">
                          ✦ {h}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 05. Upcoming January 2027 Student Workshop */}
        <section id="workshop" className="container-qs py-16">
          <div className="overflow-hidden rounded-3xl border border-[#CFE3DD] bg-gradient-to-br from-[#042B25] via-[#054038] to-[#085A4E] p-7 text-white shadow-xl sm:p-11">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="inline-block rounded-full border border-[#FFD875]/45 bg-[#FFC845]/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#FFD875]">
                  Upcoming January 2027 Student Workshop
                </span>
                <h2 className="mt-4 text-2xl font-black uppercase leading-tight sm:text-4xl">
                  UNLOCK NEW POSSIBILITIES IN YOUR CHILD&apos;S LEARNING JOURNEY.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-white/85">
                  An engaging learning experience designed to nurture focus, creativity, confidence, memory and independent thinking.
                </p>
                <a
                  href="#clarity-call"
                  className="btn-3d btn-3d-mint mt-7 inline-flex items-center rounded-xl px-6 py-3.5 text-sm font-extrabold uppercase tracking-wide text-brand-deep"
                >
                  BOOK YOUR CLARITY CALL @ ₹9
                </a>
              </div>

              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/10 backdrop-blur">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/15 bg-white/10 text-xs uppercase tracking-wider text-[#2BD6B4]">
                        <th className="px-5 py-3.5 font-extrabold">Workshop Details</th>
                        <th className="px-5 py-3.5 font-extrabold">Information</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {WORKSHOP_DETAILS.map((row) => (
                        <tr key={row.label} className="hover:bg-white/5">
                          <td className="px-5 py-3.5 font-semibold text-white/80">{row.label}</td>
                          <td className="px-5 py-3.5 font-extrabold text-white">{row.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 06 & 08. Book Your Clarity Call for Just ₹9 + Registration Form */}
        <section id="clarity-call" className="bg-white py-16">
          <div className="container-qs">
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="inline-block rounded-full bg-[#FFF8E1] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#8A5A00]">
                  Book Your Clarity Call for Just ₹9
                </span>
                <h2 className="mt-3 text-2xl font-black uppercase leading-tight text-brand-deep sm:text-3xl">
                  YOUR ₹9 REGISTRATION. THE FIRST STEP TOWARDS NEW POSSIBILITIES.
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#41564f]">
                  Connect with our Q-School team through a personalised clarity call to understand the programme, learning approach, workshop details and enrolment process.
                </p>

                <div className="mt-6 space-y-3">
                  {CLARITY_BENEFITS.map((b) => (
                    <div key={b.title} className="flex items-start gap-3 rounded-2xl border border-[#E2ECE9] bg-[#F8FCFB] p-4">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-teal text-white">
                        <Icon name="check" size={13} strokeWidth={3} />
                      </span>
                      <div>
                        <p className="text-sm font-extrabold text-brand-deep">{b.title}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#5d716b]">{b.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 rounded-2xl border border-[#F6E6C2] bg-[#FFF8EA] p-4 text-xs leading-relaxed text-[#6B4A00]">
                  <p className="font-extrabold uppercase tracking-wider">Please Note</p>
                  <p className="mt-1">
                    ₹9 is exclusively for clarity-call registration. It is not the workshop fee, an advance payment or an instalment.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7">
                <QMindsClarityForm />
              </div>
            </div>
          </div>
        </section>

        {/* 10. Final CTA */}
        <section className="relative overflow-hidden bg-brand-deep py-16 text-center text-white">
          <QuantumWaveStream theme="dark" className="opacity-55" />
          <div className="container-qs relative z-10 max-w-3xl">
            <h2 className="text-2xl font-black uppercase tracking-tight sm:text-4xl">
              EXPLORE THE POWER OF HUMAN POTENTIAL.
            </h2>
            <p className="mt-3 text-lg font-medium text-[#2BD6B4]">
              Think Smarter. Learn Deeper. Discover Greater Possibilities.
            </p>
            <a
              href="#clarity-call"
              className="btn-3d btn-3d-mint mt-7 inline-flex items-center rounded-xl px-7 py-4 text-sm font-extrabold uppercase tracking-wide text-brand-deep"
            >
              BOOK YOUR PERSONALISED CLARITY CALL FOR JUST ₹9
            </a>
            <p className="mt-5 text-sm font-semibold tracking-wide text-white/65">www.theqschool.com</p>
          </div>
        </section>
      </main>

      <SiteFooter stickyCtaSpace />

      {/* Mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e2ece9] bg-white/95 p-3 backdrop-blur md:hidden">
        <a href="#clarity-call" className="btn-3d btn-3d-teal flex w-full items-center justify-center rounded-xl py-3.5 text-xs font-extrabold uppercase tracking-wide">
          BOOK YOUR CLARITY CALL @ ₹9
        </a>
      </div>
    </>
  );
}
