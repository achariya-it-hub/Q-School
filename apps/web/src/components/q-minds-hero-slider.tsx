"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/icons";

interface HeroSlide {
  image: string;
  alt: string;
  eyebrow: string;
  headline: string;
  highlight: string;
  subline: string;
  body: string;
  label: string;
}

const SLIDES: HeroSlide[] = [
  {
    image: "/images/q-minds/hero-adult-blindfold.jpg",
    alt: "Indian adult participating in a guided blindfold experiential activity at Q-Minds",
    eyebrow: "Q-MINDS FOR ADULTS",
    headline: "WHAT IF YOUR MIND CAN DO",
    highlight: "MORE THAN YOU THINK?",
    subline: "Explore Your Potential. Expand Your Thinking. Discover New Possibilities.",
    body: "An experiential learning programme exploring focus, sensory awareness, observation, imagination and creative thinking.",
    label: "Guided Blindfold Activity",
  },
  {
    image: "/images/q-minds/adult-sensory-experience.jpg",
    alt: "Adults participating in a guided blindfold sensory awareness workshop",
    eyebrow: "EXPERIENCE THE DIFFERENCE",
    headline: "BEYOND WHAT YOUR",
    highlight: "EYES CAN SEE.",
    subline: "Guided Blindfold-Based Sensory Awareness & Conscious Perception.",
    body: "Step beyond familiar visual habits through structured, facilitator-led experiential activities designed for adults.",
    label: "Sensory Awareness",
  },
  {
    image: "/images/q-minds/adult-focus-concentration.jpg",
    alt: "Indian adult deeply focused during a Q-Minds concentration activity",
    eyebrow: "2 DAYS IMMERSION + 12 WEEKS FOLLOW-UP",
    headline: "SHARPEN YOUR FOCUS &",
    highlight: "ATTENTION HABITS.",
    subline: "23 & 24 January 2027 · Adyar Campus, Chennai.",
    body: "Two days of immersive physical workshop followed by 12 weeks of continued online or offline development.",
    label: "Focus & Concentration",
  },
  {
    image: "/images/q-minds/adult-observation-perception.jpg",
    alt: "Adults exploring observation, perception and creative thinking at Q-Minds",
    eyebrow: "LIMITED TO 20 ADULTS",
    headline: "DISCOVER NEW WAYS TO",
    highlight: "OBSERVE & CREATE.",
    subline: "Imagination, Visualisation & Creative Thinking Beyond Routine.",
    body: "Make time to explore your own potential in a calm, supportive batch limited to 20 participants.",
    label: "Observation & Creativity",
  },
];

const INTERVAL_MS = 6000;

export function QMindsHeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [motionOk, setMotionOk] = useState(true);

  const count = SLIDES.length;
  const go = useCallback((next: number) => setIndex((next + count) % count), [count]);

  useEffect(() => {
    setMotionOk(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (paused || !motionOk) return;
    const t = window.setTimeout(() => go(index + 1), INTERVAL_MS);
    return () => window.clearTimeout(t);
  }, [index, paused, motionOk, go]);

  const active = SLIDES[index];

  return (
    <section
      aria-label="Q-Minds for Adults Hero Slider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative flex min-h-[88vh] w-full items-center overflow-hidden bg-[#021B17] text-white lg:min-h-[calc(100vh-76px)]"
    >
      {/* Fullscreen Background Slides */}
      {SLIDES.map((s, i) => {
        const isCurrent = i === index;
        return (
          <div
            key={s.image}
            aria-hidden={!isCurrent}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              isCurrent ? "z-0 opacity-100" : "z-0 opacity-0 pointer-events-none"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s.image}
              alt={s.alt}
              className={`h-full w-full object-cover object-center transition-transform duration-[6500ms] ease-out ${
                isCurrent && motionOk ? "scale-105" : "scale-100"
              }`}
            />
            {/* Deep Overlay Shadows for Effortless Text Readability */}
            <div className="absolute inset-0 bg-[#011310]/45" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#011411]/95 via-[#02201B]/82 to-[#021B17]/35" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#011411]/95 via-[#021B17]/30 to-[#011411]/55" />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 70% 75% at 24% 50%, rgba(1, 20, 17, 0.72) 0%, rgba(1, 20, 17, 0.25) 60%, rgba(1, 20, 17, 0.1) 100%)",
              }}
            />
          </div>
        );
      })}

      {/* Foreground Content */}
      <div className="container-qs relative z-10 py-20 pb-32 lg:py-24 lg:pb-36">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD875]/50 bg-[#021B17]/65 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-[#FFD875] backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#FFD875] animate-pulse" />
            {active.eyebrow}
          </span>

          <h1 className="mt-5 text-3xl font-black uppercase leading-[1.08] tracking-tight text-white [text-shadow:0_4px_24px_rgba(0,0,0,0.65)] sm:text-5xl lg:text-[58px]">
            {active.headline}{" "}
            <span className="block text-[#2BD6B4] sm:inline">{active.highlight}</span>
          </h1>

          <p className="mt-5 text-lg font-semibold text-[#EAFBF7] [text-shadow:0_2px_14px_rgba(0,0,0,0.7)] sm:text-xl">
            {active.subline}
          </p>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/95 [text-shadow:0_2px_12px_rgba(0,0,0,0.7)] sm:text-base">
            {active.body}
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
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-[#021B17]/50 px-7 py-4 text-sm font-extrabold uppercase tracking-wide text-white backdrop-blur-md transition hover:border-[#2BD6B4] hover:bg-[#054038]/80"
            >
              BOOK YOUR CLARITY CALL @ ₹9
            </a>
          </div>

          {/* Key Workshop Strip */}
          <div className="mt-8 inline-flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-white/15 bg-[#021B17]/60 px-5 py-3 text-xs font-semibold text-white/90 backdrop-blur-md">
            <span className="inline-flex items-center gap-1.5">
              <Icon name="calendar" size={14} className="text-[#2BD6B4]" />
              23 &amp; 24 January 2027
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon name="pin" size={14} className="text-[#2BD6B4]" />
              Adyar, Chennai
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon name="users" size={14} className="text-[#FFD875]" />
              20 Adults Only
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon name="clock" size={14} className="text-[#2BD6B4]" />
              2 Days + 12 Weeks Follow-up
            </span>
          </div>
        </div>
      </div>

      {/* Left / Right Arrow Buttons */}
      <button
        type="button"
        onClick={() => go(index - 1)}
        aria-label="Previous slide"
        className="absolute left-3 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#021B17]/55 text-white backdrop-blur-md transition hover:border-[#2BD6B4] hover:bg-[#054038] sm:flex lg:left-6"
      >
        <Icon name="chevLeft" size={20} />
      </button>
      <button
        type="button"
        onClick={() => go(index + 1)}
        aria-label="Next slide"
        className="absolute right-3 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#021B17]/55 text-white backdrop-blur-md transition hover:border-[#2BD6B4] hover:bg-[#054038] sm:flex lg:right-6"
      >
        <Icon name="chevRight" size={20} />
      </button>

      {/* Bottom Slide Selector Bar */}
      <div className="absolute inset-x-0 bottom-0 z-20 border-t border-white/15 bg-[#021B17]/70 backdrop-blur-md">
        <div className="container-qs flex items-center justify-between gap-3 py-3.5">
          <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            {SLIDES.map((s, i) => {
              const isCurrent = i === index;
              return (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => go(i)}
                  className={`group flex flex-col gap-1.5 rounded-xl px-3 py-2 text-left transition ${
                    isCurrent ? "bg-white/15" : "hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-[11px] font-black ${
                        isCurrent ? "text-[#2BD6B4]" : "text-white/50"
                      }`}
                    >
                      0{i + 1}
                    </span>
                    <span
                      className={`truncate text-xs font-bold ${
                        isCurrent ? "text-white" : "text-white/70 group-hover:text-white"
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isCurrent ? "w-full bg-[#2BD6B4]" : "w-0 bg-white/40"
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Mobile Prev/Next */}
          <div className="flex items-center gap-1.5 sm:hidden">
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white"
            >
              <Icon name="chevLeft" size={16} />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next slide"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white"
            >
              <Icon name="chevRight" size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
