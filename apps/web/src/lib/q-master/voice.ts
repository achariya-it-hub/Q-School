"use client";

/**
 * Q-Master Audio AI helpers (browser-native Web Speech API: SpeechSynthesis + SpeechRecognition).
 * Hardened against Chrome/Edge/Safari quirks:
 *  - Unlocks speechSynthesis synchronously on user gesture
 *  - Avoids Chrome's cancel()-then-speak() silent drop race
 *  - Chunks long answers into sentences so Chrome's 15s cutoff never triggers
 *  - Retains utterance reference so GC never kills playback mid-sentence
 */

let activeUtterance: SpeechSynthesisUtterance | null = null;
let speakSessionId = 0;
let unlocked = false;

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

/**
 * Call synchronously inside a click/submit handler so Chrome/Safari allow
 * speechSynthesis.speak() after async API calls complete.
 */
export function unlockSpeech(): void {
  if (!isTtsSupported() || unlocked) return;
  try {
    const synth = window.speechSynthesis;
    synth.getVoices();
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    u.rate = 10;
    synth.speak(u);
    unlocked = true;
  } catch {}
}

function pickBestVoice(targetLang = "en-IN"): SpeechSynthesisVoice | null {
  if (!isTtsSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const base = targetLang.split("-")[0].toLowerCase();

  // 1. Exact regional Indian language match (e.g. ta-IN, hi-IN, te-IN, kn-IN, mr-IN...)
  const exactNatural = voices.find(
    (v) => v.lang.toLowerCase().replace("_", "-") === targetLang.toLowerCase() && /natural|google|heera|neerja|pallavi|valluvar|swara|madhur|shruti|sapna|aarohi|sobhna/i.test(v.name),
  );
  if (exactNatural) return exactNatural;

  const exactLang = voices.find((v) => v.lang.toLowerCase().replace("_", "-") === targetLang.toLowerCase());
  if (exactLang) return exactLang;

  const baseLang = voices.find((v) => v.lang.toLowerCase().startsWith(`${base}-`) || v.lang.toLowerCase() === base);
  if (baseLang) return baseLang;

  // 2. Fallback to Indian English / natural English
  return (
    voices.find((v) => /en[-_]IN/i.test(v.lang) && /natural|google|heera|neerja|ravi/i.test(v.name)) ||
    voices.find((v) => /en[-_]IN/i.test(v.lang)) ||
    voices.find((v) => /en[-_](GB|US)/i.test(v.lang) && /google|natural|aria|jenny|samantha|zira|david/i.test(v.name)) ||
    voices.find((v) => /^en/i.test(v.lang)) ||
    voices[0]
  );
}

/** Split text into <=180-char natural chunks so Chrome never silently drops long utterances. */
function splitIntoChunks(text: string): string[] {
  const sentences = text.split(/(?<=[.!?।॥])\s+/).filter(Boolean);
  const chunks: string[] = [];
  let cur = "";
  for (const s of sentences) {
    if (s.length > 180) {
      if (cur) {
        chunks.push(cur);
        cur = "";
      }
      const parts = s.split(/,\s+/).filter(Boolean);
      for (const p of parts) {
        if ((cur + ", " + p).length > 180 && cur) {
          chunks.push(cur);
          cur = p;
        } else {
          cur = cur ? `${cur}, ${p}` : p;
        }
      }
      continue;
    }
    if ((cur + " " + s).length > 180 && cur) {
      chunks.push(cur);
      cur = s;
    } else {
      cur = cur ? `${cur} ${s}` : s;
    }
  }
  if (cur) chunks.push(cur);
  return chunks;
}

export function stopSpeaking(): void {
  speakSessionId++;
  activeUtterance = null;
  if (!isTtsSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {}
}

export function speakText(
  rawText: string,
  callbacks?: { lang?: string; onStart?: () => void; onEnd?: () => void },
): void {
  if (!isTtsSupported()) {
    callbacks?.onEnd?.();
    return;
  }

  const synth = window.speechSynthesis;
  const hadActive = synth.speaking || synth.pending;
  speakSessionId++;
  const mySession = speakSessionId;
  activeUtterance = null;

  if (hadActive) {
    try {
      synth.cancel();
    } catch {}
  }

  const clean = cleanForSpeech(rawText);
  if (!clean) {
    callbacks?.onEnd?.();
    return;
  }

  const chunks = splitIntoChunks(clean);
  if (!chunks.length) {
    callbacks?.onEnd?.();
    return;
  }

  const targetLang = callbacks?.lang || "en-IN";
  const startPlayback = () => {
    if (mySession !== speakSessionId) return;
    const voice = pickBestVoice(targetLang);
    let idx = 0;

    const speakNext = () => {
      if (mySession !== speakSessionId) return;
      if (idx >= chunks.length) {
        activeUtterance = null;
        callbacks?.onEnd?.();
        return;
      }
      try {
        const utter = new SpeechSynthesisUtterance(chunks[idx]);
        if (voice) utter.voice = voice;
        utter.lang = targetLang;
        utter.rate = 1.0;
        utter.pitch = 1.0;
        utter.volume = 1.0;

        activeUtterance = utter;

        if (idx === 0) {
          utter.onstart = () => {
            if (mySession === speakSessionId) callbacks?.onStart?.();
          };
        }
        utter.onend = () => {
          if (mySession !== speakSessionId) return;
          idx++;
          speakNext();
        };
        utter.onerror = () => {
          if (mySession !== speakSessionId) return;
          activeUtterance = null;
          callbacks?.onEnd?.();
        };

        if (synth.paused) synth.resume();
        synth.speak(utter);
      } catch {
        activeUtterance = null;
        callbacks?.onEnd?.();
      }
    };

    // Chrome sometimes reports onstart lazily; notify immediately so UI shows speaking state
    callbacks?.onStart?.();
    speakNext();
  };

  // Critical Chrome fix: wait 80ms after cancel() so Chrome doesn't silently discard the next speak()
  if (hadActive) {
    setTimeout(startPlayback, 80);
  } else {
    startPlayback();
  }
}

export interface MicSession {
  stop: () => void;
}

export function startListening(handlers: {
  lang?: string;
  onInterim?: (text: string) => void;
  onFinal: (text: string) => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}): MicSession | null {
  if (!isSttSupported()) {
    handlers.onError?.("Voice input is not supported in this browser. Please use Chrome or Edge.");
    return null;
  }
  const w = window as unknown as {
    SpeechRecognition?: new () => any;
    webkitSpeechRecognition?: new () => any;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) return null;

  const rec = new Ctor();
  rec.lang = handlers.lang || "en-IN";
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  rec.continuous = false;

  let finalText = "";
  let latestInterim = "";
  let delivered = false;
  let hadError = false;

  const deliver = () => {
    if (delivered) return;
    const text = (finalText.trim() || latestInterim.trim()).trim();
    if (text) {
      delivered = true;
      handlers.onFinal(text);
    }
  };

  rec.onresult = (event: any) => {
    let f = "";
    let interim = "";
    for (let i = 0; i < event.results.length; i++) {
      const res = event.results[i];
      const transcript = res[0]?.transcript || "";
      if (res.isFinal) {
        f += (f ? " " : "") + transcript;
      } else {
        interim += (interim ? " " : "") + transcript;
      }
    }
    if (f) finalText = f;
    latestInterim = interim;
    const live = (finalText + (interim ? " " + interim : "")).trim();
    if (live) handlers.onInterim?.(live);
  };

  rec.onerror = (e: any) => {
    hadError = true;
    const code = String(e?.error || "mic-error");
    if (code === "not-allowed" || code === "service-not-allowed") {
      handlers.onError?.("Microphone permission is blocked. Click the lock/mic icon in your browser address bar to allow it.");
    } else if (code === "no-speech") {
      handlers.onError?.("No speech detected. Tap the mic and speak clearly.");
    } else if (code === "audio-capture") {
      handlers.onError?.("No microphone found. Please check your device mic settings.");
    } else if (code === "network") {
      handlers.onError?.("Voice recognition needs an active internet connection in Chrome/Edge.");
    } else if (code !== "aborted") {
      handlers.onError?.(`Voice input error (${code}). Please try again.`);
    }
    handlers.onEnd?.();
  };

  rec.onend = () => {
    if (!hadError) deliver();
    handlers.onEnd?.();
  };

  try {
    rec.start();
  } catch {
    handlers.onError?.("Could not start microphone. Please allow mic access and try again.");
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
