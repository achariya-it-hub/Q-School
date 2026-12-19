"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";

type Category = "all" | "programme" | "workshop" | "clarity";

export interface FaqItem {
  num: string;
  q: string;
  a: string;
  category: Exclude<Category, "all">;
  tag: string;
}

const FAQS: FaqItem[] = [
  {
    num: "01",
    q: "What is Q-Minds for Adults, and who can participate?",
    a: "Q-Minds for Adults is an experiential learning programme by Q-School exploring focus, sensory awareness, observation and creative thinking. It is designed specifically for adults and parents.",
    category: "programme",
    tag: "Programme",
  },
  {
    num: "02",
    q: "When and where is the workshop conducted?",
    a: "The 2-day physical workshop is conducted on 23 & 24 January 2027 at our Adyar campus, Chennai.",
    category: "workshop",
    tag: "Workshop",
  },
  {
    num: "03",
    q: "What is the programme duration, and what is included?",
    a: "Two days of immersive physical workshop followed by 12 weeks of online or offline follow-up classes, featuring guided activities in focus, concentration, sensory awareness, observation, imagination and visualisation.",
    category: "programme",
    tag: "Programme",
  },
  {
    num: "04",
    q: "What is the ₹9 registration fee? Is it the workshop fee?",
    a: "No — ₹9 is not the workshop fee, an advance payment or an instalment. It is exclusively for booking a personalised 15-minute clarity call with our team.",
    category: "clarity",
    tag: "₹9 Clarity Call",
  },
  {
    num: "05",
    q: "How many participants can join, and how do I register?",
    a: "The January 2027 batch has a limited capacity of 20 adults. Complete the registration form, select your 15-minute appointment slot, and pay ₹9 to book your clarity call.",
    category: "workshop",
    tag: "Workshop & Registration",
  },
];

const FILTERS: { key: Category; label: string }[] = [
  { key: "all", label: "All Questions (5)" },
  { key: "programme", label: "Programme" },
  { key: "workshop", label: "Jan 2027 Workshop" },
  { key: "clarity", label: "₹9 Clarity Call" },
];

export function QMindsFaqSection({ items }: { items?: FaqItem[] } = {}) {
  const list = items && items.length ? items : FAQS;
  const [filter, setFilter] = useState<Category>("all");
  const [openNums, setOpenNums] = useState<string[]>([list[0]?.num || "01"]);

  const visible = filter === "all" ? list : list.filter((f) => f.category === filter);
  const allOpen = visible.length > 0 && visible.every((f) => openNums.includes(f.num));
  const filters: { key: Category; label: string }[] = [
    { key: "all", label: `All Questions (${list.length})` },
    { key: "programme", label: "Programme" },
    { key: "workshop", label: "Jan 2027 Workshop" },
    { key: "clarity", label: "₹9 Clarity Call" },
  ];

  const toggle = (num: string) => {
    setOpenNums((prev) => (prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num]));
  };

  const toggleAll = () => {
    if (allOpen) {
      setOpenNums([]);
    } else {
      setOpenNums(visible.map((f) => f.num));
    }
  };

  return (
    <section id="faq" className="relative overflow-hidden bg-gradient-to-b from-[#f4faf8] via-white to-[#eef7f4] py-20">
      <div className="pointer-events-none absolute -left-32 top-16 h-72 w-72 rounded-full bg-[#2BD6B4]/10 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-32 bottom-16 h-80 w-80 rounded-full bg-[#FFC845]/10 blur-3xl" aria-hidden />

      <div className="container-qs relative z-10">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Sticky Editorial Card */}
          <div className="lg:sticky lg:top-24 lg:col-span-4">
            <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#021B17] via-[#054038] to-[#085A4E] p-7 text-white shadow-xl sm:p-8">
              <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#2BD6B4]/20 blur-2xl" aria-hidden />
              <div className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-[#FFC845]/15 blur-2xl" aria-hidden />

              <div className="relative z-10">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#2BD6B4]/40 bg-[#2BD6B4]/15 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#2BD6B4]">
                  <Icon name="help" size={13} />
                  Frequently Asked Questions
                </span>

                <h2 className="mt-4 text-2xl font-black uppercase leading-tight tracking-tight sm:text-3xl">
                  Everything You <span className="text-[#FFD875]">Need to Know</span>
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-white/80">
                  Quick, clear answers about the Q-Minds for Adults workshop, 12-week follow-up journey, and ₹9 clarity call.
                </p>

                {/* Category Filter Pills */}
                <div className="mt-6 flex flex-wrap gap-2">
                  {filters.map((f) => {
                    const active = filter === f.key;
                    return (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => {
                          setFilter(f.key);
                          const nextList = f.key === "all" ? list : list.filter((x) => x.category === f.key);
                          if (nextList.length) setOpenNums([nextList[0].num]);
                        }}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                          active
                            ? "bg-[#2BD6B4] text-[#021B17] shadow-md"
                            : "border border-white/20 bg-white/10 text-white/85 hover:bg-white/20"
                        }`}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>

                {/* Still have questions CTA */}
                <div className="mt-7 rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-sm">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#FFD875]">
                    Still have questions?
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-white/80">
                    Speak directly with our Q-School team on a personalised 15-minute clarity call.
                  </p>
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    <a
                      href="#clarity-call"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFD875] px-3.5 py-2 text-xs font-extrabold text-[#021B17] transition hover:bg-[#ffe296]"
                    >
                      Book ₹9 Call
                      <Icon name="arrowRight" size={13} />
                    </a>
                    <a
                      href="https://wa.me/919944454840"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/20"
                    >
                      <Icon name="message" size={13} />
                      WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Interactive Accordion List */}
          <div className="lg:col-span-8">
            <div className="mb-4 flex items-center justify-between gap-3 px-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#58746d]">
                Showing {visible.length} {visible.length === 1 ? "question" : "questions"}
              </p>
              <button
                type="button"
                onClick={toggleAll}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#CFE3DD] bg-white px-3.5 py-1.5 text-xs font-bold text-brand-deep transition hover:border-brand-teal hover:bg-[#eef8f5]"
              >
                {allOpen ? "Collapse all" : "Expand all"}
              </button>
            </div>

            <div className="space-y-3.5">
              {visible.map((item) => {
                const isOpen = openNums.includes(item.num);
                return (
                  <div
                    key={item.num}
                    className={`group relative overflow-hidden rounded-2xl border transition-all duration-200 ${
                      isOpen
                        ? "border-brand-teal bg-gradient-to-br from-white via-[#F7FCF9] to-[#EDF8F4] shadow-[0_12px_30px_-14px_rgba(5,64,56,0.22)]"
                        : "border-[#DCEBE6] bg-white/95 shadow-2xs hover:border-[#9AD7C8] hover:shadow-sm"
                    }`}
                  >
                    {/* Left Active Accent Strip */}
                    <span
                      className={`absolute inset-y-0 left-0 w-1.5 transition-opacity duration-200 ${
                        isOpen ? "bg-gradient-to-b from-[#0E937E] to-[#2BD6B4] opacity-100" : "opacity-0"
                      }`}
                      aria-hidden
                    />

                    <button
                      type="button"
                      onClick={() => toggle(item.num)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                    >
                      <div className="flex items-center gap-3.5 sm:gap-4">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-black transition-colors ${
                            isOpen
                              ? "bg-gradient-to-br from-[#054038] to-[#0E937E] text-[#2BD6B4] shadow-sm"
                              : "bg-[#EEF7F4] text-brand-deep group-hover:bg-[#DFF2EC]"
                          }`}
                        >
                          {item.num}
                        </span>
                        <div className="min-w-0">
                          <span className="mb-1 inline-block rounded-full bg-[#F1F8F6] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-teal">
                            {item.tag}
                          </span>
                          <h3 className="text-[15px] font-extrabold leading-snug text-brand-deep sm:text-base">
                            {item.q}
                          </h3>
                        </div>
                      </div>

                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
                          isOpen
                            ? "rotate-180 bg-brand-deep text-[#2BD6B4]"
                            : "bg-[#EEF7F4] text-brand-teal group-hover:bg-brand-teal group-hover:text-white"
                        }`}
                      >
                        <Icon name="chevDown" size={16} />
                      </span>
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-5 pl-[68px] sm:px-6 sm:pb-5 sm:pl-[76px]">
                        <div className="border-t border-[#D7EAE4] pt-3.5 text-sm leading-relaxed text-[#2F4A44] sm:text-[15px]">
                          {item.a}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
