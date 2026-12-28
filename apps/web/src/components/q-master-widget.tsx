"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  feedback?: "up" | "down";
  speechLang?: string;
  time: string;
}

/** Lightweight safe inline markdown renderer (**bold**, *italic*) for chat bubbles. */
function FormattedText({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        if (line.trim() === "---") {
          return <hr key={i} className="my-2 border-[#E2ECE9]" />;
        }
        if (!line.trim()) return <div key={i} className="h-0.5" />;
        const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
        return (
          <p key={i} className="leading-relaxed">
            {parts.map((part, j) => {
              if (part.startsWith("**") && part.endsWith("**")) {
                return (
                  <strong key={j} className="font-extrabold">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              if (part.startsWith("*") && part.endsWith("*")) {
                return (
                  <em key={j} className="italic opacity-90">
                    {part.slice(1, -1)}
                  </em>
                );
              }
              return <span key={j}>{part}</span>;
            })}
          </p>
        );
      })}
    </div>
  );
}

const WELCOME_TILES = [
  { icon: "🧘", label: "Q-Minds Adults @ ₹9", q: "Tell me about Q-Minds for Adults workshop & ₹9 clarity call" },
  { icon: "🎓", label: "Kids Programs (Ages 6–14)", q: "What kids programs do you offer for ages 6–14?" },
  { icon: "🧠", label: "RBIQ & BMIT Assessment", q: "Tell me about RBIQ and BMIT Assessment" },
  { icon: "📍", label: "Our 9 Centres", q: "Where are Q-School centres located?" },
  { icon: "🤝", label: "Franchise Partnership", q: "Tell me about Q-School Franchisee Partnership" },
];

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function initialMessage(): ChatMessage {
  return {
    id: "welcome",
    sender: "ai",
    badge: "Q-Master AI · Online 24/7",
    text:
      "Hi! 👋 I'm **Q-Master**, Q-School's AI Support Agent (with **Voice & Audio AI**).\n\n" +
      "Ask or speak anything about **Q-Minds for Adults (₹9 Clarity Call)**, **Kids Programs (Ages 6–14)**, **RBIQ & BMIT**, **Our 9 Centres**, **Admissions**, or **Franchise Partnerships**.",
    time: nowTime(),
    followUps: [
      "Tell me about Q-Minds for Adults",
      "What kids programs do you offer?",
      "Where are Q-School centres?",
    ],
  };
}

export function QMasterWidget() {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [chat, setChat] = useState<ChatMessage[]>(() => [initialMessage()]);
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

  // Inline callback capture state
  const [showCallback, setShowCallback] = useState(false);
  const [cbName, setCbName] = useState("");
  const [cbPhone, setCbPhone] = useState("");
  const [cbTopic, setCbTopic] = useState("Program / Admissions Enquiry");
  const [cbBusy, setCbBusy] = useState(false);
  const [cbError, setCbError] = useState("");

  const scrollRef = useRef<HTMLDivElement>(null);
  const msgRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const callbackRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    setTtsReady(isTtsSupported());
    setSttReady(isSttSupported());
    // Pre-warm voices list in Chrome/Edge
    if (isTtsSupported()) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      stopSpeaking();
      micRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    try {
      if (typeof window !== "undefined" && sessionStorage.getItem("qschool_qmaster_closed") === "1") {
        setDismissed(true);
      }
    } catch (_) {}
  }, []);

  useEffect(() => {
    const handleOpen = () => {
      setDismissed(false);
      setOpen(true);
      try {
        sessionStorage.removeItem("qschool_qmaster_closed");
      } catch (_) {}
    };
    window.addEventListener("qmaster:open", handleOpen);
    return () => window.removeEventListener("qmaster:open", handleOpen);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        stopSpeaking();
        setSpeakingMsgId(null);
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  // Automatically scroll smoothly right to the currently selected question (so both question + top of AI answer are in focus)
  useEffect(() => {
    if (!open) return;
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
  }, [chat, loading, activeQuestionId, showCallback, open]);

  // Hide floating widget on dedicated Q-Master page, focused campaign landing pages, admin, or when dismissed
  if (
    pathname === "/q-master" ||
    pathname?.startsWith("/qminds-workshop") ||
    pathname?.startsWith("/qminds-midbrain-activation") ||
    pathname?.startsWith("/admin") ||
    dismissed
  ) {
    return null;
  }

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

  const handleSend = async (textToSend?: string, spokenInput = false, overrideLangCode?: string) => {
    const q = (textToSend || query).trim();
    if (!q || loading) return;

    const effectiveLang = overrideLangCode || langCode;

    unlockSpeech();
    stopSpeaking();
    setSpeakingMsgId(null);

    if (/request\s+a\s+(franchise\s+)?callback|call\s*me\s*back|arrange\s+a\s+call/i.test(q)) {
      setShowCallback(true);
      setCbTopic(q.toLowerCase().includes("franchise") ? "Franchise Partnership" : "Admissions / Programme Enquiry");
    }

    const userId = `u_${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userId,
      sender: "user",
      text: q,
      time: nowTime(),
    };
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
          pagePath: pathname || "/",
          lang: effectiveLang,
          history: nextHistory.slice(-6).map((m) => ({ sender: m.sender, text: m.text })),
        }),
      });
      const j = await res.json().catch(() => ({}));
      const aiId = `a_${Date.now()}`;
      const replyLang = typeof j.lang === "string" && j.lang !== "auto" ? j.lang : (langCode === "auto" ? "en" : langCode);
      const replySpeechLang = typeof j.speechLang === "string" ? j.speechLang : getLanguageByCode(replyLang).speechLang;
      if (replyLang !== "en" && replyLang !== langCode) setLangCode(replyLang);
      const replyText =
        j.reply ||
        j.error ||
        "I couldn't process that right now. Please chat with our team on WhatsApp at **+91 99444 54840**.";
      const aiMsg: ChatMessage = {
        id: aiId,
        sender: "ai",
        text: replyText,
        badge: j.badge || "Q-Master AI Support",
        actions: Array.isArray(j.actions) ? j.actions : [],
        followUps: Array.isArray(j.followUps) ? j.followUps : [],
        suggestCallback: Boolean(j.suggestCallback),
        speechLang: replySpeechLang,
        time: nowTime(),
      };
      setChat((prev) => [...prev, aiMsg]);

      // Automatically speak the answer if Audio AI is enabled or the user spoke via Mic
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
          text: "I couldn't reach the server just now. Please try again or WhatsApp us directly on **+91 99444 54840**.",
          actions: [
            {
              label: "Chat on WhatsApp",
              href: "https://wa.me/919944454840?text=Hi%20Q-School",
              external: true,
              variant: "whatsapp",
            },
          ],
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
    setVoiceReplyOn(true); // Speaking a question automatically enables Audio AI answers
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
      setCbError("Enter your name and a 10-digit mobile number.");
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
          pagePath: pathname || "/",
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCbError(j.error || "Could not submit callback request.");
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

  const setFeedback = (id: string, val: "up" | "down") => {
    setChat((prev) => prev.map((m) => (m.id === id ? { ...m, feedback: val } : m)));
  };

  const latestFollowUps = [...chat].reverse().find((m) => m.sender === "ai" && m.followUps?.length)?.followUps || [];

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {/* Floating Launcher */}
      {!open && !dismissed && (
        <div className="relative group flex items-center">
          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#03221E] via-[#054038] to-[#0B6B5C] p-3 pr-5 text-white shadow-[0_14px_34px_-6px_rgba(5,64,56,0.65)] border border-[#2BD6B4]/40 transition hover:scale-105 active:scale-95"
            title="Ask Q-Master AI Support"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#0E937E] text-white shadow-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-mark.png" alt="Q-Master" className="h-5 w-5 object-contain" />
              <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2BD6B4] opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#2BD6B4] border border-[#03221E]" />
              </span>
            </span>
            <div className="text-left leading-tight">
              <p className="text-[13px] font-extrabold tracking-wide">Q-Master AI</p>
              <p className="text-[10px] font-medium text-[#2BD6B4]">24/7 Voice &amp; Chat Support</p>
            </div>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              stopSpeaking();
              setDismissed(true);
              setOpen(false);
              try {
                sessionStorage.setItem("qschool_qmaster_closed", "1");
              } catch (_) {}
            }}
            className="absolute -top-2 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#03221E] hover:bg-red-600 text-white border border-white/70 shadow text-[10px] font-bold transition cursor-pointer"
            title="Hide Q-Master"
            aria-label="Hide Q-Master"
          >
            ✕
          </button>
        </div>
      )}

      {/* Chat Modal */}
      {open && (
        <div className="flex h-[580px] max-h-[82vh] w-[360px] flex-col overflow-hidden rounded-3xl border border-[#CFE3DD] bg-white shadow-[0_24px_60px_-12px_rgba(3,34,30,0.42)] sm:w-[410px]">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-[#03221E] via-[#054038] to-[#085A4E] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#0E937E] ring-2 ring-[#2BD6B4]/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo-mark.png" alt="Q-Master" className="h-5 w-5 object-contain" />
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#25D366] ring-2 ring-[#054038]" />
              </div>
              <div>
                <p className="text-sm font-extrabold leading-tight">Q-Master AI Support</p>
                <p className="text-[10.5px] font-medium text-[#2BD6B4]">
                  {speakingMsgId ? "🔊 Speaking answer..." : listening ? "🎤 Listening..." : "Online · Chat & Audio AI"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <select
                value={langCode}
                onChange={(e) => {
                  stopSpeaking();
                  setSpeakingMsgId(null);
                  setLangCode(e.target.value);
                }}
                aria-label="Select language"
                title="Choose Indian regional language"
                className="max-w-[74px] rounded-lg bg-white/15 px-1.5 py-1 text-[10.5px] font-bold text-white outline-none hover:bg-white/25 cursor-pointer"
              >
                {QMASTER_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="text-brand-ink bg-white">
                    {l.nativeLabel}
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
                  className={`rounded-lg px-2 py-1 text-[10.5px] font-bold transition ${
                    voiceReplyOn
                      ? "bg-[#2BD6B4] text-[#03221E]"
                      : "bg-white/10 text-white/90 hover:bg-white/20"
                  }`}
                  title={voiceReplyOn ? "Auto Audio AI is ON (click to mute)" : "Turn ON Auto Audio AI voice answers"}
                >
                  {voiceReplyOn ? "🔊 ON" : "🔇 Audio"}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setSpeakingMsgId(null);
                  setActiveQuestionId(null);
                  setChat([initialMessage()]);
                  setShowCallback(false);
                }}
                className="rounded-lg bg-white/10 px-2 py-1 text-[10.5px] font-bold text-white/90 hover:bg-white/20 transition"
                title="Start new conversation"
              >
                Reset
              </button>
              <Link
                href="/q-master"
                onClick={() => stopSpeaking()}
                className="rounded-lg bg-white/10 px-2 py-1 text-[10.5px] font-bold text-white/90 hover:bg-white/20 transition"
                title="Open full screen"
              >
                Expand
              </Link>
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setSpeakingMsgId(null);
                  setOpen(false);
                }}
                className="ml-0.5 flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 hover:bg-red-500 text-white transition text-xs font-bold"
                title="Minimize"
                aria-label="Minimize Q-Master"
              >
                ✕
              </button>
            </div>
          </div>

          {/* 1-Tap Indian Language Bar for Voice & Chat */}
          <div className="flex items-center gap-1 overflow-x-auto border-b border-[#E2ECE9] bg-[#F2F8F6] px-3 py-1.5">
            {QMASTER_LANGUAGES.slice(0, 8).map((l) => {
              const active = langCode === l.code;
              return (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setSpeakingMsgId(null);
                    setLangCode(l.code);
                  }}
                  className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10.5px] font-bold transition ${
                    active
                      ? "bg-[#054038] text-[#2BD6B4] shadow-xs"
                      : "bg-white text-[#054038] border border-[#CFE3DD] hover:border-[#0E937E]"
                  }`}
                >
                  {l.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto bg-[#F7FAF9] p-3.5 space-y-3 scroll-smooth">
            {chat.map((msg) => (
              <div
                key={msg.id}
                ref={(el) => {
                  msgRefs.current[msg.id] = el;
                }}
                className={`flex flex-col scroll-mt-3 ${msg.sender === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[12.5px] transition ${
                    msg.sender === "user"
                      ? `bg-[#054038] text-white rounded-br-sm shadow-sm ${activeQuestionId === msg.id ? "ring-2 ring-[#2BD6B4]/60" : ""}`
                      : "bg-white text-brand-ink border border-[#DCEAE5] rounded-bl-sm shadow-[0_2px_10px_rgba(5,64,56,0.05)]"
                  }`}
                >
                  {msg.badge && (
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="inline-block rounded-md bg-[#E6F7F3] px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-[#0B6B5C]">
                        {msg.badge}
                      </span>
                      {msg.sender === "ai" && ttsReady && (
                        <button
                          type="button"
                          onClick={() => playAudioForMessage(msg.id, msg.text, msg.speechLang)}
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                            speakingMsgId === msg.id
                              ? "bg-[#054038] text-[#2BD6B4] animate-pulse"
                              : "bg-[#F0F7F5] text-[#054038] hover:bg-[#D7F0EB]"
                          }`}
                          title={speakingMsgId === msg.id ? "Stop audio" : "Listen to this answer"}
                        >
                          {speakingMsgId === msg.id ? "⏹ Stop" : "🔊 Listen"}
                        </button>
                      )}
                    </div>
                  )}
                  <FormattedText text={msg.text} />

                  {/* Action Buttons */}
                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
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
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${cls}`}
                          >
                            {act.label} ↗
                          </a>
                        ) : (
                          <Link
                            key={idx}
                            href={act.href}
                            onClick={() => {
                              stopSpeaking();
                              setOpen(false);
                            }}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${cls}`}
                          >
                            {act.label} →
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  {/* Callback Prompt & Feedback Row */}
                  {msg.sender === "ai" && msg.id !== "welcome" && (
                    <div className="mt-2 flex items-center justify-between border-t border-[#F0F5F3] pt-1.5 text-[10px] text-[#6b807b]">
                      <div className="flex items-center gap-2">
                        <span>{msg.time}</span>
                        {msg.suggestCallback && (
                          <button
                            type="button"
                            onClick={() => setShowCallback(true)}
                            className="font-bold text-[#0E937E] hover:underline"
                          >
                            📞 Request Callback
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setFeedback(msg.id, "up")}
                          className={`rounded px-1 py-0.5 transition ${msg.feedback === "up" ? "bg-[#E6F7F3] text-[#0E937E]" : "hover:bg-[#F0F5F3]"}`}
                          title="Helpful"
                        >
                          👍
                        </button>
                        <button
                          type="button"
                          onClick={() => setFeedback(msg.id, "down")}
                          className={`rounded px-1 py-0.5 transition ${msg.feedback === "down" ? "bg-red-50 text-red-600" : "hover:bg-[#F0F5F3]"}`}
                          title="Not helpful"
                        >
                          👎
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Quick-start category tiles on fresh chat */}
            {chat.length === 1 && !loading && (
              <div className="grid grid-cols-1 gap-1.5 pt-1">
                {WELCOME_TILES.map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => handleSend(t.q)}
                    className="flex items-center justify-between rounded-xl border border-[#DCEAE5] bg-white px-3 py-2 text-left text-xs font-bold text-[#054038] shadow-xs transition hover:border-[#0E937E] hover:bg-[#EFF8F5]"
                  >
                    <span className="flex items-center gap-2">
                      <span>{t.icon}</span>
                      <span>{t.label}</span>
                    </span>
                    <span className="text-[#0E937E]">→</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowCallback(true)}
                  className="flex items-center justify-between rounded-xl border border-[#0E937E]/35 bg-[#EAF7F3] px-3 py-2 text-left text-xs font-extrabold text-[#054038] transition hover:bg-[#D7F0EB]"
                >
                  <span className="flex items-center gap-2">
                    <span>📞</span>
                    <span>Request an Instant Callback</span>
                  </span>
                  <span className="text-[#0E937E]">→</span>
                </button>
              </div>
            )}

            {/* Inline Callback Capture Card */}
            {showCallback && (
              <form
                ref={callbackRef}
                onSubmit={handleCallbackSubmit}
                className="rounded-2xl border border-[#0E937E]/40 bg-white p-3.5 shadow-sm space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold text-[#054038]">📞 Request a Callback from Q-School</p>
                  <button
                    type="button"
                    onClick={() => setShowCallback(false)}
                    className="text-xs font-bold text-[#6b807b] hover:text-brand-ink"
                  >
                    ✕
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={cbName}
                  onChange={(e) => setCbName(e.target.value)}
                  placeholder="Your Name *"
                  className="w-full rounded-xl border border-[#CFE3DD] bg-[#F7FAF9] px-3 py-2 text-xs outline-none focus:border-[#0E937E]"
                />
                <input
                  type="tel"
                  required
                  value={cbPhone}
                  onChange={(e) => setCbPhone(e.target.value)}
                  placeholder="10-digit Mobile / WhatsApp *"
                  className="w-full rounded-xl border border-[#CFE3DD] bg-[#F7FAF9] px-3 py-2 text-xs outline-none focus:border-[#0E937E]"
                />
                <select
                  value={cbTopic}
                  onChange={(e) => setCbTopic(e.target.value)}
                  className="w-full rounded-xl border border-[#CFE3DD] bg-[#F7FAF9] px-3 py-2 text-xs outline-none focus:border-[#0E937E]"
                >
                  <option>Q-Minds for Adults (₹9 Clarity Call)</option>
                  <option>Kids Programs &amp; Fees (Ages 6–14)</option>
                  <option>BMIT Assessment Booking</option>
                  <option>RBIQ Whole Brain Program</option>
                  <option>Franchise Partnership</option>
                  <option>General Support</option>
                </select>
                {cbError && <p className="text-[11px] font-semibold text-red-600">{cbError}</p>}
                <button
                  type="submit"
                  disabled={cbBusy}
                  className="w-full rounded-xl bg-[#054038] py-2 text-xs font-extrabold text-white transition hover:bg-[#0E937E] disabled:opacity-50"
                >
                  {cbBusy ? "Saving request..." : "Call Me Back →"}
                </button>
              </form>
            )}

            {loading && (
              <div className="flex items-center gap-2 pl-1 text-xs font-medium text-[#5d716b]">
                <span className="inline-flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0E937E]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0E937E] [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0E937E] [animation-delay:240ms]" />
                </span>
                Q-Master is searching Q-School knowledge...
              </div>
            )}
          </div>

          {/* Dynamic Follow-Up Chips */}
          {chat.length > 1 && latestFollowUps.length > 0 && !loading && (
            <div className="flex gap-1.5 overflow-x-auto border-t border-[#E2ECE9] bg-white px-3 py-2">
              {latestFollowUps.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleSend(chip)}
                  className="whitespace-nowrap rounded-full border border-[#CFE3DD] bg-[#F4FAF8] px-2.5 py-1 text-[11px] font-bold text-[#054038] transition hover:border-[#0E937E] hover:bg-[#E6F4F0]"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {/* Input Bar with Voice Mic + Callback */}
          <div className="border-t border-[#E2ECE9] bg-white p-2.5">
            {micError && (
              <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800">
                <span>{micError}</span>
                <button type="button" onClick={() => setMicError("")} className="font-bold">✕</button>
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => setShowCallback((v) => !v)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#CFE3DD] bg-[#F6FAF9] text-sm text-[#054038] hover:bg-[#E6F4F0] transition"
                title="Request a Callback"
              >
                📞
              </button>
              {sttReady && (
                <button
                  type="button"
                  onClick={toggleMic}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm transition ${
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
                placeholder={listening ? `Listening (${currentLang.shortLabel})... speak now` : currentLang.greeting}
                className="flex-1 rounded-full border border-[#CFE3DD] bg-[#F6FAF9] px-3.5 py-2 text-xs text-brand-ink outline-none focus:border-[#0E937E] focus:bg-white transition"
              />
              <button
                type="submit"
                disabled={!query.trim() || loading}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#054038] text-white transition hover:bg-[#0E937E] disabled:opacity-40"
                aria-label="Send message"
              >
                ➔
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
