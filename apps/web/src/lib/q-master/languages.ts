/**
 * Supported Indian regional languages for Q-Master AI Support (Chat + Voice/Audio AI).
 */

export interface QMasterLanguage {
  code: string;        // ISO 639-1 code ("auto", "en", "ta", "hi", ...)
  name: string;        // English name
  nativeLabel: string; // Native script label
  shortLabel: string;  // Compact pill label
  speechLang: string;  // BCP-47 locale for Web Speech API (STT + TTS)
  greeting: string;    // Short localized welcome line
}

export const QMASTER_LANGUAGES: QMasterLanguage[] = [
  { code: "auto", name: "Auto Detect", nativeLabel: "Auto", shortLabel: "Auto", speechLang: "en-IN", greeting: "Ask or speak in any Indian language!" },
  { code: "en", name: "English", nativeLabel: "English", shortLabel: "EN", speechLang: "en-IN", greeting: "Ask or speak anything about Q-School!" },
  { code: "ta", name: "Tamil", nativeLabel: "தமிழ்", shortLabel: "தமிழ்", speechLang: "ta-IN", greeting: "Q-School பற்றி தமிழில் கேளுங்கள் அல்லது பேசுங்கள்!" },
  { code: "hi", name: "Hindi", nativeLabel: "हिन्दी", shortLabel: "हिन्दी", speechLang: "hi-IN", greeting: "Q-School के बारे में हिन्दी में पूछें या बोलें!" },
  { code: "te", name: "Telugu", nativeLabel: "తెలుగు", shortLabel: "తెలుగు", speechLang: "te-IN", greeting: "Q-School గురించి తెలుగులో అడగండి లేదా మాట్లాడండి!" },
  { code: "kn", name: "Kannada", nativeLabel: "ಕನ್ನಡ", shortLabel: "ಕನ್ನಡ", speechLang: "kn-IN", greeting: "Q-School ಬಗ್ಗೆ ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ ಅಥವಾ ಮಾತನಾಡಿ!" },
  { code: "mr", name: "Marathi", nativeLabel: "मराठी", shortLabel: "मराठी", speechLang: "mr-IN", greeting: "Q-School बद्दल मराठीत विचारा किंवा बोला!" },
  { code: "ml", name: "Malayalam", nativeLabel: "മലയാളം", shortLabel: "മലയാളം", speechLang: "ml-IN", greeting: "Q-School-നെ കുറിച്ച് മലയാളത്തിൽ ചോദിക്കൂ അല്ലെങ്കിൽ സംസാരിക്കൂ!" },
  { code: "bn", name: "Bengali", nativeLabel: "বাংলা", shortLabel: "বাংলা", speechLang: "bn-IN", greeting: "Q-School সম্পর্কে বাংলায় জিজ্ঞাসা করুন বা বলুন!" },
  { code: "gu", name: "Gujarati", nativeLabel: "ગુજરાતી", shortLabel: "ગુજરાતી", speechLang: "gu-IN", greeting: "Q-School વિશે ગુજરાતીમાં પૂછો અથવા બોલો!" },
  { code: "pa", name: "Punjabi", nativeLabel: "ਪੰਜਾਬੀ", shortLabel: "ਪੰਜਾਬੀ", speechLang: "pa-IN", greeting: "Q-School ਬਾਰੇ ਪੰਜਾਬੀ ਵਿੱਚ ਪੁੱਛੋ ਜਾਂ ਬੋਲੋ!" },
  { code: "or", name: "Odia", nativeLabel: "ଓଡ଼ିଆ", shortLabel: "ଓଡ଼ିଆ", speechLang: "or-IN", greeting: "Q-School ବିଷୟରେ ଓଡ଼ିଆରେ ପଚାରନ୍ତୁ!" },
  { code: "ur", name: "Urdu", nativeLabel: "اردو", shortLabel: "اردو", speechLang: "ur-IN", greeting: "Q-School کے بارے میں اردو میں پوچھیں یا بولیں!" },
];

export function getLanguageByCode(code?: string): QMasterLanguage {
  const clean = (code || "auto").toLowerCase().trim();
  return QMASTER_LANGUAGES.find((l) => l.code === clean) || QMASTER_LANGUAGES[0];
}

/** Detect preferred Indian regional speech locale from browser/OS language settings when in Auto mode. */
export function detectBrowserSpeechLang(): string {
  if (typeof navigator === "undefined") return "en-IN";
  const langs = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || "en-IN"];
  for (const raw of langs) {
    const base = String(raw || "").toLowerCase().split("-")[0];
    const match = QMASTER_LANGUAGES.find((l) => l.code !== "auto" && l.code !== "en" && l.code === base);
    if (match) return match.speechLang;
  }
  return "en-IN";
}

/** Auto-detect Indian regional language from Unicode script OR common Romanized words (Tanglish, Hinglish, etc.). */
export function detectLanguageFromText(text: string, fallbackCode = "en"): QMasterLanguage {
  const s = text || "";
  const effectiveFallback = fallbackCode === "auto" ? "en" : fallbackCode;

  // 1. Native Indian Unicode scripts
  if (/[\u0B80-\u0BFF]/.test(s)) return getLanguageByCode("ta"); // Tamil
  if (/[\u0C00-\u0C7F]/.test(s)) return getLanguageByCode("te"); // Telugu
  if (/[\u0C80-\u0CFF]/.test(s)) return getLanguageByCode("kn"); // Kannada
  if (/[\u0D00-\u0D7F]/.test(s)) return getLanguageByCode("ml"); // Malayalam
  if (/[\u0980-\u09FF]/.test(s)) return getLanguageByCode("bn"); // Bengali
  if (/[\u0A80-\u0AFF]/.test(s)) return getLanguageByCode("gu"); // Gujarati
  if (/[\u0A00-\u0A7F]/.test(s)) return getLanguageByCode("pa"); // Punjabi (Gurmukhi)
  if (/[\u0B00-\u0B7F]/.test(s)) return getLanguageByCode("or"); // Odia
  if (/[\u0600-\u06FF]/.test(s)) return getLanguageByCode("ur"); // Urdu
  if (/[\u0900-\u097F]/.test(s)) {
    if (effectiveFallback === "mr" || /\b(आहे|आहेत|कसे|काय|पुणे|बद्दल|माहिती|मराठी)\b/.test(s)) {
      return getLanguageByCode("mr");
    }
    return getLanguageByCode("hi");
  }

  // 2. Common Romanized Indian regional phrases (e.g. spoken via en-IN voice recognition)
  const lower = s.toLowerCase();
  if (/\b(vanakkam|evlo|evvalavu|irukka|irukku|sollunga|epdi|eppadi|enna|patti|venum|kattanam|tamizh|tamil)\b/.test(lower)) {
    return getLanguageByCode("ta");
  }
  if (/\b(namaste|namaskar|kitna|kitni|kahan|kaha|bataiye|batao|chahiye|kaise|kya\s+hai|mein\s+hai|hindi)\b/.test(lower)) {
    return getLanguageByCode("hi");
  }
  if (/\b(namaskaram|entha|ekkada|cheppandi|ela\s+join|telugu|undi|kavalli)\b/.test(lower)) {
    return getLanguageByCode("te");
  }
  if (/\b(namaskara|elli\s+ide|hegide|hege|yava|kannada|beku|heli)\b/.test(lower)) {
    return getLanguageByCode("kn");
  }
  if (/\b(enthaanu|evide|malayalam|parayu|engane)\b/.test(lower)) {
    return getLanguageByCode("ml");
  }
  if (/\b(kuthe\s+aahe|kasa\s+aahe|marathi|sanga|mahiti)\b/.test(lower)) {
    return getLanguageByCode("mr");
  }

  return getLanguageByCode(effectiveFallback);
}
