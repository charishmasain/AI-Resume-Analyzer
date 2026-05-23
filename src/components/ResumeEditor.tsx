"use client";

import { motion } from "framer-motion";
import { FileText, Pencil } from "lucide-react";
import { useResumeStore } from "@/lib/store";

/**
 * Left-pane live resume editor.
 * Displays parsed sections as editable text blocks with highlight support.
 */
export default function ResumeEditor() {
  const { editedSections, updateSection, parsedResume } = useResumeStore();

  if (!parsedResume) return null;

  const sectionIcons: Record<string, string> = {
    summary: "📋",
    experience: "💼",
    education: "🎓",
    skills: "🛠️",
    projects: "🚀",
    certifications: "📜",
    other: "📄",
  };

  return (
    <div className="flex h-full flex-col">
      {/* Editor header */}
      <div className="flex items-center gap-3 border-b border-zinc-800 px-5 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10">
          <FileText className="h-4 w-4 text-violet-400" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-white">Resume Editor</h2>
          <p className="text-xs text-zinc-500">{parsedResume.fileName}</p>
        </div>
      </div>

      {/* Sections */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {editedSections.map((section, idx) => (
          <motion.div
            key={section.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.08 }}
            className="group rounded-xl border border-zinc-800 bg-zinc-900/50 transition-colors hover:border-zinc-700"
          >
            {/* Section title */}
            <div className="flex items-center gap-2 border-b border-zinc-800/50 px-4 py-3">
              <span className="text-base">{sectionIcons[section.type] || "📄"}</span>
              <h3 className="text-sm font-semibold text-zinc-200">{section.title}</h3>
              <Pencil className="ml-auto h-3.5 w-3.5 text-zinc-600 opacity-0 transition-opacity group-hover:opacity-100" />
            </div>

            {/* Editable content */}
            <textarea
              value={section.content}
              onChange={(e) => updateSection(section.id, e.target.value)}
              rows={Math.max(3, section.content.split("\n").length + 1)}
              className="w-full resize-none bg-transparent px-4 py-3 text-sm leading-relaxed text-zinc-300 placeholder-zinc-600 outline-none focus:text-zinc-100"
              placeholder={`Enter your ${section.title.toLowerCase()} here...`}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
