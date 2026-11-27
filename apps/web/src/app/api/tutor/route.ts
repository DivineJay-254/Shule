import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const question = typeof body.question === "string" ? body.question.trim() : "";
    if (!question || question.length > 1500) {
      return NextResponse.json({ error: "Enter a question of up to 1,500 characters." }, { status: 400 });
    }
    const endpoint = process.env.AI_PROVIDER_URL;
    const key = process.env.AI_PROVIDER_API_KEY;
    if (!endpoint || !key) {
      return NextResponse.json({ error: "The AI tutor is not connected yet. Configure the server-side AI provider settings." }, { status: 503 });
    }
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.AI_MODEL || "configured-model",
        messages: [
          { role: "system", content: "You are Shule, a patient educational tutor for school learners. Explain concepts clearly and age-appropriately. Ask guiding questions instead of simply giving answers. Do not provide dangerous experiment instructions. If uncertain or if a question needs curriculum-specific confirmation, say so. You are not an official examiner. No approved curriculum documents are connected in this MVP, so do not claim that your answer is officially curriculum-verified." },
          { role: "user", content: `Subject: ${String(body.subject || "General")}. Curriculum: ${String(body.curriculum || "Not specified")}.\nLearner question: ${question}` }
        ],
        temperature: 0.4
      })
    });
    if (!upstream.ok) return NextResponse.json({ error: "The tutor provider could not answer right now." }, { status: 502 });
    const data = await upstream.json();
    const answer = data.choices?.[0]?.message?.content;
    if (typeof answer !== "string") return NextResponse.json({ error: "The tutor returned an unexpected response." }, { status: 502 });
    return NextResponse.json({ answer });
  } catch {
    return NextResponse.json({ error: "Unable to process the tutor request." }, { status: 400 });
  }
}
