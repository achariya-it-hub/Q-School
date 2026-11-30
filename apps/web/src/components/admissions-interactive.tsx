"use client";

import { useMemo, useState } from "react";
import { ADMISSION_CENTRES, QSCHOOL_PROGRAMS } from "@qschool/shared";
import { Icon } from "@/components/icons";

type AgeBand = "6–8 years" | "9–11 years" | "12–14 years";

const AGE_BANDS: {
  band: AgeBand;
  badge: string;
  tagline: string;
  skills: string[];
  weekly: string;
  programKeywords: string[];
  image: string;
  imageCaption: string;
}[] = [
  {
    band: "6–8 years",
    badge: "Foundation Stage",
    tagline: "Build joyful focus, photographic memory, motor coordination and early reasoning.",
    skills: ["Sustained Attention", "Photographic Memory", "Hand-Eye Coordination", "Reading Fluency", "Creative Confidence"],
    weekly: "2 interactive mentor-led sessions / week · Small batch (max 15)",
    programKeywords: ["6", "7", "8", "yoga"],
    image: "/images/rbiq/rbiq-hero.jpg",
    imageCaption: "Whole-brain RBIQ & foundational learning activities",
  },
  {
    band: "9–11 years",
    badge: "Progression Stage",
    tagline: "Accelerate speed reading, mental arithmetic, structured thinking and confident expression.",
    skills: ["Mental Arithmetic & Abacus", "Speed Reading", "Algorithmic Logic", "Emotional Balance", "Stage & Communication"],
    weekly: "2 interactive mentor-led sessions / week + 1:1 BMIT progress reviews",
    programKeywords: ["9", "10", "11", "mantra", "mudra"],
    image: "/images/rbiq/abacus.jpg",
    imageCaption: "High-speed mental arithmetic & visualization lab",
  },
  {
    band: "12–14 years",
    badge: "Mastery Stage",
    tagline: "Develop original thinking, deep comprehension, problem-solving and future-ready leadership.",
    skills: ["Critical & Original Thinking", "Deep Comprehension", "Spatial Problem Solving", "Study Mastery", "Leadership & Agency"],
    weekly: "2 intensive mentor-led labs / week + personalised growth blueprint",
    programKeywords: ["12", "13", "14", "mudra", "tratak"],
    image: "/images/rbiq/rubiks-cube.jpg",
    imageCaption: "Spatial reasoning & algorithmic problem-solving studio",
  },
];

const GALLERY = [
  { src: "/images/rbiq/rbiq-hero.jpg", title: "Whole-Brain RBIQ Classroom", tag: "Classroom", desc: "Small-group interactive sessions combining abacus, puzzles and focus drills." },
  { src: "/images/rbiq/abacus.jpg", title: "Quantum Mental Arithmetic", tag: "Memory & Maths", desc: "Visualisation-based abacus and photographic recall training." },
  { src: "/images/rbiq/cup-stacking.jpg", title: "Speed & Reflex Lab", tag: "Focus & Motor", desc: "Bilateral hand-eye coordination and rapid concentration exercises." },
  { src: "/images/rbiq/rubiks-cube.jpg", title: "Spatial & Logic Studio", tag: "Reasoning", desc: "Algorithmic thinking and pattern recognition for young problem-solvers." },
  { src: "/images/rbiq/speed-reading.jpg", title: "Quantum Speed Reading", tag: "Comprehension", desc: "Deep visual recall and faster reading comprehension techniques." },
  { src: "/images/bmit-hero.png", title: "1-on-1 BMIT Assessment", tag: "Counselling", desc: "Personalised Brain Mapping Intelligence Test with parent guidance." },
];

const STEPS = [
  { t: "Submit application", d: "Complete the short admission application form on this page." },
  { t: "Admission team call", d: "Our admission team contacts you to understand your child's goals." },
  { t: "BMIT assessment", d: "A one-to-one Brain Mapping Intelligence Test at your preferred centre." },
  { t: "Choose programme", d: "We recommend the age-matched programme and batch timing." },
  { t: "Enrol & pay first fee", d: "Complete enrolment. Fees can be paid in full or in instalments." },
  { t: "Admitted", d: "Your admission is confirmed when the first fee is received, with receipt & GST invoice." },
];

const FAQ = [
  { q: "Which ages can join?", a: "Children aged 6 to 14 (grouped across 6–8, 9–11, and 12–14 years). Every programme is matched to your child's age and learning stage." },
  { q: "What is the BMIT assessment?", a: "BMIT is a one-to-one Brain Mapping Intelligence Test with parent counselling. It reveals how your child naturally learns and which programme suits them best." },
  { q: "Is there an online option?", a: "Yes. Choose the Live online cohort in the application form and our admission team will share live batch timings." },
  { q: "How are fees paid?", a: "Fees can be paid in full or in convenient instalments. Our admission team explains the exact fee structure for your child's programme during counselling." },
  { q: "When is the admission confirmed?", a: "Once enrolment is complete and the first fee is received. You receive an official receipt and GST tax invoice for every payment." },
];

function dispatchPick(name: string, value: string) {
  window.dispatchEvent(new CustomEvent(name, { detail: value }));
  document.getElementById("enquire")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

export function AdmissionsInteractiveSections() {
  const [selectedBand, setSelectedBand] = useState<AgeBand>("6–8 years");
  const [activeStep, setActiveStep] = useState(0);
  const [cityFilter, setCityFilter] = useState("All");
  const [lightbox, setLightbox] = useState<(typeof GALLERY)[number] | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const bandInfo = AGE_BANDS.find((b) => b.band === selectedBand) ?? AGE_BANDS[0];

  const matchingPrograms = useMemo(() => {
    const matched = QSCHOOL_PROGRAMS.filter((p) => {
      const hay = `${p.name} ${p.ageRange}`.toLowerCase();
      return bandInfo.programKeywords.some((k) => hay.includes(k));
    });
    return matched.length ? matched : QSCHOOL_PROGRAMS.slice(0, 2);
  }, [bandInfo]);

  const cities = useMemo(() => {
    const set = Array.from(new Set(ADMISSION_CENTRES.map((c) => c.city)));
    return ["All", ...set];
  }, []);

  const visibleCentres = useMemo(
    () => (cityFilter === "All" ? ADMISSION_CENTRES : ADMISSION_CENTRES.filter((c) => c.city === cityFilter)),
    [cityFilter],
  );

  return (
    <>
      {/* 1. Interactive Age-Group Programme Explorer */}
      <section className="container-qs py-16">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-block rounded-full bg-brand-teal100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
              Interactive Programme Finder
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-brand-deep sm:text-3xl">Explore by your child&apos;s age</h2>
            <p className="mt-1.5 max-w-2xl text-[15px] text-[#41564f]">
              Tap an age group to see the skills developed, classroom rhythm and recommended Q-School programmes.
            </p>
          </div>
          <div className="inline-flex flex-wrap gap-2 rounded-2xl border border-[#CFE3DD] bg-white p-1.5 shadow-sm">
            {AGE_BANDS.map((b) => {
              const on = b.band === selectedBand;
              return (
                <button
                  key={b.band}
                  type="button"
                  onClick={() => setSelectedBand(b.band)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-extrabold transition ${
                    on
                      ? "bg-brand-deep text-[#2BD6B4] shadow-md"
                      : "text-[#41564f] hover:bg-[#eef8f5] hover:text-brand-deep"
                  }`}
                >
                  {b.band}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left visual + summary card */}
          <div className="overflow-hidden rounded-3xl border border-[#CFE3DD] bg-white shadow-sm lg:col-span-5">
            <div className="relative h-56 overflow-hidden bg-brand-deep">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={bandInfo.image}
                alt={bandInfo.imageCaption}
                className="h-full w-full object-cover transition duration-500 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/85 via-brand-deep/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="inline-block rounded-full bg-[#2BD6B4] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-brand-deep">
                  {bandInfo.badge} · {bandInfo.band}
                </span>
                <p className="mt-1.5 text-sm font-bold text-white/95">{bandInfo.imageCaption}</p>
              </div>
            </div>
            <div className="p-6">
              <p className="text-[15px] leading-relaxed text-[#334b45]">{bandInfo.tagline}</p>
              <p className="mt-3 rounded-xl bg-[#f4faf8] px-3.5 py-2.5 text-xs font-bold text-brand-deep">
                ✦ {bandInfo.weekly}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {bandInfo.skills.map((s) => (
                  <span key={s} className="rounded-full border border-[#CFE3DD] bg-[#f8fcfb] px-3 py-1 text-xs font-bold text-brand-deep">
                    {s}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => dispatchPick("qs:select-age", bandInfo.band)}
                className="btn-3d btn-3d-teal mt-6 flex w-full items-center justify-center rounded-xl py-3 text-sm font-extrabold"
              >
                Apply for {bandInfo.band} →
              </button>
            </div>
          </div>

          {/* Right matching programmes */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {matchingPrograms.map((p) => (
              <div
                key={p.id}
                className="group flex flex-col justify-between rounded-3xl border border-[#CFE3DD] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-brand-teal hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-brand-teal100 px-3 py-1 text-xs font-extrabold text-brand-deep">
                      {p.ageRange}
                    </span>
                    <span className="text-xs font-bold text-brand-teal">Mentor-led</span>
                  </div>
                  <h3 className="mt-4 text-xl font-extrabold text-brand-deep group-hover:text-brand-teal transition">
                    {p.name}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#41564f]">{p.description}</p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[#eef3f1] pt-4 text-xs font-bold text-[#5d716b]">
                  <span>Includes Q-Learning &amp; kit</span>
                  <button
                    type="button"
                    onClick={() => dispatchPick("qs:select-age", bandInfo.band)}
                    className="text-brand-teal hover:underline"
                  >
                    Enquire →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Interactive Classroom Activity Gallery */}
      <section className="bg-white py-16">
        <div className="container-qs">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="inline-block rounded-full bg-brand-teal100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                Inside Q-School
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-brand-deep sm:text-3xl">Learning in action</h2>
              <p className="mt-1.5 text-[15px] text-[#41564f]">Click any photo to view closer.</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GALLERY.map((g) => (
              <button
                key={g.title}
                type="button"
                onClick={() => setLightbox(g)}
                className="group relative overflow-hidden rounded-2xl border border-[#E2ECE9] bg-[#F8FCFB] text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="aspect-[16/10] overflow-hidden bg-brand-deep">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={g.src}
                    alt={g.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-teal">{g.tag}</span>
                  <h3 className="mt-1 text-base font-extrabold text-brand-deep">{g.title}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#5d716b]">{g.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Interactive 6-Step Admission Journey */}
      <section className="container-qs py-16">
        <span className="inline-block rounded-full bg-brand-teal100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
          Simple &amp; Guided Process
        </span>
        <h2 className="mt-2 text-2xl font-extrabold text-brand-deep sm:text-3xl">How admission works</h2>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s, i) => {
            const on = activeStep === i;
            return (
              <button
                key={s.t}
                type="button"
                onMouseEnter={() => setActiveStep(i)}
                onClick={() => setActiveStep(i)}
                className={`flex gap-4 rounded-2xl border p-5 text-left transition ${
                  on
                    ? "border-brand-teal bg-brand-deep text-white shadow-lg"
                    : "border-[#CFE3DD] bg-white text-brand-deep hover:border-brand-teal/60"
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
                    on ? "bg-[#2BD6B4] text-brand-deep" : "bg-brand-deep text-[#2BD6B4]"
                  }`}
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-extrabold">{s.t}</h3>
                  <p className={`mt-1 text-[13.5px] leading-relaxed ${on ? "text-white/85" : "text-[#41564f]"}`}>
                    {s.d}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Interactive Active Centres Picker */}
      <section className="bg-white py-16">
        <div className="container-qs">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-block rounded-full bg-brand-teal100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                Active Centres
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-brand-deep sm:text-3xl">Pick a centre near you</h2>
              <p className="mt-1 text-[14.5px] text-[#41564f]">Click any centre to pre-select it in the application form.</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {cities.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCityFilter(c)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    cityFilter === c
                      ? "bg-brand-deep text-[#2BD6B4]"
                      : "border border-[#CFE3DD] bg-[#f8fcfb] text-[#41564f] hover:border-brand-teal"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {visibleCentres.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => dispatchPick("qs:select-centre", c.id)}
                className="group flex items-center justify-between rounded-2xl border border-[#E2ECE9] bg-[#F8FCFB] px-4 py-3.5 text-left transition hover:-translate-y-0.5 hover:border-brand-teal hover:bg-white hover:shadow-md"
              >
                <div>
                  <p className="text-sm font-extrabold text-brand-deep group-hover:text-brand-teal transition">{c.name.split(",")[0]}</p>
                  <p className="text-[12.5px] text-[#5d716b]">{c.city}</p>
                </div>
                <span className="text-xs font-bold text-brand-teal opacity-0 transition group-hover:opacity-100">Select →</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => dispatchPick("qs:select-centre", "online")}
              className="group flex items-center justify-between rounded-2xl border border-brand-teal bg-brand-teal100/60 px-4 py-3.5 text-left transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <p className="text-sm font-extrabold text-brand-deep">Live online cohort</p>
                <p className="text-[12.5px] text-[#41564f]">Join from anywhere</p>
              </div>
              <span className="text-xs font-bold text-brand-deep">Select →</span>
            </button>
          </div>
        </div>
      </section>

      {/* 5. Interactive FAQ Accordion */}
      <section className="container-qs py-16">
        <h2 className="text-2xl font-extrabold text-brand-deep sm:text-3xl">Questions parents ask</h2>
        <div className="mt-6 space-y-3">
          {FAQ.map((f, i) => {
            const isOpen = openFaq === i;
            return (
              <div
                key={f.q}
                className={`overflow-hidden rounded-2xl border transition ${
                  isOpen ? "border-brand-teal bg-white shadow-md" : "border-[#CFE3DD] bg-white/85"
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
                {isOpen && <p className="border-t border-[#eef3f1] px-5 py-4 text-[14.5px] leading-relaxed text-[#41564f]">{f.a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* Lightbox modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <div
            className="max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={lightbox.src} alt={lightbox.title} className="max-h-[70vh] w-full object-cover" />
            <div className="flex items-center justify-between gap-4 p-5">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-brand-teal">{lightbox.tag}</span>
                <h3 className="text-lg font-extrabold text-brand-deep">{lightbox.title}</h3>
                <p className="mt-0.5 text-sm text-[#5d716b]">{lightbox.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eef8f5] font-bold text-brand-deep hover:bg-brand-teal hover:text-white transition"
                aria-label="Close preview"
              >
                <Icon name="x" size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
