import type { Metadata } from "next";
import { Icon, type IconName } from "@/components/icons";
import { QMindsClarityForm } from "@/components/q-minds-clarity-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { QuantumAtomOrbital, QuantumWaveStream } from "@/components/ui/quantum-effects";

export const metadata: Metadata = {
  title: "Q-Minds for Adults | Q-School — What If Your Mind Can Do More Than You Think?",
  description:
    "An experiential learning programme for adults exploring focus, sensory awareness, observation, imagination and creative thinking. 2-day workshop at Adyar, Chennai (23 & 24 January 2027) + 12 weeks follow-up. Book your ₹9 Clarity Call.",
  alternates: { canonical: "/q-minds-for-adults" },
  openGraph: {
    title: "Q-Minds for Adults | What If Your Mind Can Do More Than You Think?",
    description:
      "Explore Your Potential. Expand Your Thinking. Discover New Possibilities. Book your personalised 15-minute clarity call for just ₹9.",
    type: "website",
  },
};

const EXPERIENCE_POINTS = [
  "Blindfold-based sensory activities.",
  "Focus and concentration.",
  "Observation and perception.",
  "Imagination and visualisation.",
  "Creative thinking.",
];

const EXPLORE_PILLARS: { title: string; desc: string; icon: IconName }[] = [
  {
    title: "FOCUS & CONCENTRATION",
    desc: "Explore practices that encourage attention and focus.",
    icon: "checkCircle",
  },
  {
    title: "SENSORY AWARENESS",
    desc: "Experience guided sensory activities.",
    icon: "eye",
  },
  {
    title: "OBSERVATION & PERCEPTION",
    desc: "Explore new ways of noticing and interpreting information.",
    icon: "search",
  },
  {
    title: "IMAGINATION & VISUALISATION",
    desc: "Engage in creative thinking exercises.",
    icon: "star",
  },
  {
    title: "CONSCIOUS AWARENESS",
    desc: "Become more aware of your thoughts and learning experiences.",
    icon: "shield",
  },
  {
    title: "CREATIVE THINKING",
    desc: "Explore possibilities beyond familiar thinking patterns.",
    icon: "globe",
  },
];

const PROGRAMME_STRUCTURE = [
  { label: "Initial Workshop", value: "2 Days", icon: "calendar" as IconName },
  { label: "Follow-up Learning", value: "12 Weeks", icon: "clock" as IconName },
  { label: "Learning Format", value: "Online / Offline", icon: "webinar" as IconName },
  { label: "Workshop Venue", value: "Adyar, Chennai", icon: "pin" as IconName },
];

const AUDIENCE_POINTS = [
  "Explore new learning experiences.",
  "Develop better focus and attention habits.",
  "Improve their awareness and observation.",
  "Experience guided sensory activities.",
  "Explore creative thinking and personal development.",
  "Take a step beyond your everyday routine.",
];

const BENEFITS: { title: string; icon: IconName; accent: string }[] = [
  { title: "Focus and attention.", icon: "checkCircle", accent: "from-emerald-500 to-teal-600" },
  { title: "Sensory awareness.", icon: "eye", accent: "from-cyan-500 to-teal-600" },
  { title: "Observation skills.", icon: "search", accent: "from-sky-500 to-blue-600" },
  { title: "Imagination and visualisation.", icon: "star", accent: "from-amber-500 to-orange-500" },
  { title: "Creative thinking.", icon: "globe", accent: "from-violet-500 to-purple-600" },
  { title: "Conscious learning.", icon: "book", accent: "from-teal-500 to-emerald-600" },
  { title: "Personal development.", icon: "award", accent: "from-rose-500 to-pink-600" },
  { title: "Experiential learning.", icon: "crown", accent: "from-indigo-500 to-blue-600" },
];

const TRAINER_VOICES = [
  {
    badge: "Trainer Voice 01",
    role: "Q-Minds Lead Facilitator",
    quote: "Guided experiential practices help adults slow down, tune in, and rediscover how sharply they can observe and focus.",
    initials: "T1",
  },
  {
    badge: "Trainer Voice 02",
    role: "Sensory & Focus Mentor",
    quote: "When participants step beyond familiar visual habits, they experience a refreshing shift in concentration and perception.",
    initials: "T2",
  },
  {
    badge: "Trainer Voice 03",
    role: "Experiential Learning Coach",
    quote: "The two-day immersion opens the door, and the 12 weeks of structured follow-up turn awareness into an everyday habit.",
    initials: "T3",
  },
  {
    badge: "Trainer Voice 04",
    role: "Q-School Programme Trainer",
    quote: "Every adult brings unique life experience — Q-Minds creates a structured space to explore imagination and conscious learning.",
    initials: "T4",
  },
];

const WORKSHOP_TABLE = [
  { label: "Dates", value: "23 & 24 January 2027" },
  { label: "Participants", value: "Adults" },
  { label: "Duration", value: "2 Days" },
  { label: "Venue", value: "Adyar, Chennai" },
  { label: "Follow-up", value: "12 Weeks" },
  { label: "Format", value: "Online / Offline" },
  { label: "Batch Capacity", value: "20 Participants" },
  { label: "Language", value: "To be confirmed" },
  { label: "Workshop Timings", value: "To be confirmed" },
];

const CLARITY_INCLUDES = [
  "One-on-one consultation.",
  "Programme overview.",
  "Workshop information.",
  "Learning approach.",
  "Enrolment guidance.",
];

const FAQS = [
  {
    q: "1. What is Q-Minds for Adults?",
    a: "An experiential learning programme by Q-School exploring focus, sensory awareness, observation and creative thinking.",
  },
  {
    q: "2. Who can participate?",
    a: "The programme is designed for adults.",
  },
  {
    q: "3. Where is the workshop conducted?",
    a: "At our Adyar campus, Chennai.",
  },
  {
    q: "4. When is the workshop?",
    a: "23 & 24 January 2027.",
  },
  {
    q: "5. What is the programme duration?",
    a: "Two days of physical workshop followed by 12 weeks of online or offline classes.",
  },
  {
    q: "6. What is included in the programme?",
    a: "Guided activities involving focus, concentration, sensory awareness, observation, imagination and visualisation.",
  },
  {
    q: "7. What is the ₹9 registration fee?",
    a: "It is exclusively for booking a personalised 15-minute clarity call.",
  },
  {
    q: "8. Is ₹9 the workshop fee?",
    a: "No. It is only the clarity-call registration fee.",
  },
  {
    q: "9. How many participants can join?",
    a: "The January batch has a capacity of 20 participants.",
  },
  {
    q: "10. How do I register?",
    a: "Complete the registration form, select your appointment slot and pay ₹9 to book your clarity call.",
  },
];

export default function QMindsForAdultsPage() {
  return (
    <>
      <SiteHeader />

      <main className="bg-[#f4faf8] pb-24 md:pb-0">
        {/* SECTION 01 – HERO SECTION */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#021B17] via-[#054038] to-[#085A4E] py-16 text-white lg:py-24">
          <QuantumWaveStream theme="dark" className="opacity-70" />
          <QuantumAtomOrbital theme="dark" size={480} className="pointer-events-none absolute -right-28 -top-28 opacity-35" />
          <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-[#FFC845]/15 blur-3xl" aria-hidden />

          <div className="container-qs relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD875]/45 bg-[#FFC845]/15 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-[#FFD875]">
                <span className="h-2 w-2 rounded-full bg-[#FFD875] animate-pulse" />
                Q-MINDS FOR ADULTS
              </span>
              <h1 className="mt-5 text-3xl font-black uppercase leading-tight tracking-tight sm:text-5xl lg:text-[50px]">
                WHAT IF YOUR MIND CAN DO <span className="text-[#2BD6B4]">MORE THAN YOU THINK?</span>
              </h1>
              <p className="mt-5 text-lg font-semibold text-[#E2F7F2] sm:text-xl">
                Explore Your Potential. Expand Your Thinking. Discover New Possibilities.
              </p>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/85">
                An experiential learning programme exploring focus, sensory awareness, observation, imagination and creative thinking.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#introducing"
                  className="btn-3d btn-3d-mint inline-flex items-center gap-2 rounded-xl px-7 py-4 text-sm font-extrabold uppercase tracking-wide text-brand-deep"
                >
                  EXPLORE Q-MINDS
                  <Icon name="arrowRight" size={16} />
                </a>
                <a
                  href="#clarity-call"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/10 px-7 py-4 text-sm font-extrabold uppercase tracking-wide text-white backdrop-blur transition hover:bg-white/20"
                >
                  BOOK YOUR CLARITY CALL @ ₹9
                </a>
              </div>
            </div>

            {/* Hero Visual Card */}
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-[28px] border border-white/20 bg-white/[0.06] p-3 shadow-2xl backdrop-blur-md">
                <div className="relative aspect-[4/3.4] overflow-hidden rounded-[20px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/rbiq/rbiq-hero.jpg"
                    alt="Adult participating in a guided blindfold experiential activity at Q-Minds"
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#021B17]/90 via-[#021B17]/30 to-transparent" />
                  <div className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#2BD6B4]/40 bg-[#021B17]/80 px-3 py-1 text-[11px] font-bold text-[#2BD6B4] backdrop-blur">
                    <Icon name="eye" size={13} /> Guided Blindfold Activity
                  </div>
                  <div className="absolute inset-x-3.5 bottom-3.5 rounded-2xl border border-white/15 bg-[#03241E]/85 p-4 backdrop-blur-xl">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFD875]">
                      January 2027 Batch · Adyar, Chennai
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white">
                      2 Days Physical Workshop + 12 Weeks Follow-up · 20 Adults Only
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 02 – INTRODUCING Q-MINDS */}
        <section id="introducing" className="container-qs py-16">
          <div className="mx-auto max-w-4xl rounded-3xl border border-[#CFE3DD] bg-white p-8 text-center shadow-sm sm:p-12">
            <span className="inline-block rounded-full bg-brand-teal100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
              Introducing Q-Minds
            </span>
            <h2 className="mt-3 text-2xl font-black uppercase tracking-tight text-brand-deep sm:text-4xl">
              YOUR MIND. NEW POSSIBILITIES.
            </h2>
            <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-[#334b45] sm:text-lg">
              Q-Minds by Q-School introduces adults to a unique learning experience through guided activities, conscious awareness and structured developmental practices.
            </p>
            <p className="mx-auto mt-3 max-w-2xl text-base font-bold text-brand-teal sm:text-lg">
              Discover new ways to observe, think, learn and explore.
            </p>
          </div>
        </section>

        {/* SECTION 03 – EXPERIENCE THE DIFFERENCE */}
        <section id="experience" className="bg-white py-16">
          <div className="container-qs grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-block rounded-full bg-brand-teal100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                Experience the Difference
              </span>
              <h2 className="mt-3 text-2xl font-black uppercase tracking-tight text-brand-deep sm:text-4xl">
                BEYOND WHAT YOUR EYES CAN SEE.
              </h2>
              <p className="mt-4 text-base font-medium text-[#334b45]">
                Explore guided experiential activities designed around:
              </p>

              <ul className="mt-5 space-y-3">
                {EXPERIENCE_POINTS.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 rounded-2xl border border-[#DFEEE9] bg-[#F6FBF9] px-4 py-3.5 text-sm font-semibold text-brand-ink sm:text-[15px]"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-deep text-[#2BD6B4]">
                      <Icon name="check" size={14} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 overflow-hidden rounded-3xl border border-[#CFE3DD] bg-[#042A24] shadow-md">
                  <div className="relative aspect-[16/9]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/rbiq/clairaudience.jpg"
                      alt="Guided blindfold sensory activity experience"
                      className="h-full w-full object-cover opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#021B17]/85 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#2BD6B4]">
                          Guided Sensory Experience
                        </p>
                        <p className="text-sm font-bold text-white">Blindfold-Based Experiential Learning</p>
                      </div>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2BD6B4] text-[#021B17] shadow-lg">
                        <Icon name="play" size={16} />
                      </span>
                    </div>
                  </div>
                </div>
                <div className="overflow-hidden rounded-2xl border border-[#CFE3DD] bg-white shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/rbiq/parallel-processing.jpg"
                    alt="Focus and concentration activity"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <p className="px-3.5 py-2.5 text-xs font-bold text-brand-deep">Focus &amp; Concentration</p>
                </div>
                <div className="overflow-hidden rounded-2xl border border-[#CFE3DD] bg-white shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/programs/quantum-vision.jpg"
                    alt="Observation and perception practice"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <p className="px-3.5 py-2.5 text-xs font-bold text-brand-deep">Observation &amp; Perception</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 04 – WHAT WILL YOU EXPLORE? */}
        <section id="explore" className="container-qs py-16">
          <div className="text-center">
            <span className="inline-block rounded-full bg-brand-teal100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
              What Will You Explore?
            </span>
            <h2 className="mt-3 text-2xl font-black uppercase tracking-tight text-brand-deep sm:text-4xl">
              DISCOVER WHAT&apos;S POSSIBLE.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {EXPLORE_PILLARS.map((p, idx) => (
              <div
                key={p.title}
                className="group rounded-3xl border border-[#CFE3DD] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-teal hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#054038] to-[#0E937E] text-[#2BD6B4] shadow-sm">
                    <Icon name={p.icon} size={22} />
                  </span>
                  <span className="font-mono text-xs font-bold text-[#8AA39C]">0{idx + 1}</span>
                </div>
                <h3 className="mt-4 text-base font-extrabold uppercase tracking-tight text-brand-deep">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#3a524c]">{p.desc}</p>
              </div>
            ))}
          </div>

          <p className="mx-auto mt-8 max-w-3xl text-center text-base font-semibold text-brand-deep">
            Discover approaches to thinking beyond familiar patterns and exploring new possibilities.
          </p>
        </section>

        {/* SECTION 05 – YOUR LEARNING JOURNEY */}
        <section id="journey" className="bg-gradient-to-br from-[#032924] via-[#054038] to-[#085A4E] py-16 text-white">
          <div className="container-qs">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-block rounded-full border border-[#2BD6B4]/40 bg-[#2BD6B4]/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#2BD6B4]">
                Your Learning Journey
              </span>
              <h2 className="mt-3 text-2xl font-black uppercase tracking-tight sm:text-4xl">
                2 DAYS OF IMMERSIVE LEARNING. <span className="text-[#FFD875]">12 WEEKS OF CONTINUED DEVELOPMENT.</span>
              </h2>
              <p className="mt-4 text-base text-white/85">
                Q-Minds combines an immersive physical workshop with a structured follow-up learning journey.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-white/15 bg-white/[0.07] p-7 backdrop-blur-md">
                <span className="inline-block rounded-full bg-[#2BD6B4]/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#2BD6B4]">
                  PHASE 01 – PHYSICAL WORKSHOP
                </span>
                <h3 className="mt-4 text-2xl font-extrabold text-white">2-Day Guided Immersion</h3>
                <p className="mt-2 text-base leading-relaxed text-white/85">
                  Two days of guided experiential learning at Adyar, Chennai.
                </p>
              </div>
              <div className="rounded-3xl border border-white/15 bg-white/[0.07] p-7 backdrop-blur-md">
                <span className="inline-block rounded-full bg-[#FFC845]/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#FFD875]">
                  PHASE 02 – FOLLOW-UP CLASSES
                </span>
                <h3 className="mt-4 text-2xl font-extrabold text-white">12 Weeks of Continued Growth</h3>
                <p className="mt-2 text-base leading-relaxed text-white/85">
                  12 weeks of continued learning through online or offline classes.
                </p>
              </div>
            </div>

            {/* Programme Structure Strip */}
            <div className="mt-8 rounded-3xl border border-white/15 bg-[#021B17]/60 p-6 backdrop-blur-md">
              <p className="text-center text-xs font-extrabold uppercase tracking-widest text-[#2BD6B4]">
                PROGRAMME STRUCTURE
              </p>
              <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {PROGRAMME_STRUCTURE.map((s) => (
                  <div key={s.label} className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 text-center">
                    <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#2BD6B4]/15 text-[#2BD6B4]">
                      <Icon name={s.icon} size={18} />
                    </span>
                    <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-white/65">{s.label}</p>
                    <p className="mt-1 text-lg font-extrabold text-white">{s.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 text-center">
              <a
                href="#workshop"
                className="btn-3d btn-3d-mint inline-flex items-center gap-2 rounded-xl px-7 py-4 text-sm font-extrabold uppercase tracking-wide text-brand-deep"
              >
                EXPLORE THE PROGRAMME
                <Icon name="arrowRight" size={16} />
              </a>
            </div>
          </div>
        </section>

        {/* SECTION 06 – WHO IS THIS FOR? */}
        <section id="who-is-this-for" className="container-qs py-16">
          <div className="mx-auto max-w-5xl rounded-3xl border border-[#CFE3DD] bg-white p-8 shadow-sm sm:p-12">
            <div className="text-center">
              <span className="inline-block rounded-full bg-brand-teal100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                Who Is This For?
              </span>
              <h2 className="mt-3 text-2xl font-black uppercase tracking-tight text-brand-deep sm:text-4xl">
                MAKE TIME TO EXPLORE YOUR OWN POTENTIAL.
              </h2>
              <p className="mt-3 text-base font-semibold text-[#41564f]">For adults who want to:</p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {AUDIENCE_POINTS.map((pt) => (
                <div
                  key={pt}
                  className="flex items-start gap-3 rounded-2xl border border-[#DFEEE9] bg-[#F6FBF9] p-4"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-teal text-white">
                    <Icon name="check" size={13} />
                  </span>
                  <p className="text-sm font-semibold text-brand-ink sm:text-[15px]">{pt}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 07 – BENEFITS OF THE PROGRAMME */}
        <section id="benefits" className="bg-white py-16">
          <div className="container-qs">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-block rounded-full bg-brand-teal100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                Benefits of the Programme
              </span>
              <h2 className="mt-3 text-2xl font-black uppercase tracking-tight text-brand-deep sm:text-4xl">
                AN EXPERIENCE THAT ENCOURAGES YOU TO THINK DIFFERENTLY.
              </h2>
              <p className="mt-3 text-base text-[#3a524c]">
                Through structured activities and continued participation, Q-Minds explores:
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {BENEFITS.map((b) => (
                <div
                  key={b.title}
                  className="flex flex-col items-center rounded-3xl border border-[#DFEEE9] bg-[#F8FCFB] p-6 text-center shadow-2xs transition hover:-translate-y-0.5 hover:border-brand-teal hover:shadow-md"
                >
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${b.accent} text-white shadow-md`}
                  >
                    <Icon name={b.icon} size={24} />
                  </span>
                  <p className="mt-4 text-[15px] font-extrabold text-brand-deep">{b.title}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 08 – REAL EXPERIENCES. REAL VOICES. */}
        <section id="voices" className="container-qs py-16">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-block rounded-full bg-[#FFF8E1] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#8A5A00]">
              Real Experiences. Real Voices.
            </span>
            <h2 className="mt-3 text-2xl font-black uppercase tracking-tight text-brand-deep sm:text-4xl">
              HEAR FROM OUR TRAINERS.
            </h2>
            <p className="mt-3 text-base text-[#3a524c]">
              Discover experiences and perspectives from people associated with Q-Minds.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TRAINER_VOICES.map((t) => (
              <div
                key={t.badge}
                className="flex flex-col justify-between rounded-3xl border border-[#CFE3DD] bg-white p-6 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#054038] to-[#0E937E] text-sm font-black text-[#2BD6B4]">
                      {t.initials}
                    </span>
                    <span className="rounded-full bg-[#F1F8F6] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-brand-teal">
                      {t.badge}
                    </span>
                  </div>
                  <p className="mt-4 text-sm italic leading-relaxed text-[#334b45]">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <div className="mt-5 border-t border-[#EEF3F1] pt-3">
                  <p className="text-xs font-extrabold text-brand-deep">{t.role}</p>
                  <p className="text-[11px] text-[#6b807b]">Q-School · Q-Minds</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 09 – MEET YOUR MENTORS */}
        <section id="mentors" className="bg-white py-16">
          <div className="container-qs">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-block rounded-full bg-brand-teal100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                Meet Your Mentors
              </span>
              <h2 className="mt-3 text-2xl font-black uppercase tracking-tight text-brand-deep sm:text-4xl">
                GUIDANCE THAT INSPIRES EXPLORATION.
              </h2>
            </div>

            <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Mentor 1: Founder */}
              <div className="rounded-3xl border border-[#CFE3DD] bg-gradient-to-br from-[#03241E] via-[#054038] to-[#085A4E] p-7 text-white shadow-lg">
                <div className="flex items-center gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFD875] via-[#F4B63F] to-[#D99116] text-2xl font-black text-[#03221D] shadow-md">
                    JA
                  </div>
                  <div>
                    <span className="inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#FFD875]">
                      Mentor 01
                    </span>
                    <h3 className="mt-1 text-xl font-black uppercase tracking-tight text-white">DR. J. ARAWINDHAN</h3>
                    <p className="text-xs font-semibold text-[#2BD6B4]">Founder &amp; Chief Mentor – Q-School</p>
                  </div>
                </div>
                <p className="mt-5 text-sm leading-relaxed text-white/85">
                  Founder and Chief Mentor of Q-School, guiding structured experiential learning programmes designed to cultivate conscious awareness, sharper focus, observation, and creative thinking across learners of all ages.
                </p>
              </div>

              {/* Mentor 2: Coach */}
              <div className="rounded-3xl border border-[#CFE3DD] bg-[#F7FBF9] p-7 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-brand-teal100 text-brand-deep">
                    <Icon name="users" size={32} />
                  </div>
                  <div>
                    <span className="inline-block rounded-full bg-brand-teal100 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-brand-deep">
                      Mentor 02
                    </span>
                    <h3 className="mt-1 text-xl font-black uppercase tracking-tight text-brand-deep">MEET YOUR COACH</h3>
                    <p className="text-xs font-semibold text-brand-teal">Q-Minds Workshop Facilitator · Adyar, Chennai</p>
                  </div>
                </div>
                <p className="mt-5 text-sm leading-relaxed text-[#3a524c]">
                  Experienced Q-Minds facilitator guiding participants step-by-step through the 2-day immersive physical workshop and 12-week structured follow-up classes with personalised attention in a 20-participant batch.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 10 – JANUARY 2027 WORKSHOP */}
        <section id="workshop" className="container-qs py-16">
          <div className="mx-auto max-w-4xl">
            <div className="text-center">
              <span className="inline-block rounded-full bg-[#FFF8E1] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#8A5A00]">
                January 2027 Workshop
              </span>
              <h2 className="mt-3 text-2xl font-black uppercase tracking-tight text-brand-deep sm:text-4xl">
                YOUR Q-MINDS EXPERIENCE STARTS HERE.
              </h2>
            </div>

            <div className="mt-8 overflow-hidden rounded-3xl border border-[#CFE3DD] bg-white shadow-md">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-deep text-white">
                  <tr>
                    <th className="px-6 py-4 text-xs font-extrabold uppercase tracking-wider">Workshop Details</th>
                    <th className="px-6 py-4 text-xs font-extrabold uppercase tracking-wider">Information</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7F0ED]">
                  {WORKSHOP_TABLE.map((row) => (
                    <tr key={row.label} className="hover:bg-[#F7FBF9]">
                      <td className="px-6 py-4 font-bold text-[#41564f]">{row.label}</td>
                      <td className="px-6 py-4 font-extrabold text-brand-deep">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* SECTION 11 – BOOK YOUR CLARITY CALL */}
        <section id="clarity-call" className="relative overflow-hidden bg-gradient-to-br from-[#021B17] via-[#054038] to-[#085A4E] py-16 text-white lg:py-20">
          <QuantumWaveStream theme="dark" className="opacity-45" />
          <div className="container-qs relative z-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD875]/45 bg-[#FFC845]/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#FFD875]">
                Book Your Clarity Call
              </span>
              <h2 className="mt-4 text-2xl font-black uppercase leading-tight tracking-tight sm:text-4xl">
                YOUR FIRST STEP TOWARDS NEW POSSIBILITIES. <span className="text-[#2BD6B4]">JUST ₹9.</span>
              </h2>
              <p className="mt-4 text-base font-medium leading-relaxed text-white/90">
                Have questions about Q-Minds? Connect with our team through a personalised 15-minute clarity call.
              </p>

              <div className="mt-7 rounded-3xl border border-white/15 bg-white/[0.07] p-6 backdrop-blur">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#FFD875]">
                  YOUR CLARITY CALL INCLUDES:
                </p>
                <ul className="mt-4 space-y-3">
                  {CLARITY_INCLUDES.map((item) => (
                    <li key={item} className="flex items-center gap-3 text-sm font-semibold text-white">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2BD6B4]/20 text-[#2BD6B4]">
                        <Icon name="check" size={13} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 rounded-2xl border border-[#FFD875]/35 bg-[#FFC845]/10 p-4 text-xs leading-relaxed text-[#FFF3D1]">
                <strong className="font-extrabold uppercase tracking-wide text-[#FFD875]">Important Note:</strong>{" "}
                ₹9 is exclusively for clarity-call registration. It is not the workshop fee, an advance payment or an instalment.
              </div>
            </div>

            <div className="lg:col-span-7">
              <QMindsClarityForm />
            </div>
          </div>
        </section>

        {/* SECTION 12 – FREQUENTLY ASKED QUESTIONS */}
        <section id="faq" className="container-qs py-16">
          <div className="mx-auto max-w-4xl">
            <div className="text-center">
              <span className="inline-block rounded-full bg-brand-teal100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                Frequently Asked Questions
              </span>
              <h2 className="mt-3 text-2xl font-black uppercase tracking-tight text-brand-deep sm:text-4xl">
                Everything You Need to Know
              </h2>
            </div>

            <div className="mt-8 space-y-3">
              {FAQS.map((item, idx) => (
                <details
                  key={item.q}
                  open={idx === 0}
                  className="group rounded-2xl border border-[#CFE3DD] bg-white px-5 py-4 shadow-2xs transition open:border-brand-teal open:shadow-sm"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-extrabold text-brand-deep sm:text-[15px]">
                    <span>{item.q}</span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EEF7F4] text-brand-teal transition-transform group-open:rotate-180">
                      <Icon name="chevDown" size={15} />
                    </span>
                  </summary>
                  <p className="mt-3 border-t border-[#EEF3F1] pt-3 text-sm leading-relaxed text-[#3a524c]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="bg-gradient-to-r from-[#021B17] via-[#054038] to-[#085A4E] py-16 text-white">
          <div className="container-qs max-w-3xl text-center">
            <h2 className="text-2xl font-black uppercase tracking-tight sm:text-4xl">
              YOUR MIND HAS <span className="text-[#2BD6B4]">MORE TO EXPLORE.</span>
            </h2>
            <p className="mt-3 text-base font-medium text-white/90 sm:text-lg">
              Take the first step. Experience Q-Minds.
            </p>
            <div className="mt-7">
              <a
                href="#clarity-call"
                className="btn-3d btn-3d-mint inline-flex items-center gap-2 rounded-xl px-8 py-4 text-sm font-extrabold uppercase tracking-wide text-brand-deep"
              >
                BOOK YOUR CLARITY CALL @ ₹9
                <Icon name="arrowRight" size={16} />
              </a>
            </div>
            <p className="mt-6 text-xs font-bold uppercase tracking-widest text-white/65">
              Q-School | Q-Minds for Adults
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
