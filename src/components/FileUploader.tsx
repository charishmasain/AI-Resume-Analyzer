"use client";

import { useCallback, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Loader2 } from "lucide-react";
import { useResumeStore } from "@/lib/store";

/**
 * Drag-and-drop file upload zone with visual feedback.
 * Accepts PDF and DOCX files, sends them to /api/parse,
 * then triggers AI analysis via /api/analyze.
 */
export default function FileUploader() {
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    setUploadedFile,
    setParsedResume,
    setAnalysis,
    setIsParsing,
    setIsAnalyzing,
    isParsing,
    isAnalyzing,
  } = useResumeStore();

  const handleFile = useCallback(
    async (file: File) => {
      setErrorMsg("");

      // Validate by extension (more reliable than MIME type)
      const name = file.name.toLowerCase();
      const validExtensions = [".pdf", ".docx", ".png", ".jpg", ".jpeg"];
      if (!validExtensions.some((ext) => name.endsWith(ext))) {
        setErrorMsg("Please upload a PDF, DOCX, PNG, or JPG file.");
        return;
      }

      setUploadedFile(file);
      setIsParsing(true);

      try {
        // Step 1: Parse the file
        const formData = new FormData();
        formData.append("file", file);
        const parseRes = await fetch("/api/parse", {
          method: "POST",
          body: formData,
        });

        if (!parseRes.ok) {
          const errData = await parseRes.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to parse resume");
        }

        const parsed = await parseRes.json();
        setParsedResume(parsed);
        setIsParsing(false);

        // Step 2: Analyze with AI
        setIsAnalyzing(true);
        const analyzeRes = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resumeText: parsed.fullText, sections: parsed.sections }),
        });

        if (!analyzeRes.ok) {
          const errData = await analyzeRes.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to analyze resume");
        }

        const analysis = await analyzeRes.json();
        setAnalysis(analysis);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Something went wrong";
        console.error("Upload error:", err);
        setErrorMsg(message);
        // Reset state on error so user can retry
        setParsedResume(null);
        setAnalysis(null);
      } finally {
        setIsParsing(false);
        setIsAnalyzing(false);
      }
    },
    [setUploadedFile, setParsedResume, setAnalysis, setIsParsing, setIsAnalyzing]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      // Reset input value so re-uploading the same file triggers onChange
      if (e.target) e.target.value = "";
    },
    [handleFile]
  );

  // Use a dedicated click handler to open the file dialog
  const handleClick = () => {
    if (!isProcessing && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const isProcessing = isParsing || isAnalyzing;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4">
      {/* Hero text */}
      <motion.div
        className="mb-10 text-center"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <h1 className="mb-3 text-5xl font-extrabold tracking-tight text-white md:text-6xl">
          Supercharge Your{" "}
          <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
            Resume
          </span>
        </h1>
        <p className="mx-auto max-w-xl text-lg text-zinc-400">
          Upload your resume and let AI analyze, score, and rewrite it for maximum impact. Get ATS-optimized suggestions in seconds.
        </p>
      </motion.div>

      {/* Hidden file input — placed outside the dropzone for reliable triggering */}
      <input
        ref={fileInputRef}
        id="resume-file-input"
        type="file"
        accept=".pdf,.docx,image/png,image/jpeg"
        onChange={onFileInput}
        disabled={isProcessing}
        className="hidden"
      />

      {/* Upload zone */}
      <motion.div
        className="w-full max-w-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.2 }}
      >
        <div
          onClick={handleClick}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") handleClick(); }}
          className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-16 transition-all duration-300 ${
            isDragging
              ? "border-violet-400 bg-violet-500/10 shadow-[0_0_60px_rgba(139,92,246,0.15)]"
              : "border-zinc-700 bg-zinc-900/50 hover:border-zinc-500 hover:bg-zinc-900/80"
          }`}
        >
          <AnimatePresence mode="wait">
            {isProcessing ? (
              <motion.div
                key="processing"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-center gap-4"
              >
                <Loader2 className="h-12 w-12 animate-spin text-violet-400" />
                <p className="text-lg font-medium text-zinc-300">
                  {isParsing ? "Parsing your resume..." : "AI is analyzing..."}
                </p>
                <div className="h-1.5 w-48 overflow-hidden rounded-full bg-zinc-800">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: isParsing ? 3 : 8, ease: "easeInOut" }}
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-center gap-4"
              >
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl transition-colors ${
                    isDragging
                      ? "bg-violet-500/20 text-violet-400"
                      : "bg-zinc-800 text-zinc-400 group-hover:bg-zinc-700 group-hover:text-zinc-300"
                  }`}
                >
                  <Upload className="h-8 w-8" />
                </div>
                <div className="text-center">
                  <p className="text-lg font-medium text-zinc-200">
                    Drop your resume here, or{" "}
                    <span className="text-violet-400 underline underline-offset-4">browse</span>
                  </p>
                  <p className="mt-1 text-sm text-zinc-500">Supports PDF, DOCX, and Images • Max 10MB</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Error message */}
      <AnimatePresence>
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-400"
          >
            {errorMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Feature pills */}
      <motion.div
        className="mt-10 flex flex-wrap justify-center gap-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.5 }}
      >
        {["ATS Score", "Grammar Check", "Keyword Match", "Bullet Rewrites", "Job Matching"].map(
          (feature) => (
            <span
              key={feature}
              className="rounded-full border border-zinc-800 bg-zinc-900/50 px-4 py-1.5 text-xs font-medium text-zinc-400"
            >
              {feature}
            </span>
          )
        )}
      </motion.div>
    </div>
  );
}
