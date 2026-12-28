/**
 * Q-Master Multilingual AI Support Agent API (server-only).
 *   POST { message, history?, pagePath?, lang? } -> Hybrid RAG + optional Gemini/OpenAI LLM + All-India regional language support.
 *   POST { action: "callback", name, phone, topic?, centre?, pagePath? } -> Saves lead directly into ERP CRM.
 */
import { NextResponse } from "next/server";
import { clientIp, rateLimited } from "@/lib/rate-limit";
import { ingestLead } from "@/lib/crm/store";
import { buildBuiltInReply, buildFullWebsiteContext, retrieveKnowledge, type AgentReply } from "@/lib/q-master/knowledge";
import { detectLanguageFromText, getLanguageByCode, type QMasterLanguage } from "@/lib/q-master/languages";

export const dynamic = "force-dynamic";

interface ChatTurn {
  sender: "user" | "ai";
  text: string;
}

const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

/** Lightweight free translation helper for regional queries & replies when no LLM key is configured. */
async function translateText(input: string, targetLangCode: string, sourceLangCode = "auto"): Promise<string | null> {
  const clean = input.trim();
  if (!clean) return clean;
  try {
    const url =
      `https://translate.googleapis.com/translate_a/single?client=gtx` +
      `&sl=${encodeURIComponent(sourceLangCode)}&tl=${encodeURIComponent(targetLangCode)}&dt=t&q=${encodeURIComponent(clean)}`;
    const r = await fetch(url, { signal: AbortSignal.timeout(4500), cache: "no-store" });
    if (!r.ok) return null;
    const j = await r.json();
    if (!Array.isArray(j?.[0])) return null;
    const joined = j[0].map((seg: any) => (Array.isArray(seg) ? String(seg[0] || "") : "")).join("");
    return joined.trim() || null;
  } catch {
    return null;
  }
}

async function tryGeminiLlm(
  message: string,
  history: ChatTurn[],
  contextBlock: string,
  targetLang: QMasterLanguage,
  pagePath?: string,
): Promise<string | null> {
  const apiKey = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_AI_API_KEY ||
    process.env.NEXT_PUBLIC_GEMINI_API_KEY ||
    ""
  ).trim();
  if (!apiKey) return null;

  const langRule =
    targetLang.code === "auto" || targetLang.code === "en"
      ? "Auto-detect the user's language (English or any Indian regional language, even if spoken/typed in Roman letters like Tanglish/Hinglish/Tenglish/Kanglish). Reply naturally in that SAME language, and prefix the very start of your reply with [[LANG:xx]] where xx is the 2-letter ISO code (en, ta, hi, te, kn, mr, ml, bn, gu, pa, or, ur)."
      : `Reply naturally and fluently in **${targetLang.name} (${targetLang.nativeLabel})**. Keep brand names (Q-School, Q-Minds for Adults, RBIQ, BMIT, Adyar, Chennai) and phone number (+91 99444 54840) clear and accurate. Prefix the very start of your reply with [[LANG:${targetLang.code}]].`;

  const systemInstruction =
    "You are Q-Master, Q-School's official 24/7 AI Support Agent (better, warmer, and more accurate than Haptik).\n" +
    "STRICT RULES:\n" +
    "1. Answer ONLY using the verified Q-School Website & Landing Page Knowledge provided below.\n" +
    "2. Never invent prices, dates, addresses, or medical claims. Never share program fee amounts or breakups — if asked about fees, politely ask them to contact their respective Q-School branch (or +91 99444 54840).\n" +
    "3. For Q-Minds for Adults, always clarify that ₹9 covers the 15-minute clarity call only (not the workshop fee) and that it is a personal development programme, not a medical treatment.\n" +
    "4. Keep answers clear, well-structured with short bullet points and **bold** highlights, and concise (under 180 words unless detailed comparison is requested).\n" +
    `5. LANGUAGE: ${langRule}\n` +
    "6. OUT-OF-CONTENT RULE: If the user's question is NOT covered by the verified Q-School Website Knowledge below (or is an unrelated topic), do NOT guess or answer from general knowledge. Instead, politely apologise and ask: 'Can I arrange a call with our agent so they can help you personally?' (in the user's language), and invite them to tap Request Callback or WhatsApp +91 99444 54840.\n" +
    (pagePath ? `User is currently viewing page: ${pagePath}\n` : "") +
    `\nVERIFIED Q-SCHOOL WEBSITE KNOWLEDGE:\n${contextBlock}`;

  const recent = history.slice(-6).map((t) => ({
    role: t.sender === "user" ? "user" : "model",
    parts: [{ text: t.text.slice(0, 800) }],
  }));

  const models = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"];
  const endpoints = apiKey.startsWith("AQ.")
    ? [
        (m: string) => `https://aiplatform.googleapis.com/v1/publishers/google/models/${m}:generateContent?key=${encodeURIComponent(apiKey)}`,
        (m: string) => `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(apiKey)}`,
      ]
    : [
        (m: string) => `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(apiKey)}`,
        (m: string) => `https://aiplatform.googleapis.com/v1/publishers/google/models/${m}:generateContent?key=${encodeURIComponent(apiKey)}`,
      ];

  for (const makeUrl of endpoints) {
    for (const model of models) {
      try {
        const r = await fetch(makeUrl(model), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(10_000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: [...recent, { role: "user", parts: [{ text: message }] }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 500 },
          }),
        });
        if (!r.ok) {
          const errTxt = await r.text().catch(() => "");
          console.warn(`[q-master] Gemini ${model} HTTP ${r.status}:`, errTxt.slice(0, 200));
          continue;
        }
        const j = await r.json();
        const out = j?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof out === "string" && out.trim()) return out.trim();
      } catch {
        // try next model/endpoint or fall back to built-in RAG engine
      }
    }
  }
  return null;
}

async function tryOpenAiLlm(
  message: string,
  history: ChatTurn[],
  contextBlock: string,
  targetLang: QMasterLanguage,
  pagePath?: string,
): Promise<string | null> {
  const apiKey = (process.env.OPENAI_API_KEY || "").trim();
  if (!apiKey) return null;

  const langRule =
    targetLang.code === "en"
      ? "Reply in clear English (or match the user's Indian language)."
      : `Reply fluently in ${targetLang.name} (${targetLang.nativeLabel}).`;

  const systemPrompt =
    "You are Q-Master, Q-School's official 24/7 AI Support Agent. Answer ONLY using the verified Q-School Website Knowledge below. " +
    "Never share program fee amounts or breakups — direct fee enquiries to the respective Q-School branch (+91 99444 54840). " +
    "If a question is outside Q-School's verified website knowledge, politely apologise and ask: 'Can I arrange a call with our agent so they can assist you personally?' " +
    `Be warm, concise, and structured with **bold** highlights and bullet points. ${langRule} ` +
    (pagePath ? `Current page: ${pagePath}. ` : "") +
    `\n\nVERIFIED Q-SCHOOL WEBSITE KNOWLEDGE:\n${contextBlock}`;

  try {
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.3,
        max_tokens: 500,
        messages: [
          { role: "system", content: systemPrompt },
          ...history.slice(-6).map((t) => ({
            role: t.sender === "user" ? "user" : "assistant",
            content: t.text.slice(0, 800),
          })),
          { role: "user", content: message },
        ],
      }),
    });
    if (!r.ok) return null;
    const j = await r.json();
    const out = j?.choices?.[0]?.message?.content;
    return typeof out === "string" && out.trim() ? out.trim() : null;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  if (rateLimited(`qmaster:${clientIp(req)}`, 30, 60_000)) {
    return NextResponse.json(
      { error: "You're sending messages too quickly. Please wait a few seconds." },
      { status: 429 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // 1. Inline Callback / Lead Capture from Q-Master Support Widget
  if (body.action === "callback") {
    const name = text(body.name, 120);
    const phone = text(body.phone, 24);
    const topic = text(body.topic, 160) || "General Enquiry";
    const centre = text(body.centre, 100);
    const pagePath = text(body.pagePath, 120);

    if (!name) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    if (phone.replace(/\D/g, "").length < 10) {
      return NextResponse.json({ error: "Please enter a valid 10-digit mobile number." }, { status: 400 });
    }

    try {
      await ingestLead({
        sourceKey: "website",
        source: "Q-Master AI Support",
        name,
        phone,
        interest: topic,
        location: centre || undefined,
        formName: "Q-Master AI Support Callback",
        message: `Callback requested via Q-Master AI Support (${pagePath || "/"}) · Topic: ${topic}`,
        extra: {
          "Chat Topic": topic,
          "Source Page": pagePath || "/",
        },
      });
    } catch (err) {
      console.error("[q-master] callback ingestLead failed:", err);
    }

    return NextResponse.json({
      ok: true,
      reply:
        `Thank you, **${name}**! ✅ Your callback request has been received.\n\n` +
        `Our Q-School counsellor will call you on **${phone}** shortly regarding **${topic}**.\n\n` +
        `Need an immediate reply? You can also tap WhatsApp below.`,
      actions: [
        {
          label: "Chat on WhatsApp Now",
          href: `https://wa.me/919944454840?text=${encodeURIComponent(`Hi Q-School, I'm ${name} (${phone}). I requested a callback via Q-Master regarding: ${topic}`)}`,
          external: true,
          variant: "whatsapp",
        },
      ],
    });
  }

  // 2. Q-Master Multilingual AI Support Question Answering
  const message = text(body.message, 600);
  if (!message) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }

  const pagePath = text(body.pagePath, 120);
  const requestedLang = text(body.lang, 12) || "auto";
  let targetLang = detectLanguageFromText(message, requestedLang);

  const history: ChatTurn[] = Array.isArray(body.history)
    ? body.history
        .slice(-8)
        .filter((x: any) => x && (x.sender === "user" || x.sender === "ai") && typeof x.text === "string")
        .map((x: any) => ({ sender: x.sender, text: x.text }))
    : [];

  // Translate non-English user query to English so RAG retrieval matches 100% accurately across all Indian languages
  let searchQuery = message;
  if (targetLang.code !== "en" || /[^\x00-\x7F]/.test(message)) {
    const translatedQuery = await translateText(message, "en", "auto");
    if (translatedQuery) searchQuery = translatedQuery;
  }

  // Build deterministic RAG baseline in English
  const baseline: AgentReply = buildBuiltInReply(searchQuery, pagePath);

  // Always give Gemini/OpenAI the FULL Q-School website knowledge pack so questions in ANY Indian regional
  // language (Tamil, Hindi, Telugu, Kannada, Marathi, Malayalam, etc. — including voice transcripts) are
  // understood natively without relying on English keyword pre-filtering.
  const contextBlock = buildFullWebsiteContext();

  let finalReply = baseline.reply;
  let finalFollowUps = baseline.followUps;
  let finalSuggestCallback = baseline.suggestCallback;
  let badge = targetLang.code === "en" ? baseline.badge : `${baseline.badge} · ${targetLang.nativeLabel}`;

  let usedLlm = false;
  if (contextBlock) {
    const llmText =
      (await tryGeminiLlm(message, history, contextBlock, targetLang, pagePath)) ||
      (await tryOpenAiLlm(message, history, contextBlock, targetLang, pagePath));
    if (llmText) {
      const langTag = llmText.match(/^\s*\[\[LANG:([a-z]{2})\]\]\s*/i);
      if (langTag) {
        targetLang = getLanguageByCode(langTag[1]);
        finalReply = llmText.replace(/^\s*\[\[LANG:[a-z]{2}\]\]\s*/i, "").trim();
      } else {
        finalReply = llmText;
      }
      badge = targetLang.code === "en" ? "Q-Master AI · Live" : `Q-Master AI · ${targetLang.nativeLabel}`;
      if (/callback|arrange a call|agent|counsellor|branch|sorry/i.test(finalReply)) {
        finalSuggestCallback = true;
      }
      usedLlm = true;
    }
  }

  // Translate follow-up chips to the user's regional language when needed
  if (targetLang.code !== "en") {
    if (!usedLlm) {
      const translatedReply = await translateText(finalReply, targetLang.code, "en");
      if (translatedReply) finalReply = translatedReply;
    }
    if (finalFollowUps.length > 0) {
      const joined = finalFollowUps.join(" ||| ");
      const translatedChips = await translateText(joined, targetLang.code, "en");
      if (translatedChips) {
        const split = translatedChips.split(/\s*\|\|\|\s*/).map((s) => s.trim()).filter(Boolean);
        if (split.length === finalFollowUps.length) finalFollowUps = split;
      }
    }
  }

  return NextResponse.json({
    ok: true,
    reply: finalReply,
    badge,
    lang: targetLang.code,
    speechLang: targetLang.speechLang,
    actions: baseline.actions,
    followUps: finalFollowUps,
    suggestCallback: finalSuggestCallback,
    sources: baseline.sources,
  });
}
