import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { QMindsClarityForm } from "@/components/q-minds-clarity-form";
import { QMindsFaqSection, type FaqItem } from "@/components/q-minds-faq";
import { QuantumWaveStream } from "@/components/ui/quantum-effects";

export const metadata: Metadata = {
  title: "Q-Minds for Adults | Awaken Your Awareness. Explore Your Intuition. — Q-School",
  description:
    "An immersive experiential programme bringing together guided meditation, breathwork, brain exercises and sensory activities to help adults explore concentration, intuition and conscious living. 23 & 24 January 2027 at Adyar, Chennai + 12 Guided Online Classes.",
  alternates: { canonical: "/qminds-workshop" },
  openGraph: {
    title: "Q-Minds for Adults | Awaken Your Awareness. Explore Your Intuition.",
    description:
      "2-Day Immersive Workshop at Adyar, Chennai (23 & 24 January 2027) + 12 Guided Online Classes. Limited to 20 adults. Book Your Clarity Call @ ₹9.",
    type: "website",
  },
};

const BENEFITS: { title: string; desc: string; icon: IconName; accent: string }[] = [
  {
    title: "Focus & Concentration",
    desc: "Practise directing and sustaining attention.",
    icon: "checkCircle",
    accent: "from-emerald-500 to-teal-600",
  },
  {
    title: "Sensory Awareness",
    desc: "Become more attentive to everyday sensory experiences.",
    icon: "eye",
    accent: "from-cyan-500 to-teal-600",
  },
  {
    title: "Intuitive Awareness",
    desc: "Explore inner impressions and intuitive thinking.",
    icon: "star",
    accent: "from-amber-500 to-orange-500",
  },
  {
    title: "Mind-Body Connection",
    desc: "Experience the relationship between movement, breath and relaxation.",
    icon: "heart",
    accent: "from-rose-500 to-pink-600",
  },
  {
    title: "Conscious Living",
    desc: "Cultivate mindful listening, observation and intentional habits.",
    icon: "globe",
    accent: "from-violet-500 to-purple-600",
  },
];

const JOURNEY_STEPS = [
  {
    badge: "Day 1",
    title: "Introduction & Preparation",
    desc: "Brain exercises, breathwork, light-based focus, chanting, meditation and introductory sensory activities. One-hour music sessions in the morning and evening.",
    image: "/images/q-minds/workshop-breathwork.jpg",
    alt: "Adults practising guided breathwork during Day 1 of Q-Minds Workshop",
  },
  {
    badge: "Day 2",
    title: "Deepening the Experience",
    desc: "Continued guided practices, progressive sensory challenges and reflection. One-hour music sessions in the morning and afternoon.",
    image: "/images/q-minds/workshop-blindfold-sensory.jpg",
    alt: "Participant exploring supervised sensory awareness on Day 2 of Q-Minds Workshop",
  },
  {
    badge: "Follow-Up",
    title: "12 Guided Online Classes",
    desc: "Continue practising with facilitator guidance, progressive activities and reflection beyond the physical workshop.",
    image: "/images/q-minds/workshop-music-session.jpg",
    alt: "Adult relaxing in a guided music and reflection session",
  },
];

const WHO_IS_THIS_FOR = [
  "Parents who wish to explore conscious awareness and personal development.",
  "Working professionals looking to cultivate better attention habits.",
  "Entrepreneurs and leaders interested in intuitive thinking and mindful decision-making.",
  "Educators interested in experiential learning.",
  "Adults interested in meditation, mindfulness and sensory exploration.",
  "Individuals seeking a meaningful break from their everyday routines.",
  "Anyone curious about the relationship between the mind, senses and awareness.",
];

const WORKSHOP_TABLE = [
  { label: "Dates", value: "23 & 24 January 2027" },
  { label: "Participants", value: "Parents" },
  { label: "Duration", value: "2 Days" },
  { label: "Venue", value: "Adyar, Chennai" },
  { label: "Follow-up", value: "12 Guided Online Classes" },
  { label: "Format", value: "Physical Workshop + Online Follow-up" },
  { label: "Batch Capacity", value: "20 Adults" },
  { label: "Language", value: "To be confirmed" },
  { label: "Workshop Timings", value: "To be confirmed" },
];

const WORKSHOP_FAQS: FaqItem[] = [
  {
    num: "01",
    q: "What is Q-Minds?",
    a: "An experiential programme exploring focus, sensory awareness, intuition and mindfulness.",
    category: "programme",
    tag: "Programme",
  },
  {
    num: "02",
    q: "Is this a midbrain activation programme?",
    a: "It uses practices associated with programmes popularly called midbrain activation, without claiming to activate specific glands or brain regions.",
    category: "programme",
    tag: "Programme",
  },
  {
    num: "03",
    q: "Why are blindfolds used?",
    a: "To temporarily reduce visual input and explore other available sensory cues in safe, supervised activities. Seeing colours or reading without vision is not scientifically established.",
    category: "workshop",
    tag: "Methodology",
  },
  {
    num: "04",
    q: "How long is the programme?",
    a: "A two-day physical workshop followed by 12 guided online classes.",
    category: "workshop",
    tag: "Workshop",
  },
  {
    num: "05",
    q: "Is this a medical treatment?",
    a: "No. It is a personal development programme, not a substitute for healthcare.",
    category: "programme",
    tag: "Programme",
  },
  {
    num: "06",
    q: "Is ₹9 the workshop fee?",
    a: "No. It is the clarity-call registration fee.",
    category: "clarity",
    tag: "₹9 Clarity Call",
  },
];

const WA_URL =
  "https://wa.me/919944454840?text=" +
  encodeURIComponent("Hi Q-School, I would like to know more about the Q-Minds for Adults Workshop (23 & 24 Jan 2027, Adyar, Chennai).");

function WhatsAppLogo({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.29-1.65a11.88 11.88 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42ZM12.07 21.8h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.86 9.86 0 0 1-1.52-5.26c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.88-9.9 9.88Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

export default function QMindsWorkshopLandingPage() {
  return (
    <div className="min-h-screen bg-[#f4faf8] text-brand-ink">
      {/* Focused Landing Page Header */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#021B17]/95 text-white backdrop-blur-md">
        <div className="container-qs flex h-[70px] items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Q-School" className="h-9 w-auto rounded-lg bg-white px-2 py-1" />
            <div className="hidden sm:block leading-tight">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#2BD6B4]">Q-Minds for Adults</p>
              <p className="text-[11px] font-semibold text-white/75">2-Day Workshop + 12 Online Classes</p>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <a
              href={WA_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#1ebe5d]"
            >
              <WhatsAppLogo size={15} />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
            <a
              href="tel:+919944454840"
              className="hidden lg:inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-bold text-white/90 transition hover:bg-white/15"
            >
              <Icon name="phone" size={14} className="text-[#2BD6B4]" />
              +91 99444 54840
            </a>
            <a
              href="#clarity-call"
              className="btn-3d btn-3d-mint inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold uppercase tracking-wide text-brand-deep sm:px-5"
            >
              Book Clarity Call @ ₹9
              <Icon name="arrowRight" size={14} />
            </a>
          </div>
        </div>
      </header>

      <main className="pb-24 md:pb-0">
        {/* 01 / HERO BANNER (Split: Copy + Live ₹9 Clarity Call Form) */}
        <section id="clarity-call" className="relative overflow-hidden bg-[#021B17] py-12 text-white lg:py-16">
          {/* Background Photo with Deep Overlay Shadows */}
          <div className="absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/q-minds/workshop-hero-awareness.jpg"
              alt="Adult meditating with guided breathwork, focus, chanting, music and sensory awareness"
              className="h-full w-full object-cover object-center opacity-45"
            />
            <div className="absolute inset-0 bg-[#011310]/45" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#011411]/96 via-[#032620]/88 to-[#021B17]/80" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#021B17] via-transparent to-[#011411]/60" />
          </div>
          <QuantumWaveStream theme="dark" className="opacity-35" />

          <div className="container-qs relative z-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:items-center">
            {/* Left Pitch Column */}
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD875]/50 bg-[#FFC845]/15 px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-widest text-[#FFD875]">
                <span className="h-2 w-2 rounded-full bg-[#FFD875] animate-pulse" />
                Q-MINDS FOR ADULTS · Q-SCHOOL
              </span>

              <h1 className="mt-5 text-3xl font-black leading-[1.1] tracking-tight text-white [text-shadow:0_4px_24px_rgba(0,0,0,0.65)] sm:text-5xl">
                Awaken Your Awareness.{" "}
                <span className="text-[#2BD6B4]">Explore Your Intuition.</span>
              </h1>

              <p className="mt-4 text-lg font-semibold text-[#EAFBF7] [text-shadow:0_2px_12px_rgba(0,0,0,0.6)] sm:text-xl">
                Heighten your awareness. Sharpen your focus. Discover the possibilities within.
              </p>

              <p className="mt-3 text-sm leading-relaxed text-white/90 sm:text-base">
                An immersive experiential programme that brings together guided meditation, breathwork, brain exercises and sensory activities to help adults explore concentration, intuition and conscious living.
              </p>

              {/* Programme Highlight Strip */}
              <div className="mt-5 inline-flex items-center gap-2 rounded-2xl border border-[#2BD6B4]/40 bg-[#032922]/85 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wide text-[#2BD6B4] backdrop-blur-sm sm:text-sm">
                <Icon name="calendar" size={15} />
                2-Day Immersive Workshop + 12 Guided Online Classes
              </div>

              {/* Key Workshop Facts Grid */}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-3.5 backdrop-blur-sm">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#2BD6B4]">
                    <Icon name="calendar" size={13} /> Workshop Dates
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-white">23 &amp; 24 January 2027</p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-3.5 backdrop-blur-sm">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#2BD6B4]">
                    <Icon name="pin" size={13} /> Venue
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-white">Adyar, Chennai</p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-3.5 backdrop-blur-sm">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FFD875]">
                    <Icon name="users" size={13} /> Batch Capacity
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-white">Limited to 20 Adults</p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-3.5 backdrop-blur-sm">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FFD875]">
                    <Icon name="clock" size={13} /> Clarity Call
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-white">15-Min Call @ ₹9</p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#clarity-call-form"
                  className="btn-3d btn-3d-mint inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-xs font-extrabold uppercase tracking-wide text-brand-deep"
                >
                  Book Your Clarity Call @ ₹9
                  <Icon name="arrowRight" size={14} />
                </a>
                <a
                  href={WA_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-xs font-extrabold uppercase tracking-wide text-white shadow-md transition hover:bg-[#1ebe5d]"
                >
                  <WhatsAppLogo size={15} />
                  Chat on WhatsApp
                </a>
              </div>
            </div>

            {/* Right Conversion Form Column */}
            <div className="lg:col-span-6">
              <QMindsClarityForm id="clarity-call-form" />
            </div>
          </div>
        </section>

        {/* 02 / INTRODUCING Q-MINDS */}
        <section id="introducing" className="container-qs py-16">
          <div className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#CFE3DD] bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-block rounded-full bg-brand-teal100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                02 · Introducing Q-Minds
              </span>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-brand-deep sm:text-4xl">
                Discover the Power of Conscious Awareness
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#334b45]">
                How often do we hear without truly listening, look without noticing, or move through our day without being fully present? In a world filled with distractions, Q-Minds invites you to slow down and reconnect with yourself.
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#334b45]">
                Through structured activities and guided practices, explore the relationship between your mind, senses and attention. The programme encourages a more mindful approach to everyday experiences, with opportunities for personal reflection and intuitive exploration.
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-[#CFE3DD] shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/q-minds/workshop-meditation.jpg"
                  alt="Group of adults practising calm guided meditation at Q-Minds"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 03 / UNDERSTANDING SENSORY AWARENESS */}
        <section id="sensory-awareness" className="bg-white py-16">
          <div className="container-qs grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-[#CFE3DD] bg-[#042A24] shadow-lg">
                <div className="relative aspect-[16/10]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/q-minds/workshop-blindfold-sensory.jpg"
                    alt="Supervised blindfold-based sensory awareness activity for adults"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#021B17]/80 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2BD6B4]/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#2BD6B4] backdrop-blur-sm">
                      <Icon name="eye" size={13} /> Safe, Supervised Sensory Activities
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-6">
              <span className="inline-block rounded-full bg-brand-teal100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                03 · Understanding Sensory Awareness
              </span>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-brand-deep sm:text-4xl">
                Beyond Everyday Visual Distractions
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#334b45]">
                Our eyes, ears, nose, tongue and skin receive information that the brain interprets. Q-Minds encourages participants to become more attentive to these experiences.
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#334b45]">
                By temporarily reducing visual distractions in selected activities, participants explore other available sensory cues, imagination and inner impressions.
              </p>
              <div className="mt-6 rounded-2xl border-l-4 border-brand-teal bg-[#F4FAF8] px-5 py-4">
                <p className="text-base font-extrabold text-brand-deep">
                  Observe more consciously. Experience more deeply. Respond more mindfully.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 05 / INTUITION & INNER CONNECTION */}
        <section id="intuition" className="container-qs py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-block rounded-full bg-[#FFF8E1] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#8A5A00]">
                04 · Intuition &amp; Inner Connection
              </span>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-brand-deep sm:text-4xl">
                Listen Within. Observe Consciously.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#334b45]">
                Intuition can draw on experience, memory and subconscious pattern recognition. Q-Minds offers a space to explore inner impressions through meditation, visualisation, sensory activities and reflection.
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#334b45]">
                Participants are invited to discover a personal sense of connection and become more attentive to their thoughts and surroundings.
              </p>
              <div className="mt-6">
                <a
                  href="#clarity-call-form"
                  className="btn-3d btn-3d-teal inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-extrabold uppercase tracking-wide text-white"
                >
                  Book My Clarity Call @ ₹9
                  <Icon name="arrowRight" size={15} />
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="overflow-hidden rounded-3xl border border-[#CFE3DD] bg-white shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/q-minds/workshop-breathwork.jpg"
                    alt="Guided breathwork and mindful awareness session"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="p-4">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-brand-teal">Breathwork &amp; Presence</p>
                    <p className="mt-1 text-xs text-[#41564f]">Calming the mind through structured breathing practices.</p>
                  </div>
                </div>
                <div className="overflow-hidden rounded-3xl border border-[#CFE3DD] bg-white shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/q-minds/workshop-music-session.jpg"
                    alt="Guided music relaxation and reflection session"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="p-4">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-brand-teal">Music &amp; Reflection</p>
                    <p className="mt-1 text-xs text-[#41564f]">Dedicated one-hour guided music sessions for deep stillness.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 06 / BENEFITS OF THE PROGRAMME */}
        <section id="benefits" className="bg-white py-16">
          <div className="container-qs">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-block rounded-full bg-brand-teal100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                Benefits of the Programme
              </span>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-brand-deep sm:text-4xl">
                What You Cultivate Through Q-Minds
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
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
                  <h3 className="mt-4 text-[15px] font-extrabold text-brand-deep">{b.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#3a524c]">{b.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 07 / YOUR LEARNING JOURNEY */}
        <section id="journey" className="bg-gradient-to-br from-[#032924] via-[#054038] to-[#085A4E] py-16 text-white">
          <div className="container-qs">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-block rounded-full border border-[#2BD6B4]/40 bg-[#2BD6B4]/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#2BD6B4]">
                Your Learning Journey
              </span>
              <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-4xl">
                2-Day Immersive Workshop + <span className="text-[#FFD875]">12 Guided Online Classes</span>
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {JOURNEY_STEPS.map((step) => (
                <div
                  key={step.badge}
                  className="flex flex-col overflow-hidden rounded-3xl border border-white/15 bg-white/[0.07] backdrop-blur-md"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={step.image} alt={step.alt} className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#03241E]/85 via-transparent to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full bg-[#FFD875] px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#021B17]">
                      {step.badge}
                    </span>
                  </div>
                  <div className="flex-1 p-6">
                    <h3 className="text-lg font-extrabold text-white">{step.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-white/85">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 08 / WHO IS THIS FOR? */}
        <section id="who-is-this-for" className="container-qs py-16">
          <div className="mx-auto max-w-5xl rounded-3xl border border-[#CFE3DD] bg-white p-8 shadow-sm sm:p-12">
            <div className="text-center">
              <span className="inline-block rounded-full bg-brand-teal100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
                Who Is This For?
              </span>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-brand-deep sm:text-4xl">
                Designed for Curious, Mindful Adults
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {WHO_IS_THIS_FOR.map((pt) => (
                <div
                  key={pt}
                  className="flex items-start gap-3 rounded-2xl border border-[#DFEEE9] bg-[#F6FBF9] p-4"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-teal text-white">
                    <Icon name="check" size={13} />
                  </span>
                  <p className="text-sm font-semibold text-brand-ink">{pt}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-2xl border border-[#BFE6DC] bg-[#EEF8F5] p-5 text-center">
              <p className="text-sm font-bold text-brand-deep sm:text-base">
                No previous experience in meditation or sensory-based activities is required.
              </p>
              <p className="mt-1 text-sm font-semibold text-brand-teal">
                All you need is curiosity, openness and a willingness to explore.
              </p>
            </div>
          </div>
        </section>

        {/* MEET YOUR MENTORS (Preserved) */}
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
                  Experienced Q-Minds facilitator guiding participants step-by-step through the 2-day immersive physical workshop and 12 guided online follow-up classes with personalised attention in a 20-participant batch.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* JANUARY 2027 WORKSHOP DETAILS (Preserved) */}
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

        {/* 09 / REGISTRATION & CLARITY CALL BANNER */}
        <section className="bg-white py-14">
          <div className="container-qs">
            <div className="mx-auto max-w-4xl rounded-3xl border border-[#CFE3DD] bg-gradient-to-br from-[#F2FAF7] to-white p-8 text-center shadow-sm sm:p-12">
              <span className="inline-block rounded-full bg-[#FFF8E1] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#8A5A00]">
                Registration &amp; Clarity Call
              </span>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-brand-deep sm:text-4xl">
                Begin Your Journey of Conscious Exploration
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-[#334b45]">
                Give yourself two days to slow down, reconnect with your senses and explore new dimensions of awareness.
              </p>
              <p className="mt-4 inline-block rounded-full bg-brand-deep px-4 py-1.5 text-xs font-extrabold tracking-wide text-[#FFD875]">
                23 &amp; 24 January 2027 &nbsp;|&nbsp; Adyar, Chennai &nbsp;|&nbsp; Limited to 20 adults
              </p>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#41564f]">
                Curious about Q-Minds? Book a 15-minute clarity call to understand the workshop, its methodology, follow-up classes and enrolment details.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="#clarity-call-form"
                  className="btn-3d btn-3d-teal inline-flex items-center gap-2 rounded-xl px-7 py-4 text-sm font-extrabold uppercase tracking-wide text-white"
                >
                  Book My Clarity Call @ ₹9
                  <Icon name="arrowRight" size={16} />
                </a>
              </div>
              <p className="mt-3 text-xs font-semibold text-[#5d716b]">
                ₹9 covers the clarity call only, not the workshop fee.
              </p>
            </div>
          </div>
        </section>

        {/* 10 / FREQUENTLY ASKED QUESTIONS */}
        <QMindsFaqSection items={WORKSHOP_FAQS} />

        {/* 11 / FINAL CALL TO ACTION */}
        <section className="bg-gradient-to-r from-[#021B17] via-[#054038] to-[#085A4E] py-16 text-white">
          <div className="container-qs max-w-3xl text-center">
            <h2 className="text-2xl font-black leading-snug tracking-tight sm:text-4xl">
              Explore your senses.
              <br />
              Discover your inner awareness.
              <br />
              <span className="text-[#2BD6B4]">Experience the possibilities within.</span>
            </h2>
            <p className="mt-4 text-base font-semibold text-white/90 sm:text-lg">
              Begin your Q-Minds journey today.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#clarity-call-form"
                className="btn-3d btn-3d-mint inline-flex items-center gap-2 rounded-xl px-8 py-4 text-sm font-extrabold uppercase tracking-wide text-brand-deep"
              >
                BOOK YOUR CLARITY CALL @ ₹9
                <Icon name="arrowRight" size={16} />
              </a>
              <a
                href={WA_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-7 py-4 text-sm font-extrabold uppercase tracking-wide text-white shadow-lg transition hover:bg-[#1ebe5d]"
              >
                <WhatsAppLogo size={17} />
                WhatsApp +91 99444 54840
              </a>
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#FFD875]">
              23 &amp; 24 January 2027 &nbsp;|&nbsp; Adyar, Chennai &nbsp;|&nbsp; Limited to 20 Adults
            </p>
            <p className="mt-2 text-xs text-white/75">
              ₹9 covers the clarity call only, not the workshop fee.
            </p>
          </div>
        </section>
      </main>

      {/* Clean Campaign Footer */}
      <footer className="border-t border-white/10 bg-[#021B17] py-8 text-xs text-white/70">
        <div className="container-qs flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-bold text-white">© 2026 Q-School - A Unit of Divine Grace Foundation</p>
            <p className="mt-1 text-white/60">
              Registered Office: R.S No. 222/1, 222/2, Pondy Main Road, Villianur, Puducherry-605 110.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/terms-and-conditions" className="hover:text-white transition">
              Terms &amp; Conditions
            </Link>
            <Link href="/privacy" className="hover:text-white transition">
              Privacy Policy
            </Link>
            <Link href="/refund-policy" className="hover:text-white transition">
              Refund Policy
            </Link>
            <Link href="/cancellation-policy" className="hover:text-white transition">
              Cancellation Policy
            </Link>
            <Link href="/payment-policy" className="hover:text-white transition">
              Payment Policy
            </Link>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Quick-Chat Button (Bottom-Right) */}
      <a
        href={WA_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Q-School on WhatsApp (+91 99444 54840)"
        className="fixed bottom-20 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-xs font-extrabold text-white shadow-[0_10px_28px_rgba(37,211,102,0.45)] transition hover:scale-105 hover:bg-[#1ebe5d] md:bottom-6 md:right-6"
      >
        <WhatsAppLogo size={18} />
        <span className="hidden sm:inline">WhatsApp Us</span>
      </a>

      {/* Sticky Mobile Bottom CTA Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#2BD6B4]/30 bg-[#021B17]/95 px-4 py-3 text-white backdrop-blur-md md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 leading-tight">
            <p className="truncate text-xs font-extrabold text-[#FFD875]">Q-Minds · 23 &amp; 24 Jan 2027</p>
            <p className="truncate text-[11px] text-white/80">Adyar, Chennai · 20 Adults</p>
          </div>
          <a
            href="#clarity-call-form"
            className="btn-3d btn-3d-mint shrink-0 rounded-xl px-4 py-2.5 text-xs font-extrabold uppercase text-brand-deep"
          >
            Book @ ₹9
          </a>
        </div>
      </div>
    </div>
  );
}
