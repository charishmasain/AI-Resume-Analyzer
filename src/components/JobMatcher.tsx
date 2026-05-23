"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Briefcase, Loader2, Target, Plus, CheckCircle2 } from "lucide-react";
import { useResumeStore } from "@/lib/store";

/**
 * Job description matcher.
 * User pastes a JD, and we compare it against the resume to find
 * match percentage, missing/matched keywords, and suggested additions.
 */
export default function JobMatcher() {
  const {
    jobDescription,
    setJobDescription,
    jobMatch,
    setJobMatch,
    isMatching,
    setIsMatching,
    editedSections,
  } = useResumeStore();

  const handleMatch = async () => {
    if (!jobDescription.trim()) return;

    setIsMatching(true);
    try {
      const resumeText = editedSections.map((s) => s.content).join("\n\n");
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, jobDescription }),
      });

      if (!res.ok) throw new Error("Match failed");

      const data = await res.json();
      setJobMatch(data);
    } catch (err) {
      console.error("Job match error:", err);
    } finally {
      setIsMatching(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* JD Input */}
      <div>
        <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
          Paste Job Description
        </label>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the target job description here to see how well your resume matches..."
          rows={5}
          className="w-full resize-none rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-sm text-zinc-300 placeholder-zinc-600 outline-none transition-colors focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20"
        />
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleMatch}
        disabled={isMatching || !jobDescription.trim()}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-violet-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isMatching ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Matching...
          </>
        ) : (
          <>
            <Briefcase className="h-4 w-4" />
            Analyze Match
          </>
        )}
      </motion.button>

      {/* Match Results */}
      {jobMatch && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Match percentage */}
          <div className="flex flex-col items-center rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
            <motion.span
              className={`text-5xl font-extrabold ${
                jobMatch.matchPercentage >= 70
                  ? "text-emerald-400"
                  : jobMatch.matchPercentage >= 50
                  ? "text-amber-400"
                  : "text-red-400"
              }`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              {jobMatch.matchPercentage}%
            </motion.span>
            <span className="mt-1 text-xs text-zinc-500">JD Match Score</span>
          </div>

          {/* Matched keywords */}
          {jobMatch.matchedKeywords.length > 0 && (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
              <div className="mb-2 flex items-center gap-2 text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">
                  Matched Keywords
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {jobMatch.matchedKeywords.map((kw, i) => (
                  <span
                    key={i}
                    className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Missing keywords */}
          {jobMatch.missingKeywords.length > 0 && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
              <div className="mb-2 flex items-center gap-2 text-red-400">
                <Target className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">
                  Missing Keywords
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {jobMatch.missingKeywords.map((kw, i) => (
                  <span
                    key={i}
                    className="rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-xs text-red-300"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Suggested additions */}
          {jobMatch.suggestedAdditions.length > 0 && (
            <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">
              <div className="mb-2 flex items-center gap-2 text-violet-400">
                <Plus className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">
                  Suggested Additions
                </span>
              </div>
              <ul className="space-y-1.5">
                {jobMatch.suggestedAdditions.map((a, i) => (
                  <li key={i} className="text-xs leading-relaxed text-zinc-400">
                    → {a}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
