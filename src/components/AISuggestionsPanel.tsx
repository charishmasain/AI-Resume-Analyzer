"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  CheckCircle2,
  AlertTriangle,
  Target,
  Zap,
  Download,
  Briefcase,
  Loader2,
} from "lucide-react";
import { useResumeStore } from "@/lib/store";
import ScoreRing from "./ScoreRing";
import SuggestionCard from "./SuggestionCard";
import JobMatcher from "./JobMatcher";
import type { Suggestion, ToneOption, RoleTarget } from "@/lib/types";

/**
 * Right-pane AI suggestions panel.
 * Shows score, strengths, weaknesses, improvement suggestions,
 * tone/role selectors, job matching, and PDF export.
 */
export default function AISuggestionsPanel() {
  const {
    analysis,
    editedSections,
    updateSection,
    tone,
    setTone,
    roleTarget,
    setRoleTarget,
  } = useResumeStore();

  const [activeTab, setActiveTab] = useState<"suggestions" | "job_match">("suggestions");

  if (!analysis) return null;

  // Apply a suggestion by replacing the original text in the matching section
  const handleApply = (suggestion: Suggestion) => {
    const section = editedSections.find((s) => s.id === suggestion.sectionId);
    if (!section) return;
    const updated = section.content.replace(suggestion.original, suggestion.improved);
    updateSection(section.id, updated);
  };

  // Export the resume as a formatted PDF using browser print
  const handleExport = () => {
    const content = editedSections
      .map((s) => `<h2 style="color:#8b5cf6;margin-top:24px;font-size:16px;">${s.title}</h2><div style="white-space:pre-wrap;font-size:13px;line-height:1.7;color:#333;">${s.content}</div>`)
      .join("");

    const html = `<!DOCTYPE html><html><head><title>ResumeAI Export</title><style>body{font-family:system-ui,sans-serif;max-width:700px;margin:40px auto;padding:0 24px;color:#222;}h2{border-bottom:1px solid #e5e7eb;padding-bottom:6px;}</style></head><body>${content}</body></html>`;

    const win = window.open("", "_blank");
    if (win) {
      win.document.write(html);
      win.document.close();
      setTimeout(() => win.print(), 500);
    }
  };

  const toneOptions: { value: ToneOption; label: string; icon: string }[] = [
    { value: "formal", label: "Formal", icon: "🎩" },
    { value: "impactful", label: "Impactful", icon: "⚡" },
    { value: "concise", label: "Concise", icon: "✂️" },
  ];

  const roleOptions: { value: RoleTarget; label: string }[] = [
    { value: "general", label: "General" },
    { value: "software_engineer", label: "Software Eng" },
    { value: "data_scientist", label: "Data Science" },
    { value: "product_manager", label: "Product Mgr" },
    { value: "marketing", label: "Marketing" },
    { value: "design", label: "Design" },
  ];

  return (
    <div className="flex h-full flex-col">
      {/* Panel header */}
      <div className="flex items-center gap-3 border-b border-zinc-800 px-5 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-fuchsia-500/10">
          <Brain className="h-4 w-4 text-fuchsia-400" />
        </div>
        <h2 className="text-sm font-semibold text-white">AI Insights</h2>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleExport}
          className="ml-auto flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-medium text-white shadow-lg shadow-violet-500/20"
        >
          <Download className="h-3.5 w-3.5" />
          Export PDF
        </motion.button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Score */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6"
        >
          <ScoreRing score={analysis.score} />
          <p className="mt-3 text-center text-sm text-zinc-400">{analysis.summary}</p>
        </motion.div>

        {/* Strengths & Weaknesses */}
        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
          {/* Strengths */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4"
          >
            <div className="mb-2 flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-wide">Strengths</span>
            </div>
            <ul className="space-y-1">
              {analysis.strengths.map((s, i) => (
                <li key={i} className="text-xs text-zinc-400 leading-relaxed">
                  • {s}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Weaknesses */}
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4"
          >
            <div className="mb-2 flex items-center gap-2 text-amber-400">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-wide">Weaknesses</span>
            </div>
            <ul className="space-y-1">
              {analysis.weaknesses.map((w, i) => (
                <li key={i} className="text-xs text-zinc-400 leading-relaxed">
                  • {w}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Tone & Role selectors */}
        <div className="space-y-3">
          <div>
            <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
              Tone
            </span>
            <div className="flex gap-2">
              {toneOptions.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTone(t.value)}
                  className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-all ${
                    tone === t.value
                      ? "border-violet-500/50 bg-violet-500/10 text-violet-300"
                      : "border-zinc-800 bg-zinc-900/50 text-zinc-500 hover:border-zinc-700 hover:text-zinc-400"
                  }`}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
              Optimize for Role
            </span>
            <div className="flex flex-wrap gap-2">
              {roleOptions.map((r) => (
                <button
                  key={r.value}
                  onClick={() => setRoleTarget(r.value)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                    roleTarget === r.value
                      ? "border-violet-500/50 bg-violet-500/10 text-violet-300"
                      : "border-zinc-800 bg-zinc-900/50 text-zinc-500 hover:border-zinc-700 hover:text-zinc-400"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs: Suggestions | Job Match */}
        <div className="flex gap-1 rounded-xl border border-zinc-800 bg-zinc-900/50 p-1">
          <button
            onClick={() => setActiveTab("suggestions")}
            className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-all ${
              activeTab === "suggestions"
                ? "bg-violet-600 text-white shadow-lg shadow-violet-500/20"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <Zap className="mr-1 inline h-3.5 w-3.5" />
            Suggestions ({analysis.suggestions.length})
          </button>
          <button
            onClick={() => setActiveTab("job_match")}
            className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-all ${
              activeTab === "job_match"
                ? "bg-violet-600 text-white shadow-lg shadow-violet-500/20"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <Briefcase className="mr-1 inline h-3.5 w-3.5" />
            Job Match
          </button>
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          {activeTab === "suggestions" ? (
            <motion.div
              key="suggestions"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3"
            >
              {analysis.suggestions.length === 0 ? (
                <p className="text-center text-sm text-zinc-500">
                  No suggestions — your resume looks great! 🎉
                </p>
              ) : (
                analysis.suggestions.map((s) => (
                  <SuggestionCard
                    key={s.id}
                    suggestion={s}
                    onApply={handleApply}
                  />
                ))
              )}
            </motion.div>
          ) : (
            <motion.div
              key="job_match"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <JobMatcher />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Missing keywords */}
        {analysis.missingKeywords.length > 0 && activeTab === "suggestions" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4"
          >
            <div className="mb-2 flex items-center gap-2 text-zinc-400">
              <Target className="h-4 w-4 text-violet-400" />
              <span className="text-xs font-semibold uppercase tracking-wide">
                Missing Keywords
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {analysis.missingKeywords.map((kw, i) => (
                <span
                  key={i}
                  className="rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs text-violet-300"
                >
                  {kw}
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
