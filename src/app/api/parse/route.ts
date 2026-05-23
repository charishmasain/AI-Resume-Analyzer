// ============================================================
// POST /api/parse — Resume File Parser
// Accepts PDF or DOCX via multipart form data.
// Extracts raw text and attempts to split into logical sections.
// ============================================================

import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * Heuristic section splitter.
 * Looks for common resume heading patterns and groups content underneath.
 */
function splitIntoSections(text: string) {
  // Common resume section headings (case-insensitive)
  const headingPatterns = [
    { regex: /\b(summary|profile|objective|about\s*me)\b/i, type: "summary" as const },
    { regex: /\b(experience|work\s*history|employment|professional\s*experience)\b/i, type: "experience" as const },
    { regex: /\b(education|academic|qualifications)\b/i, type: "education" as const },
    { regex: /\b(skills|technical\s*skills|core\s*competencies|technologies)\b/i, type: "skills" as const },
    { regex: /\b(projects|personal\s*projects|key\s*projects)\b/i, type: "projects" as const },
    { regex: /\b(certifications?|licenses?|awards?|achievements?)\b/i, type: "certifications" as const },
  ];

  const lines = text.split("\n");
  const sections: { id: string; title: string; content: string; type: string }[] = [];
  let currentSection: { id: string; title: string; lines: string[]; type: string } | null = null;

  let idCounter = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (currentSection) currentSection.lines.push("");
      continue;
    }

    // Check if this line is a section heading
    // Heuristic: short line (< 60 chars) that matches a known heading pattern
    let matchedType: string | null = null;
    let matchedTitle: string | null = null;

    if (trimmed.length < 60) {
      for (const pattern of headingPatterns) {
        if (pattern.regex.test(trimmed)) {
          matchedType = pattern.type;
          matchedTitle = trimmed.replace(/^[#\-*=]+\s*/, "").replace(/[:\-]+$/, "").trim();
          break;
        }
      }
    }

    if (matchedType && matchedTitle) {
      // Save previous section
      if (currentSection) {
        sections.push({
          id: currentSection.id,
          title: currentSection.title,
          content: currentSection.lines.join("\n").trim(),
          type: currentSection.type,
        });
      }
      idCounter++;
      currentSection = {
        id: `section-${idCounter}`,
        title: matchedTitle,
        lines: [],
        type: matchedType,
      };
    } else {
      if (!currentSection) {
        // Text before any heading — treat as summary
        idCounter++;
        currentSection = {
          id: `section-${idCounter}`,
          title: "Summary",
          lines: [trimmed],
          type: "summary",
        };
      } else {
        currentSection.lines.push(trimmed);
      }
    }
  }

  // Push last section
  if (currentSection) {
    sections.push({
      id: currentSection.id,
      title: currentSection.title,
      content: currentSection.lines.join("\n").trim(),
      type: currentSection.type,
    });
  }

  // If no sections were found, return the entire text as a single section
  if (sections.length === 0) {
    sections.push({
      id: "section-1",
      title: "Resume Content",
      content: text.trim(),
      type: "other",
    });
  }

  return sections;
}

async function extractTextFromImage(buffer: Buffer): Promise<string> {
  // Use tesseract.js for local OCR instead of Groq since Groq Vision models are decommissioned
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng");
  const ret = await worker.recognize(buffer);
  await worker.terminate();
  return ret.data.text.trim();
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let extractedText = "";

    // Determine file type and parse accordingly
    if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
      // Dynamic import to avoid bundling issues
      const pdfParseMod = await import("pdf-parse");
      const pdfParse = pdfParseMod.default || pdfParseMod;
      const pdfData = await pdfParse(buffer);
      extractedText = pdfData.text;
    } else if (
      file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      file.name.endsWith(".docx")
    ) {
      const mammoth = await import("mammoth");
      const result = await mammoth.extractRawText({ buffer });
      extractedText = result.value;
    } else if (
      file.type.startsWith("image/") ||
      /\.(png|jpe?g)$/i.test(file.name)
    ) {
      extractedText = await extractTextFromImage(buffer);
    } else {
      return NextResponse.json(
        { error: "Unsupported file type. Please upload PDF, DOCX, PNG, or JPG." },
        { status: 400 }
      );
    }

    if (!extractedText.trim()) {
      return NextResponse.json(
        { error: "Could not extract text from the file. It may be image-based." },
        { status: 422 }
      );
    }

    const sections = splitIntoSections(extractedText);

    return NextResponse.json({
      fullText: extractedText,
      sections,
      fileName: file.name,
    });
  } catch (error) {
    console.error("Parse error:", error);
    return NextResponse.json(
      { error: "Failed to parse the resume file." },
      { status: 500 }
    );
  }
}
