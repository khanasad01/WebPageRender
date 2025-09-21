import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analysisRequestSchema, type AnalysisResult } from "@shared/schema";
import { analyzeContent, fetchUrlContent } from "./services/gemini";
import { randomUUID } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/analyze", async (req, res) => {
    try {
      const { content } = analysisRequestSchema.parse(req.body);
      
      let analysisContent = content;
      
      // Check if content is a URL
      const urlRegex = /^https?:\/\/.+/i;
      if (urlRegex.test(content.trim())) {
        try {
          analysisContent = await fetchUrlContent(content.trim());
        } catch (error) {
          return res.status(400).json({ 
            error: `Unable to fetch content from URL: ${error instanceof Error ? error.message : 'Unknown error'}` 
          });
        }
      }
      
      const result = await analyzeContent(analysisContent);
      
      // Save analysis result
      const analysisRecord = {
        id: randomUUID(),
        content: content,
        timestamp: new Date(),
        ...result
      };
      
      await storage.saveAnalysis(analysisRecord);
      
      res.json(result);
    } catch (error) {
      console.error("Analysis error:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Analysis failed" 
      });
    }
  });

  app.get("/api/analysis/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const analysis = await storage.getAnalysis(id);
      
      if (!analysis) {
        return res.status(404).json({ error: "Analysis not found" });
      }
      
      res.json(analysis);
    } catch (error) {
      console.error("Get analysis error:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to retrieve analysis" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
