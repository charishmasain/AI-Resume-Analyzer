// ============================================================
// POST /api/analyze — AI Resume Analysis via Groq
// Accepts parsed resume text, returns a structured analysis
// with score, suggestions, strengths, weaknesses, and keywords.
// ============================================================

import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

/**
 * Build the system prompt that instructs the AI to return
 * a structured JSON analysis of the resume.
 */
function buildAnalysisPrompt(resumeText: string): string {
  return `You are an expert resume reviewer and ATS optimization specialist. Analyze the following resume text and return a JSON object with EXACTLY this structure (no markdown, no code fences, just raw JSON):

{
  "score": <number 0-100>,
  "summary": "<one sentence overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>", ...],
  "weaknesses": ["<weakness 1>", "<weakness 2>", ...],
  "missingKeywords": ["<keyword1>", "<keyword2>", ...],
  "suggestions": [
    {
      "id": "<unique-id>",
      "sectionId": "section-<number matching the section>",
      "type": "<one of: grammar, weak_bullet, missing_keyword, structure, quantification, action_verb>",
      "severity": "<one of: low, medium, high>",
      "original": "<exact original text from resume>",
      "improved": "<your improved version>",
      "explanation": "<brief explanation of why this change helps>"
    }
  ]
}

Evaluation criteria:
1. Grammar & spelling issues
2. Weak bullet points that lack impact or action verbs
3. Missing industry keywords for ATS optimization
4. Structure & formatting problems
5. Lack of measurable achievements or quantification
6. Passive voice or vague language

Provide 5-10 actionable suggestions. Use strong action verbs in improvements.
Score interpretation: 90-100 = Excellent, 70-89 = Good, 50-69 = Needs Work, below 50 = Major Revision Needed.

RESUME TEXT:
${resumeText}`;
}

export async function POST(req: NextRequest) {
  try {
    const { resumeText } = await req.json();

    if (!resumeText || typeof resumeText !== "string") {
      return NextResponse.json({ error: "Missing resume text" }, { status: 400 });
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is not configured. Please set it in your .env.local file." },
        { status: 500 }
      );
    }

    // Call Groq API (OpenAI-compatible endpoint)
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: "You are a professional resume analyst. You MUST respond with valid JSON only. No markdown, no explanations, no code fences.",
          },
          {
            role: "user",
            content: buildAnalysisPrompt(resumeText),
          },
        ],
        temperature: 0.3,
        max_tokens: 4000,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Groq API error:", errText);
      return NextResponse.json(
        { error: "AI analysis failed. Please check your API key." },
        { status: 502 }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content?.trim();

    if (!content) {
      return NextResponse.json({ error: "Empty AI response" }, { status: 502 });
    }

    // Parse the JSON response from the AI
    // Strip any accidental markdown code fences
    const cleanedContent = content
      .replace(/^```json?\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

    const analysis = JSON.parse(cleanedContent);

    return NextResponse.json(analysis);
  } catch (error) {
    console.error("Analyze error:", error);
    return NextResponse.json(
      { error: "Failed to analyze the resume." },
      { status: 500 }
    );
  }
}
