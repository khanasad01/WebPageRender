import { GoogleGenAI } from "@google/genai";
import { AnalysisResult } from "@shared/schema";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const UNIVERSAL_ANALYSIS_PROMPT = `You are an AI misinformation and scam detector for text and images, focused on India.
Analyze the user's content, which may include text and/or an image.
Look for indicators of scams, fake news, or manipulation.
Decide if the content is REAL, FAKE, or UNSURE.
Respond ONLY in valid JSON:
{
  "result": "FAKE" | "REAL" | "UNSURE",
  "confidence": 0-100,
  "reason": "Short technical reason for your conclusion based on the content provided.",
  "why_card_en": "1-2 simple bullet point explanation in English.",
  "why_card_hi": "1-2 simple bullet point explanation in Hindi.",
  "red_flags": ["list of risk indicators like 'Suspicious QR Code', 'Urgent Action Required', etc."]
}
User's query text: "{query}"`;

export async function analyzeContent(content: string): Promise<AnalysisResult> {
  return analyzeContentWithImage(content, null);
}

export async function analyzeContentWithImage(content: string, imageData: string | null): Promise<AnalysisResult> {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY not configured");
    }

    const parts: any[] = [UNIVERSAL_ANALYSIS_PROMPT.replace("{query}", content)];
    
    // Add image if provided
    if (imageData) {
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: imageData
        }
      });
    }

    const response = await ai.models.generateContent({
      model: imageData ? "gemini-2.5-flash" : "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            result: { type: "string", enum: ["FAKE", "REAL", "UNSURE"] },
            confidence: { type: "number", minimum: 0, maximum: 100 },
            reason: { type: "string" },
            why_card_en: { type: "string" },
            why_card_hi: { type: "string" },
            red_flags: { type: "array", items: { type: "string" } }
          },
          required: ["result", "confidence", "reason", "why_card_en", "why_card_hi", "red_flags"]
        }
      },
      contents: parts,
    });

    const rawJson = response.text;
    if (!rawJson) {
      throw new Error("Empty response from Gemini API");
    }

    const result = JSON.parse(rawJson) as AnalysisResult;
    return result;
  } catch (error) {
    console.error("Gemini API error:", error);
    return {
      result: "UNSURE",
      confidence: 40,
      reason: "AI analysis unavailable due to technical error",
      why_card_en: "Could not analyze due to an AI error.",
      why_card_hi: "एआई त्रुटि के कारण विश्लेषण विफल हुआ।",
      red_flags: []
    };
  }
}

export async function fetchUrlContent(url: string): Promise<string> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'TechGini-Bot/1.0'
      },
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    const text = await response.text();
    // Extract text content from HTML (basic extraction)
    const textContent = text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    return textContent.substring(0, 5000); // Limit content length
  } catch (error) {
    throw new Error(`Failed to fetch URL content: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
