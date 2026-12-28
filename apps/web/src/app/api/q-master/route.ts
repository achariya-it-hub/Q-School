/**
 * Q-Master AI Support Agent API (server-only).
 *   POST { message, history?, pagePath? } -> Hybrid RAG + optional Gemini/OpenAI LLM grounded in all Q-School website & landing page data.
 *   POST { action: "callback", name, phone, topic?, centre?, pagePath? } -> Saves lead directly into ERP CRM.
 */
import { NextResponse } from "next/server";
import { clientIp, rateLimited } from "@/lib/rate-limit";
import { ingestLead } from "@/lib/crm/store";
import { buildBuiltInReply, retrieveKnowledge, type AgentReply } from "@/lib/q-master/knowledge";

export const dynamic = "force-dynamic";

interface ChatTurn {
  sender: "user" | "ai";
  text: string;
}

const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

async function tryGeminiLlm(
  message: string,
  history: ChatTurn[],
  contextBlock: string,
  pagePath?: string,
): Promise<string | null> {
  const apiKey = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_AI_API_KEY ||
    process.env.NEXT_PUBLIC_GEMINI_API_KEY ||
    ""
  ).trim();
  if (!apiKey) return null;

  const systemInstruction =
    "You are Q-Master, Q-School's official 24/7 AI Support Agent (better, warmer, and more accurate than Haptik).\n" +
    "STRICT RULES:\n" +
    "1. Answer ONLY using the verified Q-School Website & Landing Page Knowledge provided below.\n" +
    "2. Never invent prices, dates, addresses, or medical claims. Never share program fee amounts or breakups — if asked about fees, politely ask them to contact their respective Q-School branch (or +91 99444 54840).\n" +
    "3. For Q-Minds for Adults, always clarify that ₹9 covers the 15-minute clarity call only (not the workshop fee) and that it is a personal development programme, not a medical treatment.\n" +
    "4. Keep answers clear, well-structured with short bullet points and **bold** highlights, and concise (under 180 words unless detailed comparison is requested).\n" +
    "5. If the user asks something outside Q-School's website knowledge, politely guide them to WhatsApp +91 99444 54840 or info@theqschool.com.\n" +
    (pagePath ? `User is currently viewing page: ${pagePath}\n` : "") +
    `\nVERIFIED Q-SCHOOL WEBSITE KNOWLEDGE:\n${contextBlock}`;

  const recent = history.slice(-6).map((t) => ({
    role: t.sender === "user" ? "user" : "model",
    parts: [{ text: t.text.slice(0, 800) }],
  }));

  const models = ["gemini-2.0-flash", "gemini-1.5-flash"];
  for (const model of models) {
    try {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(10_000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: [...recent, { role: "user", parts: [{ text: message }] }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 450 },
          }),
        },
      );
      if (!r.ok) continue;
      const j = await r.json();
      const out = j?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (typeof out === "string" && out.trim()) return out.trim();
    } catch {
      // try next model or fall back to built-in RAG engine
    }
  }
  return null;
}

async function tryOpenAiLlm(
  message: string,
  history: ChatTurn[],
  contextBlock: string,
  pagePath?: string,
): Promise<string | null> {
  const apiKey = (process.env.OPENAI_API_KEY || "").trim();
  if (!apiKey) return null;

  const systemPrompt =
    "You are Q-Master, Q-School's official 24/7 AI Support Agent. Answer ONLY using the verified Q-School Website Knowledge below. " +
    "Be warm, concise, and structured with **bold** highlights and bullet points. Never invent prices, dates, or medical claims. " +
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
        max_tokens: 450,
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

  // 2. Q-Master AI Support Question Answering
  const message = text(body.message, 600);
  if (!message) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }

  const pagePath = text(body.pagePath, 120);
  const history: ChatTurn[] = Array.isArray(body.history)
    ? body.history
        .slice(-8)
        .filter((x: any) => x && (x.sender === "user" || x.sender === "ai") && typeof x.text === "string")
        .map((x: any) => ({ sender: x.sender, text: x.text }))
    : [];

  // Build deterministic RAG baseline (provides verified actions, follow-ups, sources, and instant fallback)
  const baseline: AgentReply = buildBuiltInReply(message, pagePath);

  // Retrieve top 4 website knowledge chunks to ground any live LLM call
  const retrieved = retrieveKnowledge(message, 4);
  const contextBlock = retrieved
    .map((r, i) => `[${i + 1}] ${r.doc.title} (${r.doc.category})\n${r.doc.content}`)
    .join("\n\n---\n\n");

  let finalReply = baseline.reply;
  let badge = baseline.badge;

  if (contextBlock) {
    const llmText =
      (await tryGeminiLlm(message, history, contextBlock, pagePath)) ||
      (await tryOpenAiLlm(message, history, contextBlock, pagePath));
    if (llmText) {
      finalReply = llmText;
      badge = "Q-Master AI · Live";
    }
  }

  return NextResponse.json({
    ok: true,
    reply: finalReply,
    badge,
    actions: baseline.actions,
    followUps: baseline.followUps,
    suggestCallback: baseline.suggestCallback,
    sources: baseline.sources,
  });
}
