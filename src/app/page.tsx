"use client";

import { useResumeStore } from "@/lib/store";
import Header from "@/components/Header";
import FileUploader from "@/components/FileUploader";
import ResumeEditor from "@/components/ResumeEditor";
import AISuggestionsPanel from "@/components/AISuggestionsPanel";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Main application page.
 * Shows the file uploader when no resume is loaded,
 * and the split-pane editor + AI panel once a resume is parsed.
 */
export default function Home() {
  const { parsedResume, analysis } = useResumeStore();
  const showDashboard = parsedResume !== null;

  return (
    <div className="flex min-h-screen flex-col bg-[#09090b]">
      <Header />

      {/* Background gradient orbs for visual flair */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-violet-600/10 blur-[120px]" />
        <div className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-fuchsia-600/10 blur-[120px]" />
      </div>

      <main className="relative z-10 flex flex-1 flex-col">
        <AnimatePresence mode="wait">
          {!showDashboard ? (
            // ── Upload View ──
            <motion.div
              key="uploader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
            >
              <FileUploader />
            </motion.div>
          ) : (
            // ── Dashboard View (Split Pane) ──
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-1 flex-col lg:flex-row"
            >
              {/* Left: Resume Editor */}
              <div className="flex-1 border-r border-zinc-800/50 lg:max-w-[55%]">
                <ResumeEditor />
              </div>

              {/* Right: AI Suggestions Panel */}
              <div className="flex-1 lg:max-w-[45%]">
                {analysis ? (
                  <AISuggestionsPanel />
                ) : (
                  <div className="flex h-full items-center justify-center p-10">
                    <div className="flex flex-col items-center gap-4 text-center">
                      <div className="h-10 w-10 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
                      <p className="text-sm text-zinc-500">
                        AI is analyzing your resume...
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
