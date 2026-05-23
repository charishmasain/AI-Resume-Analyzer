// ============================================================
// POST /api/match — Job Description Matcher via Groq
// Compares resume text against a job description and returns
// match percentage, matched/missing keywords, and suggestions.
// ============================================================

import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

function buildMatchPrompt(resumeText: string, jobDescription: string): string {
  return `You are an expert recruiter and ATS specialist. Compare the following resume against the job description and return a JSON object with EXACTLY this structure (no markdown, no code fences, just raw JSON):

{
  "matchPercentage": <number 0-100>,
  "matchedKeywords": ["<keyword1>", "<keyword2>", ...],
  "missingKeywords": ["<keyword1>", "<keyword2>", ...],
  "suggestedAdditions": [
    "<specific actionable suggestion for improving match>",
    ...
  ]
}

Guidelines:
- Extract important technical skills, tools, qualifications, and soft skills from the job description
- Compare them against what's in the resume
- matchPercentage should reflect how well the resume covers the JD requirements
- suggestedAdditions should be specific, actionable sentences the candidate can add to their resume
- Provide 3-6 suggested additions

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}`;
}

export async function POST(req: NextRequest) {
  try {
    const { resumeText, jobDescription } = await req.json();

    if (!resumeText || !jobDescription) {
      return NextResponse.json(
        { error: "Both resumeText and jobDescription are required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is not configured." },
        { status: 500 }
      );
    }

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
            content: "You are a professional recruiter. Respond with valid JSON only. No markdown, no explanations, no code fences.",
          },
          {
            role: "user",
            content: buildMatchPrompt(resumeText, jobDescription),
          },
        ],
        temperature: 0.3,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Groq API error:", errText);
      return NextResponse.json(
        { error: "AI matching failed." },
        { status: 502 }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content?.trim();

    if (!content) {
      return NextResponse.json({ error: "Empty AI response" }, { status: 502 });
    }

    const cleanedContent = content
      .replace(/^```json?\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

    const matchResult = JSON.parse(cleanedContent);

    return NextResponse.json(matchResult);
  } catch (error) {
    console.error("Match error:", error);
    return NextResponse.json(
      { error: "Failed to match resume with job description." },
      { status: 500 }
    );
  }
}
