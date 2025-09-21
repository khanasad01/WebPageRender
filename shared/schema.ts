import { z } from "zod";

export const analysisRequestSchema = z.object({
  content: z.string().min(10, "Content must be at least 10 characters long"),
});

export const analysisResultSchema = z.object({
  result: z.enum(["FAKE", "REAL", "UNSURE"]),
  confidence: z.number().min(0).max(100),
  reason: z.string(),
  why_card_en: z.string(),
  why_card_hi: z.string(),
  red_flags: z.array(z.string()),
});

export type AnalysisRequest = z.infer<typeof analysisRequestSchema>;
export type AnalysisResult = z.infer<typeof analysisResultSchema>;
