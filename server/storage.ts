import { 
  type AnalysisResult, 
  type User, 
  type InsertUser, 
  type Analysis, 
  type InsertAnalysis,
  type Report,
  type InsertReport,
  users,
  analyses,
  reports
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User management
  getUserById(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(insertUser: InsertUser): Promise<User>;
  
  // Analysis management
  saveAnalysis(analysis: InsertAnalysis): Promise<Analysis>;
  getAnalysis(id: number): Promise<Analysis | undefined>;
  getUserAnalyses(userId: number, limit?: number): Promise<Analysis[]>;
  getRecentAnalyses(limit?: number): Promise<Analysis[]>;
  
  // Report management
  createReport(report: InsertReport): Promise<Report>;
  getUserReports(userId: number): Promise<Report[]>;
  getReportsByAnalysis(analysisId: number): Promise<Report[]>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUserById(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Analysis methods
  async saveAnalysis(analysis: InsertAnalysis): Promise<Analysis> {
    const [savedAnalysis] = await db
      .insert(analyses)
      .values([analysis])
      .returning();
    return savedAnalysis;
  }

  async getAnalysis(id: number): Promise<Analysis | undefined> {
    const [analysis] = await db.select().from(analyses).where(eq(analyses.id, id));
    return analysis || undefined;
  }

  async getUserAnalyses(userId: number, limit: number = 50): Promise<Analysis[]> {
    return await db
      .select()
      .from(analyses)
      .where(eq(analyses.userId, userId))
      .orderBy(desc(analyses.createdAt))
      .limit(limit);
  }

  async getRecentAnalyses(limit: number = 20): Promise<Analysis[]> {
    return await db
      .select()
      .from(analyses)
      .orderBy(desc(analyses.createdAt))
      .limit(limit);
  }

  // Report methods
  async createReport(report: InsertReport): Promise<Report> {
    const [savedReport] = await db
      .insert(reports)
      .values(report)
      .returning();
    return savedReport;
  }

  async getUserReports(userId: number): Promise<Report[]> {
    return await db
      .select()
      .from(reports)
      .where(eq(reports.userId, userId))
      .orderBy(desc(reports.createdAt));
  }

  async getReportsByAnalysis(analysisId: number): Promise<Report[]> {
    return await db
      .select()
      .from(reports)
      .where(eq(reports.analysisId, analysisId))
      .orderBy(desc(reports.createdAt));
  }
}

export const storage = new DatabaseStorage();