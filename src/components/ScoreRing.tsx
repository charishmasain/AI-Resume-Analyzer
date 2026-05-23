"use client";

import { motion } from "framer-motion";
import { getScoreColor, getScoreGradient } from "@/lib/utils";

/**
 * Animated circular score ring that displays the resume score (0-100).
 * The ring fills up with a gradient matching the score quality.
 */
export default function ScoreRing({ score }: { score: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg width="140" height="140" className="-rotate-90">
        {/* Background ring */}
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-zinc-800"
        />
        {/* Score ring */}
        <motion.circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          stroke="url(#scoreGrad)"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
        />
        <defs>
          <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={score >= 80 ? "#10b981" : score >= 60 ? "#f59e0b" : "#ef4444"} />
            <stop offset="100%" stopColor={score >= 80 ? "#34d399" : score >= 60 ? "#fbbf24" : "#f87171"} />
          </linearGradient>
        </defs>
      </svg>
      {/* Score number */}
      <motion.div
        className="absolute flex flex-col items-center"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.8 }}
      >
        <span className={`text-4xl font-extrabold ${getScoreColor(score)}`}>{score}</span>
        <span className="text-xs font-medium text-zinc-500">/ 100</span>
      </motion.div>
    </div>
  );
}
