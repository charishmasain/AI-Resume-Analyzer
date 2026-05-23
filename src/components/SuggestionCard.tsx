"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, ArrowRight, Lightbulb } from "lucide-react";
import { getSeverityColor, getSuggestionTypeLabel } from "@/lib/utils";
import type { Suggestion } from "@/lib/types";

/**
 * Expandable card showing a single AI suggestion with before/after comparison.
 */
export default function SuggestionCard({
  suggestion,
  onApply,
}: {
  suggestion: Suggestion;
  onApply?: (suggestion: Suggestion) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`overflow-hidden rounded-xl border ${getSeverityColor(suggestion.severity)} backdrop-blur-sm`}
    >
      {/* Header row — always visible */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Lightbulb className="h-4 w-4 shrink-0" />
          <div className="min-w-0">
            <span className="block text-xs font-semibold uppercase tracking-wide opacity-70">
              {getSuggestionTypeLabel(suggestion.type)}
            </span>
            <p className="truncate text-sm text-zinc-200">{suggestion.explanation}</p>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 shrink-0 opacity-60" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 opacity-60" />
        )}
      </button>

      {/* Expandable body — Before vs After */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="border-t border-white/5"
          >
            <div className="space-y-3 px-4 py-4">
              {/* Before */}
              <div>
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-widest text-red-400">
                  Before
                </span>
                <p className="rounded-lg bg-red-500/5 px-3 py-2 text-sm leading-relaxed text-zinc-400 line-through decoration-red-500/40">
                  {suggestion.original}
                </p>
              </div>

              {/* Arrow */}
              <div className="flex justify-center">
                <ArrowRight className="h-4 w-4 text-zinc-600 rotate-90" />
              </div>

              {/* After */}
              <div>
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                  After
                </span>
                <p className="rounded-lg bg-emerald-500/5 px-3 py-2 text-sm leading-relaxed text-zinc-200">
                  {suggestion.improved}
                </p>
              </div>

              {/* Apply button */}
              {onApply && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onApply(suggestion)}
                  className="w-full rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-violet-500/20 transition-shadow hover:shadow-violet-500/30"
                >
                  Apply Suggestion
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
