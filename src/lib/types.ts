// ============================================================
// ResumeAI - Shared Type Definitions
// ============================================================

/**
 * Represents a single section of a parsed resume.
 * Each section has a title (e.g., "Experience") and content.
 */
export interface ResumeSection {
  id: string;
  title: string;
  content: string;
  type: "summary" | "experience" | "education" | "skills" | "projects" | "certifications" | "other";
}

/**
 * Full parsed resume data structure returned from the parser API.
 */
export interface ParsedResume {
  fullText: string;
  sections: ResumeSection[];
  fileName: string;
}

/**
 * A single improvement suggestion from the AI engine.
 */
export interface Suggestion {
  id: string;
  sectionId: string;
  type: "grammar" | "weak_bullet" | "missing_keyword" | "structure" | "quantification" | "action_verb";
  severity: "low" | "medium" | "high";
  original: string;
  improved: string;
  explanation: string;
}

/**
 * Overall analysis result returned from the AI analyze endpoint.
 */
export interface AnalysisResult {
  score: number;
  summary: string;
  suggestions: Suggestion[];
  missingKeywords: string[];
  strengths: string[];
  weaknesses: string[];
}

/**
 * Job description match result.
 */
export interface JobMatchResult {
  matchPercentage: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestedAdditions: string[];
}

/**
 * Tone options for AI rewriting.
 */
export type ToneOption = "formal" | "impactful" | "concise";

/**
 * Role-specific optimization target.
 */
export type RoleTarget =
  | "software_engineer"
  | "data_scientist"
  | "product_manager"
  | "marketing"
  | "design"
  | "general";

/**
 * Application-level state shape for the resume store.
 */
export interface ResumeState {
  // Upload state
  uploadedFile: File | null;
  isUploading: boolean;

  // Parsed resume
  parsedResume: ParsedResume | null;
  isParsing: boolean;

  // Analysis
  analysis: AnalysisResult | null;
  isAnalyzing: boolean;

  // Job matching
  jobDescription: string;
  jobMatch: JobMatchResult | null;
  isMatching: boolean;

  // Editor state
  editedSections: ResumeSection[];

  // Settings
  tone: ToneOption;
  roleTarget: RoleTarget;

  // Actions
  setUploadedFile: (file: File | null) => void;
  setParsedResume: (resume: ParsedResume | null) => void;
  setAnalysis: (analysis: AnalysisResult | null) => void;
  setJobDescription: (desc: string) => void;
  setJobMatch: (match: JobMatchResult | null) => void;
  updateSection: (sectionId: string, content: string) => void;
  setTone: (tone: ToneOption) => void;
  setRoleTarget: (role: RoleTarget) => void;
  setIsUploading: (v: boolean) => void;
  setIsParsing: (v: boolean) => void;
  setIsAnalyzing: (v: boolean) => void;
  setIsMatching: (v: boolean) => void;
  setEditedSections: (sections: ResumeSection[]) => void;
  reset: () => void;
}
