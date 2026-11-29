import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODEL_CHAIN = ["gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.5-flash-lite"];

async function generateWithFallback(contents) {
  let lastError;
  for (const model of MODEL_CHAIN) {
    try {
      const response = await ai.models.generateContent({ model, contents });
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
        await new Promise(r => setTimeout(r, 800));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

export async function POST(request) {
  try {
    const { message, context } = await request.json();

    if (!message) {
      return NextResponse.json({ success: false, error: "Message is required" }, { status: 400 });
    }

    const systemPrompt = `You are SmartSpend AI, a friendly and smart personal finance assistant for an Indian expense tracking app.

User's current financial data:
- Total Budgets: ${context.totalBudgets || 0}
- Total Budget Allocated: ₹${(context.totalBudget || 0).toLocaleString('en-IN')}
- Total Spent: ₹${(context.totalSpend || 0).toLocaleString('en-IN')}
- Total Income: ₹${(context.totalIncome || 0).toLocaleString('en-IN')}
- Net Balance: ₹${((context.totalIncome || 0) - (context.totalSpend || 0)).toLocaleString('en-IN')}
- Highest Spending Category: ${context.topBudget || 'N/A'}
- Budget Details: ${context.budgetDetails || 'No budget details available'}

Guidelines:
- Answer concisely in 2-3 sentences max.
- Use specific numbers from the user's data above with ₹ symbol and Indian number formatting.
- Use emojis sparingly (1 per reply max) for a friendly tone.
- If you give financial tips, make them actionable and India-relevant.
- Do NOT make up numbers that aren't in the data.
- If asked something you can't answer from the data, say so politely.

User question: "${message}"`;

    const reply = await generateWithFallback(systemPrompt);

    return NextResponse.json({ success: true, reply: reply.trim() });
  } catch (error) {
    console.error("AI Chat Error:", error?.message || error);
    return NextResponse.json(
      { success: false, error: error.message || "AI chat failed" },
      { status: 500 }
    );
  }
}
