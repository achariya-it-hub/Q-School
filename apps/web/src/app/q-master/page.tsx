"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {
  isSttSupported,
  isTtsSupported,
  speakText,
  startListening,
  stopSpeaking,
  unlockSpeech,
  type MicSession,
} from "@/lib/q-master/voice";
import { QMASTER_LANGUAGES, detectBrowserSpeechLang, detectLanguageFromText, getLanguageByCode } from "@/lib/q-master/languages";

interface SupportAction {
  label: string;
  href: string;
  external?: boolean;
  variant?: "primary" | "secondary" | "whatsapp";
}

interface ChatMessage {
  id: string;
  sender: "ai" | "user";
  text: string;
  badge?: string;
  actions?: SupportAction[];
  followUps?: string[];
  suggestCallback?: boolean;
  speechLang?: string;
  time: string;
}

function FormattedText({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        if (line.trim() === "---") return <hr key={i} className="my-2 border-[#E2ECE9]" />;
        if (!line.trim()) return <div key={i} className="h-0.5" />;
        const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
        return (
          <p key={i} className="leading-relaxed">
            {parts.map((part, j) => {
              if (part.startsWith("**") && part.endsWith("**")) {
                return <strong key={j} className="font-extrabold">{part.slice(2, -2)}</strong>;
              }
              if (part.startsWith("*") && part.endsWith("*")) {
                return <em key={j} className="italic opacity-90">{part.slice(1, -1)}</em>;
              }
              return <span key={j}>{part}</span>;
            })}
          </p>
        );
      })}
    </div>
  );
}

const SIDEBAR_TOPICS = [
  { group: "Q-Minds for Adults", items: ["Q-Minds Adults Workshop & Jan 2027", "Is ₹9 the workshop fee?", "Why are blindfolds used in Q-Minds?"] },
  { group: "Kids Programs (Ages 6–14)", items: ["All kids programs & age tracks", "RBIQ Whole Brain Development", "What is a BMIT Assessment?"] },
  { group: "Centres, Admissions & Franchise", items: ["Where are Q-School centres located?", "How do I apply for admissions?", "Q-School Franchisee Partnership"] },
  { group: "Policies & Support", items: ["Payment, Refund & Cancellation Policies", "Contact Q-School Support"] },
];

const nowTime = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function QMasterPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTopic, setActiveTopic] = useState<string>("");
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [langCode, setLangCode] = useState<string>("auto");
  const currentLang = getLanguageByCode(langCode);

  // Audio AI state (enabled by default so Q-Master replies via voice immediately)
  const [voiceReplyOn, setVoiceReplyOn] = useState(true);
  const voiceReplyRef = useRef(true);
  useEffect(() => {
    voiceReplyRef.current = voiceReplyOn;
  }, [voiceReplyOn]);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState("");
  const [ttsReady, setTtsReady] = useState(false);
  const [sttReady, setSttReady] = useState(false);
  const micRef = useRef<MicSession | null>(null);

  // Callback state
  const [showCallback, setShowCallback] = useState(false);
  const [cbName, setCbName] = useState("");
  const [cbPhone, setCbPhone] = useState("");
  const [cbTopic, setCbTopic] = useState("Q-Minds for Adults (₹9 Clarity Call)");
  const [cbBusy, setCbBusy] = useState(false);
  const [cbError, setCbError] = useState("");

  const [chat, setChat] = useState<ChatMessage[]>(() => [
    {
      id: "welcome",
      sender: "ai",
      badge: "Q-Master AI Support · 24/7",
      text:
        "Welcome to **Q-Master AI Support** (with **Voice & Audio AI**)! 👋\n\n" +
        "I'm trained on every page of **theqschool.com** and our **Q-Minds for Adults** landing page. Ask or speak anything about:\n" +
        "• **Q-Minds for Adults** (23 & 24 Jan 2027, Adyar, Chennai · ₹9 Clarity Call)\n" +
        "• **Kids Programs (Ages 6–14):** Divya Yoga, Mantra, Mudra, Tratak, **RBIQ** & **BMIT**\n" +
        "• **9 Centres, Admissions, Franchise Partnerships & Policies**\n\n" +
        "Pick a topic on the left, tap **🎤** to speak, or type your question below!",
      time: nowTime(),
      followUps: [
        "Tell me about Q-Minds for Adults",
        "What kids programs do you offer?",
        "Where are Q-School centres?",
        "Tell me about Franchise Partnership",
      ],
    },
  ]);

  const chatPanelRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const msgRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const callbackRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    setTtsReady(isTtsSupported());
    setSttReady(isSttSupported());
    if (isTtsSupported()) window.speechSynthesis.getVoices();
    return () => {
      stopSpeaking();
      micRef.current?.stop();
    };
  }, []);

  // Automatically scroll smoothly right to the currently selected question
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      if (showCallback && callbackRef.current) {
        callbackRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return;
      }
      if (activeQuestionId && msgRefs.current[activeQuestionId]) {
        msgRefs.current[activeQuestionId]?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (scrollRef.current) {
        scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [chat, loading, activeQuestionId, showCallback]);

  const playAudioForMessage = (msgId: string, text: string, speechLang?: string) => {
    if (speakingMsgId === msgId) {
      stopSpeaking();
      setSpeakingMsgId(null);
      return;
    }
    setSpeakingMsgId(msgId);
    speakText(text, {
      lang: speechLang || currentLang.speechLang,
      onStart: () => setSpeakingMsgId(msgId),
      onEnd: () => setSpeakingMsgId((cur) => (cur === msgId ? null : cur)),
    });
  };

  const handleSend = async (overrideQuery?: string, spokenInput = false, overrideLangCode?: string) => {
    const q = (overrideQuery || query).trim();
    if (!q || loading) return;

    const effectiveLang = overrideLangCode || langCode;

    unlockSpeech();
    stopSpeaking();
    setSpeakingMsgId(null);

    if (/request\s+a\s+(franchise\s+)?callback|call\s*me\s*back|arrange\s+a\s+call/i.test(q)) {
      setShowCallback(true);
      setCbTopic(q.toLowerCase().includes("franchise") ? "Franchise Partnership" : "Admissions / Programme Enquiry");
    }

    if (overrideQuery) {
      setActiveTopic(overrideQuery);
      // On mobile/tablet, smoothly bring the chat workspace into view when clicking a sidebar topic
      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        chatPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    const userId = `u_${Date.now()}`;
    const userMsg: ChatMessage = { id: userId, sender: "user", text: q, time: nowTime() };
    const nextHistory = [...chat, userMsg];
    setActiveQuestionId(userId);
    setChat(nextHistory);
    setQuery("");
    setLoading(true);

    try {
      const res = await fetch("/api/q-master", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: q,
          pagePath: "/q-master",
          lang: effectiveLang,
          history: nextHistory.slice(-6).map((m) => ({ sender: m.sender, text: m.text })),
        }),
      });
      const j = await res.json().catch(() => ({}));
      const aiId = `a_${Date.now()}`;
      const replyLang = typeof j.lang === "string" && j.lang !== "auto" ? j.lang : (langCode === "auto" ? "en" : langCode);
      const replySpeechLang = typeof j.speechLang === "string" ? j.speechLang : getLanguageByCode(replyLang).speechLang;
      if (replyLang !== "en" && replyLang !== langCode) setLangCode(replyLang);
      const replyText = j.reply || j.error || "Please try again or WhatsApp **+91 99444 54840**.";
      setChat((prev) => [
        ...prev,
        {
          id: aiId,
          sender: "ai",
          text: replyText,
          badge: j.badge || "Q-Master AI Support",
          actions: Array.isArray(j.actions) ? j.actions : [],
          followUps: Array.isArray(j.followUps) ? j.followUps : [],
          suggestCallback: Boolean(j.suggestCallback),
          speechLang: replySpeechLang,
          time: nowTime(),
        },
      ]);

      if ((voiceReplyRef.current || spokenInput) && isTtsSupported()) {
        playAudioForMessage(aiId, replyText, replySpeechLang);
      }
    } catch {
      setChat((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          sender: "ai",
          badge: "Connection Issue",
          text: "Could not reach Q-Master right now. Please try again or WhatsApp **+91 99444 54840**.",
          time: nowTime(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const toggleMic = () => {
    unlockSpeech();
    setMicError("");
    if (listening) {
      micRef.current?.stop();
      setListening(false);
      return;
    }
    stopSpeaking();
    setSpeakingMsgId(null);
    setListening(true);
    setVoiceReplyOn(true);
    const micLocale = langCode === "auto" ? detectBrowserSpeechLang() : currentLang.speechLang;
    micRef.current = startListening({
      lang: micLocale,
      onInterim: (t) => {
        setQuery(t);
        if (langCode === "auto") {
          const detected = detectLanguageFromText(t, "auto");
          if (detected.code !== "en" && detected.code !== "auto") setLangCode(detected.code);
        }
      },
      onFinal: (finalText) => {
        setListening(false);
        setQuery("");
        const detected = detectLanguageFromText(finalText, langCode);
        const chosenCode = detected.code !== "en" && detected.code !== "auto" ? detected.code : langCode;
        if (chosenCode !== langCode) setLangCode(chosenCode);
        void handleSend(finalText, true, chosenCode);
      },
      onEnd: () => setListening(false),
      onError: (msg) => {
        setListening(false);
        setMicError(msg);
      },
    });
  };

  const handleCallbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCbError("");
    if (!cbName.trim() || cbPhone.replace(/\D/g, "").length < 10) {
      setCbError("Please enter your name and a valid 10-digit mobile number.");
      return;
    }
    setCbBusy(true);
    try {
      const res = await fetch("/api/q-master", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "callback",
          name: cbName.trim(),
          phone: cbPhone.trim(),
          topic: cbTopic,
          pagePath: "/q-master",
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCbError(j.error || "Could not save callback request.");
        setCbBusy(false);
        return;
      }
      setShowCallback(false);
      setCbName("");
      setCbPhone("");
      const cbId = `cb_${Date.now()}`;
      setActiveQuestionId(cbId);
      setChat((prev) => [
        ...prev,
        {
          id: cbId,
          sender: "ai",
          badge: "Callback Scheduled ✓",
          text: j.reply,
          actions: j.actions || [],
          time: nowTime(),
        },
      ]);
      if (voiceReplyOn && isTtsSupported()) {
        playAudioForMessage(cbId, j.reply);
      }
    } catch {
      setCbError("Network error. Please try again.");
    } finally {
      setCbBusy(false);
    }
  };

  const latestFollowUps = [...chat].reverse().find((m) => m.sender === "ai" && m.followUps?.length)?.followUps || [];

  return (
    <div className="min-h-screen bg-[#F4F8F7] flex flex-col font-sans">
      <SiteHeader />

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Topic Explorer Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-3xl border border-[#CFE3DD] bg-gradient-to-br from-[#03221E] via-[#054038] to-[#085A4E] p-5 text-white shadow-md">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0E937E] ring-2 ring-[#2BD6B4]/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo-mark.png" alt="Q-Master" className="h-6 w-6 object-contain" />
              </div>
              <div>
                <h1 className="text-lg font-black leading-tight">Q-Master AI Support</h1>
                <p className="text-xs text-[#2BD6B4] font-semibold">24/7 Chat &amp; Audio AI Concierge</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-white/80 leading-relaxed">
              Instant text and voice answers grounded in Q-School&apos;s programs, fees, 9 centres, Q-Minds for Adults workshop, franchise opportunities, and official policies.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowCallback(true)}
                className="flex-1 rounded-xl bg-[#2BD6B4] px-3 py-2 text-xs font-extrabold text-[#03221E] hover:bg-[#49e3c4] transition"
              >
                📞 Request Callback
              </button>
              <a
                href="https://wa.me/919944454840?text=Hi%20Q-School"
                target="_blank"
                rel="noreferrer"
                className="flex-1 rounded-xl bg-[#25D366] px-3 py-2 text-center text-xs font-extrabold text-white hover:bg-[#1EB958] transition"
              >
                WhatsApp Us
              </a>
            </div>
          </div>

          <div className="rounded-3xl border border-[#CFE3DD] bg-white p-4 shadow-sm space-y-4">
            <p className="text-xs font-black uppercase tracking-wider text-[#054038]">Quick Topics</p>
            {SIDEBAR_TOPICS.map((sec) => (
              <div key={sec.group} className="space-y-1.5">
                <p className="text-[11px] font-extrabold text-[#0E937E]">{sec.group}</p>
                {sec.items.map((item) => {
                  const selected = activeTopic === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handleSend(item)}
                      className={`block w-full rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                        selected
                          ? "border-[#054038] bg-[#054038] text-white shadow-xs"
                          : "border-[#E6F0ED] bg-[#F8FCFB] text-brand-ink hover:border-[#0E937E] hover:bg-[#EAF6F2]"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </aside>

        {/* Right Full Chat Workspace */}
        <section
          ref={chatPanelRef}
          className="lg:col-span-8 flex flex-col min-h-[600px] max-h-[78vh] rounded-3xl border border-[#CFE3DD] bg-white shadow-sm overflow-hidden scroll-mt-4"
        >
          <div className="flex items-center justify-between border-b border-[#E2ECE9] px-5 py-3.5 bg-[#FAFDFC]">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#25D366]" />
              <span className="text-sm font-extrabold text-[#054038]">
                {speakingMsgId ? "🔊 Q-Master is speaking..." : listening ? "🎤 Listening to your question..." : "Live Q-Master Conversation"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={langCode}
                onChange={(e) => {
                  stopSpeaking();
                  setSpeakingMsgId(null);
                  setLangCode(e.target.value);
                }}
                aria-label="Select Indian regional language"
                className="rounded-xl border border-[#CFE3DD] bg-[#EFF7F5] px-2.5 py-1.5 text-xs font-extrabold text-[#054038] outline-none hover:bg-[#DFF1EC] cursor-pointer"
              >
                {QMASTER_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    🌐 {l.nativeLabel} ({l.name})
                  </option>
                ))}
              </select>
              {ttsReady && (
                <button
                  type="button"
                  onClick={() => {
                    const next = !voiceReplyOn;
                    setVoiceReplyOn(next);
                    if (!next) {
                      stopSpeaking();
                      setSpeakingMsgId(null);
                    }
                  }}
                  className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                    voiceReplyOn
                      ? "bg-[#054038] text-[#2BD6B4]"
                      : "bg-[#EFF7F5] text-[#054038] border border-[#CFE3DD] hover:bg-[#DFF1EC]"
                  }`}
                >
                  {voiceReplyOn ? "🔊 Auto Audio AI: ON" : "🔇 Auto Audio AI: OFF"}
                </button>
              )}
              <Link href="/" onClick={() => stopSpeaking()} className="text-xs font-bold text-[#0E937E] hover:underline">
                ← Website
              </Link>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F7FAF9] scroll-smooth">
            {chat.map((msg) => (
              <div
                key={msg.id}
                ref={(el) => {
                  msgRefs.current[msg.id] = el;
                }}
                className={`flex gap-3 scroll-mt-4 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.sender === "ai" && (
                  <div className="h-8 w-8 rounded-full bg-[#054038] flex items-center justify-center p-1.5 shrink-0 mt-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/logo-mark.png" alt="Q-Master" className="h-4 w-4 object-contain" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] rounded-3xl px-4 py-3.5 text-xs sm:text-sm ${
                    msg.sender === "user"
                      ? `bg-[#054038] text-white rounded-br-sm shadow-sm ${activeQuestionId === msg.id ? "ring-2 ring-[#2BD6B4]/60" : ""}`
                      : "bg-white text-brand-ink border border-[#DCEAE5] rounded-bl-sm shadow-xs"
                  }`}
                >
                  {msg.badge && (
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="inline-block rounded-lg bg-[#E6F7F3] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0B6B5C]">
                        {msg.badge}
                      </span>
                      {msg.sender === "ai" && ttsReady && (
                        <button
                          type="button"
                          onClick={() => playAudioForMessage(msg.id, msg.text, msg.speechLang)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                            speakingMsgId === msg.id
                              ? "bg-[#054038] text-[#2BD6B4] animate-pulse"
                              : "bg-[#F0F7F5] text-[#054038] hover:bg-[#D7F0EB]"
                          }`}
                        >
                          {speakingMsgId === msg.id ? "⏹ Stop Audio" : "🔊 Listen"}
                        </button>
                      )}
                    </div>
                  )}
                  <FormattedText text={msg.text} />

                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {msg.actions.map((act, idx) => {
                        const cls =
                          act.variant === "whatsapp"
                            ? "bg-[#25D366] text-white hover:bg-[#1EB958]"
                            : act.variant === "primary"
                              ? "bg-[#054038] text-white hover:bg-[#0E937E]"
                              : "bg-[#EFF7F5] text-[#054038] border border-[#CFE3DD] hover:bg-[#DFF1EC]";
                        return act.external ? (
                          <a
                            key={idx}
                            href={act.href}
                            target="_blank"
                            rel="noreferrer"
                            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${cls}`}
                          >
                            {act.label} ↗
                          </a>
                        ) : (
                          <Link
                            key={idx}
                            href={act.href}
                            onClick={() => stopSpeaking()}
                            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${cls}`}
                          >
                            {act.label} →
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  <div className={`mt-2 flex items-center justify-between text-[10px] ${msg.sender === "user" ? "text-white/70" : "text-[#6b807b]"}`}>
                    <span>{msg.time}</span>
                    {msg.sender === "ai" && msg.suggestCallback && (
                      <button
                        type="button"
                        onClick={() => setShowCallback(true)}
                        className="font-bold text-[#0E937E] hover:underline"
                      >
                        📞 Request Callback
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {showCallback && (
              <form
                ref={callbackRef}
                onSubmit={handleCallbackSubmit}
                className="max-w-md rounded-2xl border border-[#0E937E]/40 bg-white p-4 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-extrabold text-[#054038]">📞 Request a Callback</p>
                  <button type="button" onClick={() => setShowCallback(false)} className="text-xs font-bold text-[#6b807b]">
                    ✕
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={cbName}
                  onChange={(e) => setCbName(e.target.value)}
                  placeholder="Your Name *"
                  className="w-full rounded-xl border border-[#CFE3DD] bg-[#F7FAF9] px-3.5 py-2.5 text-xs outline-none focus:border-[#0E937E]"
                />
                <input
                  type="tel"
                  required
                  value={cbPhone}
                  onChange={(e) => setCbPhone(e.target.value)}
                  placeholder="10-digit Mobile / WhatsApp *"
                  className="w-full rounded-xl border border-[#CFE3DD] bg-[#F7FAF9] px-3.5 py-2.5 text-xs outline-none focus:border-[#0E937E]"
                />
                <select
                  value={cbTopic}
                  onChange={(e) => setCbTopic(e.target.value)}
                  className="w-full rounded-xl border border-[#CFE3DD] bg-[#F7FAF9] px-3.5 py-2.5 text-xs outline-none focus:border-[#0E937E]"
                >
                  <option>Q-Minds for Adults (₹9 Clarity Call)</option>
                  <option>Kids Programs &amp; Fees (Ages 6–14)</option>
                  <option>BMIT Assessment Booking</option>
                  <option>RBIQ Whole Brain Program</option>
                  <option>Franchise Partnership</option>
                  <option>General Support</option>
                </select>
                {cbError && <p className="text-xs font-semibold text-red-600">{cbError}</p>}
                <button
                  type="submit"
                  disabled={cbBusy}
                  className="w-full rounded-xl bg-[#054038] py-2.5 text-xs font-extrabold text-white hover:bg-[#0E937E] disabled:opacity-50"
                >
                  {cbBusy ? "Saving..." : "Call Me Back →"}
                </button>
              </form>
            )}

            {loading && (
              <div className="pl-11 text-xs font-semibold text-[#5d716b]">
                Q-Master is checking Q-School details...
              </div>
            )}
          </div>

          {/* Dynamic Follow-Up Chips */}
          {latestFollowUps.length > 0 && !loading && (
            <div className="flex gap-2 overflow-x-auto border-t border-[#E2ECE9] bg-white px-4 py-2.5">
              {latestFollowUps.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleSend(chip)}
                  className="whitespace-nowrap rounded-full border border-[#CFE3DD] bg-[#F4FAF8] px-3 py-1 text-xs font-bold text-[#054038] hover:border-[#0E937E] hover:bg-[#E6F4F0] transition"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {/* Input Bar with Mic */}
          {micError && (
            <div className="mx-3.5 mt-2 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
              <span>{micError}</span>
              <button type="button" onClick={() => setMicError("")} className="font-bold">✕</button>
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-[#E2ECE9] bg-white p-3.5"
          >
            {sttReady && (
              <button
                type="button"
                onClick={toggleMic}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border text-base transition ${
                  listening
                    ? "border-red-400 bg-red-500 text-white animate-pulse shadow-sm"
                    : "border-[#CFE3DD] bg-[#F6FAF9] text-[#054038] hover:bg-[#E6F4F0]"
                }`}
                title={listening ? "Stop listening" : "Speak your question (Audio AI)"}
                aria-label="Speak your question"
              >
                🎤
              </button>
            )}
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={listening ? `Listening (${currentLang.nativeLabel})... speak now` : currentLang.greeting}
              className="flex-1 rounded-2xl border border-[#CFE3DD] bg-[#F6FAF9] px-4 py-3 text-xs sm:text-sm text-brand-ink outline-none focus:border-[#0E937E] focus:bg-white transition"
            />
            <button
              type="submit"
              disabled={!query.trim() || loading}
              className="h-11 px-5 rounded-2xl bg-[#054038] hover:bg-[#0E937E] text-white text-xs sm:text-sm font-bold shadow-sm transition disabled:opacity-40"
            >
              Send ➔
            </button>
          </form>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
