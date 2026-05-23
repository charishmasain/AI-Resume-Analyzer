// ============================================================
// ResumeAI - Utility Functions
// ============================================================

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind CSS classes without conflicts */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Generate a unique ID for sections/suggestions */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 12);
}

/** Get severity color class */
export function getSeverityColor(severity: "low" | "medium" | "high"): string {
  switch (severity) {
    case "high":
      return "text-red-400 bg-red-500/10 border-red-500/30";
    case "medium":
      return "text-amber-400 bg-amber-500/10 border-amber-500/30";
    case "low":
      return "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
  }
}

/** Get suggestion type label */
export function getSuggestionTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    grammar: "Grammar & Spelling",
    weak_bullet: "Weak Bullet Point",
    missing_keyword: "Missing Keyword",
    structure: "Structure Issue",
    quantification: "Add Metrics",
    action_verb: "Action Verb",
  };
  return labels[type] ?? type;
}

/** Get score color class based on score value */
export function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-400";
  if (score >= 60) return "text-amber-400";
  return "text-red-400";
}

/** Get score ring gradient based on score value */
export function getScoreGradient(score: number): string {
  if (score >= 80) return "from-emerald-500 to-emerald-300";
  if (score >= 60) return "from-amber-500 to-amber-300";
  return "from-red-500 to-red-300";
}
