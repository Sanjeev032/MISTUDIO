// Fallback chain for AI providers
// Implements the fallback order from REQUIREMENTS.md

import { type AnalysisResult } from "./types";

export class ProviderChain {
  private currentStep = 0;

  constructor(
    private providers: Array<{
      name: string;
      analyze: (context: any) => Promise<AnalysisResult>;
    }>
  ) {}

  async getNext(): Promise<AnalysisResult> {
    const provider = this.providers[this.currentStep];
    if (!provider) {
      throw new Error("No more providers available");
    }
    this.currentStep++;
    return provider.analyze();
  }

  reset() {
    this.currentStep = 0;
  }

  // Circuit breaker pattern
  markProviderFailed() {
    this.currentStep++;
  }

  hasProvidersRemaining(): boolean {
    return this.currentStep < this.providers.length;
  }
}