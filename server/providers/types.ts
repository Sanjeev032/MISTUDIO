// Shared types for AI providers

export type AnalysisResult = {
  mode: "full" | "basic";
  topPriorities: Array<{
    title: string;
    advice: string;
    quote: string;
    at: number;
  }>;
  areas: {
    tone: string;
    pace: string;
    pauses: string;
    fillers: string;
    words: string;
    structure: string;
    relevance: string;
  };
  strengths: string[];
  transcript: Array<{ at: number; text: string }>;
};

export type Provider = "gemini" | "groq";

export interface ProviderAdapter {
  analyze(
    audio: File | Blob,
    context: {
      topic: string;
      duration: number;
      metrics: Record<string, unknown>;
    }
  ): Promise<AnalysisResult>;
}