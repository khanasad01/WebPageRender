import { type AnalysisResult } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  saveAnalysis(result: AnalysisResult & { id: string; content: string; timestamp: Date }): Promise<void>;
  getAnalysis(id: string): Promise<(AnalysisResult & { id: string; content: string; timestamp: Date }) | undefined>;
}

export class MemStorage implements IStorage {
  private analyses: Map<string, AnalysisResult & { id: string; content: string; timestamp: Date }>;

  constructor() {
    this.analyses = new Map();
  }

  async saveAnalysis(result: AnalysisResult & { id: string; content: string; timestamp: Date }): Promise<void> {
    this.analyses.set(result.id, result);
  }

  async getAnalysis(id: string): Promise<(AnalysisResult & { id: string; content: string; timestamp: Date }) | undefined> {
    return this.analyses.get(id);
  }
}

export const storage = new MemStorage();
