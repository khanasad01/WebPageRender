import { z } from "zod";
import { pgTable, serial, varchar, text, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";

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

// Database Tables
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 50 }).notNull().unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const analyses = pgTable("analyses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  content: text("content").notNull(),
  contentType: varchar("content_type", { length: 20 }).notNull().default("text"), // 'text', 'url', 'image'
  result: varchar("result", { length: 10 }).notNull(), // 'FAKE', 'REAL', 'UNSURE'
  confidence: integer("confidence").notNull(),
  reason: text("reason").notNull(),
  whyCardEn: text("why_card_en").notNull(),
  whyCardHi: text("why_card_hi").notNull(),
  redFlags: jsonb("red_flags").notNull().default("[]"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  analysisId: integer("analysis_id").references(() => analyses.id).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  reportType: varchar("report_type", { length: 20 }).notNull().default("complaint"), // 'complaint', 'false_positive'
  description: text("description"),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // 'pending', 'reviewed', 'resolved'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  analyses: many(analyses),
  reports: many(reports),
}));

export const analysesRelations = relations(analyses, ({ one, many }) => ({
  user: one(users, {
    fields: [analyses.userId],
    references: [users.id],
  }),
  reports: many(reports),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  analysis: one(analyses, {
    fields: [reports.analysisId],
    references: [analyses.id],
  }),
  user: one(users, {
    fields: [reports.userId],
    references: [users.id],
  }),
}));

// Zod schemas for API validation
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAnalysisSchema = createInsertSchema(analyses).omit({
  id: true,
  createdAt: true,
});

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Analysis = typeof analyses.$inferSelect;
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Report = typeof reports.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;

// Extended schemas for image upload
export const imageAnalysisRequestSchema = z.object({
  image: z.string(), // base64 encoded image
  description: z.string().optional(),
});

export const batchAnalysisRequestSchema = z.object({
  contents: z.array(z.string()).min(1).max(10), // Max 10 items per batch
});

export type ImageAnalysisRequest = z.infer<typeof imageAnalysisRequestSchema>;
export type BatchAnalysisRequest = z.infer<typeof batchAnalysisRequestSchema>;
