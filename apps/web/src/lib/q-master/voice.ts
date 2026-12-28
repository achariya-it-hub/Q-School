"use client";

/**
 * Q-Master Audio AI helpers (browser-native Web Speech API: SpeechSynthesis + SpeechRecognition).
 * Zero external cost, works across Chrome, Edge, Safari, and mobile browsers.
 */

/** Strip markdown, emojis, URLs, and symbols so TTS sounds natural and clear. */
export function cleanForSpeech(text: string): string {
  return text
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/₹\s*(\d[\d,]*)/g, "$1 rupees")
    .replace(/---+/g, ". ")
    .replace(/[•·]/g, ", ")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2700}-\u{27BF}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isTtsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function isSttSupported(): boolean {
  if (typeof window === "undefined") return false;
  const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

function pickBestVoice(): SpeechSynthesisVoice | null {
  if (!isTtsSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  // Prefer crisp Indian English or natural Google/Microsoft English voices
  return (
    voices.find((v) => /en[-_]IN/i.test(v.lang) && /natural|google|heera|neerja|ravi/i.test(v.name)) ||
    voices.find((v) => /en[-_]IN/i.test(v.lang)) ||
    voices.find((v) => /en[-_](GB|US)/i.test(v.lang) && /google|natural|aria|jenny|samantha/i.test(v.name)) ||
    voices.find((v) => /^en/i.test(v.lang)) ||
    voices[0]
  );
}

export function stopSpeaking(): void {
  if (!isTtsSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {}
}

export function speakText(
  rawText: string,
  callbacks?: { onStart?: () => void; onEnd?: () => void },
): void {
  if (!isTtsSupported()) {
    callbacks?.onEnd?.();
    return;
  }
  stopSpeaking();
  const clean = cleanForSpeech(rawText);
  if (!clean) {
    callbacks?.onEnd?.();
    return;
  }
  try {
    const utter = new SpeechSynthesisUtterance(clean);
    const voice = pickBestVoice();
    if (voice) utter.voice = voice;
    utter.lang = voice?.lang || "en-IN";
    utter.rate = 1.02;
    utter.pitch = 1.0;
    utter.onstart = () => callbacks?.onStart?.();
    utter.onend = () => callbacks?.onEnd?.();
    utter.onerror = () => callbacks?.onEnd?.();
    window.speechSynthesis.speak(utter);
  } catch {
    callbacks?.onEnd?.();
  }
}

export interface MicSession {
  stop: () => void;
}

export function startListening(handlers: {
  onInterim?: (text: string) => void;
  onFinal: (text: string) => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}): MicSession | null {
  if (!isSttSupported()) {
    handlers.onError?.("Voice input is not supported in this browser.");
    return null;
  }
  const w = window as unknown as {
    SpeechRecognition?: new () => any;
    webkitSpeechRecognition?: new () => any;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) return null;

  const rec = new Ctor();
  rec.lang = "en-IN";
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  rec.continuous = false;

  let finalText = "";
  rec.onresult = (event: any) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0]?.transcript || "";
      if (event.results[i].isFinal) {
        finalText += transcript;
      } else {
        interim += transcript;
      }
    }
    if (interim) handlers.onInterim?.(interim.trim());
  };

  rec.onerror = (e: any) => {
    handlers.onError?.(e?.error || "mic-error");
    handlers.onEnd?.();
  };

  rec.onend = () => {
    const trimmed = finalText.trim();
    if (trimmed) handlers.onFinal(trimmed);
    handlers.onEnd?.();
  };

  try {
    rec.start();
  } catch {
    handlers.onEnd?.();
    return null;
  }

  return {
    stop: () => {
      try {
        rec.stop();
      } catch {}
    },
  };
}
