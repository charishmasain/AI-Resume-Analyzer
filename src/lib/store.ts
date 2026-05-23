// ============================================================
// ResumeAI - Zustand Store (Global State Management)
// ============================================================

import { create } from "zustand";
import type { ResumeState } from "./types";

/**
 * Global application state using Zustand.
 * Holds all resume data, analysis results, and UI flags.
 */
export const useResumeStore = create<ResumeState>((set) => ({
  // Upload
  uploadedFile: null,
  isUploading: false,

  // Parsed resume
  parsedResume: null,
  isParsing: false,

  // Analysis
  analysis: null,
  isAnalyzing: false,

  // Job matching
  jobDescription: "",
  jobMatch: null,
  isMatching: false,

  // Editor state
  editedSections: [],

  // Settings
  tone: "impactful",
  roleTarget: "general",

  // Actions
  setUploadedFile: (file) => set({ uploadedFile: file }),
  setParsedResume: (resume) =>
    set({
      parsedResume: resume,
      editedSections: resume?.sections ?? [],
    }),
  setAnalysis: (analysis) => set({ analysis }),
  setJobDescription: (desc) => set({ jobDescription: desc }),
  setJobMatch: (match) => set({ jobMatch: match }),
  updateSection: (sectionId, content) =>
    set((state) => ({
      editedSections: state.editedSections.map((s) =>
        s.id === sectionId ? { ...s, content } : s
      ),
    })),
  setTone: (tone) => set({ tone }),
  setRoleTarget: (role) => set({ roleTarget: role }),
  setIsUploading: (v) => set({ isUploading: v }),
  setIsParsing: (v) => set({ isParsing: v }),
  setIsAnalyzing: (v) => set({ isAnalyzing: v }),
  setIsMatching: (v) => set({ isMatching: v }),
  setEditedSections: (sections) => set({ editedSections: sections }),
  reset: () =>
    set({
      uploadedFile: null,
      isUploading: false,
      parsedResume: null,
      isParsing: false,
      analysis: null,
      isAnalyzing: false,
      jobDescription: "",
      jobMatch: null,
      isMatching: false,
      editedSections: [],
      tone: "impactful",
      roleTarget: "general",
    }),
}));
