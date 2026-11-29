import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODEL_CHAIN = ["gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.5-flash-lite"];

async function generateWithFallback(contents) {
  let lastError;
  for (const model of MODEL_CHAIN) {
    try {
      const response = await ai.models.generateContent({ model, contents });
      // response.text throws if the response itself is an error payload
      const text = response.text;
      if (typeof text !== 'string') throw new Error("Empty response");
      return text;
    } catch (err) {
      const msg = err?.message || String(err);
      const is503 = msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('high demand');
      const is404 = msg.includes('404') || msg.includes('no longer available') || msg.includes('NOT_FOUND');
      console.warn(`Model ${model} failed: ${msg}`);
      lastError = err;
      if (is503 || is404) {
        // Try next model after short delay
        await new Promise(r => setTimeout(r, 800));
        continue;
      }
      // Non-retryable error — stop immediately
      throw err;
    }
  }
  throw lastError;
}

export async function POST(request) {
  try {
    const { prompt, budgetList } = await request.json();

    if (!prompt) {
      return NextResponse.json({ success: false, error: "Prompt is required" }, { status: 400 });
    }

    const categoryNames = budgetList && budgetList.length > 0
      ? budgetList.map(b => b.name).join(', ')
      : 'General';

    const systemPrompt = `You are a smart expense parser for an Indian expense tracker app called SmartSpend.

Extract expense details from the user's natural language text and return ONLY valid JSON (no markdown, no explanation).

Available budget categories: ${categoryNames}

Rules:
- "name": A short descriptive expense name (2-4 words max). Capitalize first letter.
- "amount": A positive number (no currency symbol). Default to 0 if unclear.
- "paymentMethod": One of exactly: "UPI", "Cash", "Credit Card", "Debit Card", "Net Banking". Default to "UPI".
- "budgetCategory": Match the closest available category from the list. If none match, use the first one.

User text: "${prompt}"

Return ONLY this JSON (no markdown fences, no extra text):
{"name":"...","amount":0,"paymentMethod":"UPI","budgetCategory":"..."}`;

    let text = await generateWithFallback(systemPrompt);

    // Strip markdown fences if present
    text = text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();

    const parsed = JSON.parse(text);

    if (!parsed.name || parsed.amount === undefined) {
      throw new Error("Invalid AI response structure");
    }

    return NextResponse.json({ success: true, data: parsed });
  } catch (error) {
    console.error("AI Parse Expense Error:", error?.message || error);
    return NextResponse.json(
      { success: false, error: error.message || "AI parsing failed" },
      { status: 500 }
    );
  }
}
