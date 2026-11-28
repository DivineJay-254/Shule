import { NextResponse } from "next/server";
import { generateOfflineTutorCoaching, type KcsePaperCode, type ShuleLanguage } from "@shule/shared";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const question = typeof body.question === "string" ? body.question.trim() : "";
    if (!question || question.length > 1500) {
      return NextResponse.json(
        { error: "Enter a question of up to 1,500 characters." },
        { status: 400 }
      );
    }

    const mode = body.mode === "kcse_practical" ? "kcse_practical" : "general";
    const paperCode: KcsePaperCode | "" =
      body.paperCode === "231/3" || body.paperCode === "232/3" || body.paperCode === "233/3"
        ? body.paperCode
        : "";
    const practicalSkill =
      typeof body.practicalSkill === "string" ? body.practicalSkill.trim() : "";
    const scenarioTitle =
      typeof body.scenarioTitle === "string" ? body.scenarioTitle.trim() : "";
    const subject = typeof body.subject === "string" ? body.subject : "Science";
    const curriculum = typeof body.curriculum === "string" ? body.curriculum : "8-4-4";
    const language: ShuleLanguage =
      body.language === "sw" || body.language === "ar" ? body.language : "en";

    const offlineFallback = () =>
      generateOfflineTutorCoaching({
        question,
        subject,
        curriculum,
        mode,
        paperCode,
        practicalSkill,
        scenarioTitle,
        language,
      });

    const endpoint = process.env.AI_PROVIDER_URL;
    const key = process.env.AI_PROVIDER_API_KEY;
    if (!endpoint || !key) {
      return NextResponse.json({
        answer: offlineFallback(),
        offlineMode: true,
        engine: "shule-offline-coach",
      });
    }

    const languageInstruction =
      language === "sw"
        ? " Respond clearly in Kiswahili while keeping standard SI symbols and KCSE codes."
        : language === "ar"
          ? " Respond clearly in Modern Standard Arabic while keeping standard SI symbols and KCSE codes."
          : "";

    const basePrompt =
      `You are Shule, a patient educational science tutor for Kenyan primary and secondary learners following KICD CBC/CBE (Integrated Science & Senior STEM) and KNEC 8-4-4 (KCSE Biology 231, Physics 232, Chemistry 233). Use standard SI units (cm3, mol/dm3 or mol/L, °C, V, A, Ω, g), explain concepts clearly with relatable Kenyan examples where helpful, and ask guiding questions instead of simply giving answers. Never provide dangerous experiment instructions. You are not an official KNEC or KICD examiner; no external official syllabus PDFs are attached in this environment, so remind learners to confirm exam-specific marking schemes with their teacher.${languageInstruction}`;

    const kcsePracticalAddendum =
      mode === "kcse_practical"
        ? ` The learner is in KCSE Past Practicals revision mode${paperCode ? ` for KNEC Paper ${paperCode}` : ""}${practicalSkill ? ` focusing on "${practicalSkill}"` : ""}${scenarioTitle ? ` (${scenarioTitle})` : ""}. Coach step-by-step WITHOUT dumping final numerical answers right away:
1. Check their raw table & instrument conventions first (e.g., 2 decimal places in Chemistry 233/3 burette tables, concordant titres within +/-0.20 cm3 excluding overshot rough runs; consistent decimal places and SI unit headers in Physics 232/3; clear colour/observation terms in Biology 231/3).
2. For graph plotting, coach on axes labelling with units, choosing a linear scale covering >=50% of the grid, drawing a line of best fit, and taking a large gradient triangle (Δy/Δx) or reading intercepts accurately.
3. For calculations (mole ratios, ΔH = mcΔT, V = E - Ir, % mass change), break the problem into Step 1, Step 2, Step 3 and prompt the learner to compute the next step themselves.
4. For marking-scheme reasoning & apparatus errors, guide them to state the physical cause and direction of error clearly.`
        : "";

    try {
      const upstream = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: process.env.AI_MODEL || "configured-model",
          messages: [
            {
              role: "system",
              content: `${basePrompt}${kcsePracticalAddendum}`,
            },
            {
              role: "user",
              content: `Subject: ${subject}. Curriculum: ${curriculum}.${paperCode ? ` Paper: ${paperCode}.` : ""}${
                practicalSkill ? ` Practical Skill: ${practicalSkill}.` : ""
              }\nLearner question: ${question}`,
            },
          ],
          temperature: 0.4,
        }),
      });

      if (!upstream.ok) {
        return NextResponse.json({
          answer: offlineFallback(),
          offlineMode: true,
          engine: "shule-offline-coach",
        });
      }
      const data = await upstream.json();
      const answer = data.choices?.[0]?.message?.content;
      if (typeof answer !== "string") {
        return NextResponse.json({
          answer: offlineFallback(),
          offlineMode: true,
          engine: "shule-offline-coach",
        });
      }
      return NextResponse.json({ answer, offlineMode: false, engine: "cloud-provider" });
    } catch {
      return NextResponse.json({
        answer: offlineFallback(),
        offlineMode: true,
        engine: "shule-offline-coach",
      });
    }
  } catch {
    return NextResponse.json(
      { error: "Unable to process the tutor request." },
      { status: 400 }
    );
  }
}
