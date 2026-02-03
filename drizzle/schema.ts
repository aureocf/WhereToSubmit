import { date, int, longtext, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with additional fields for academic registration.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  
  // Additional fields for WhereToSubmit
  fullName: text("fullName"),
  gender: mysqlEnum("gender", ["male", "female", "other", "prefer_not_to_say"]),
  birthDate: varchar("birthDate", { length: 10 }),
  phone: varchar("phone", { length: 20 }),
  profession: text("profession"),
  institution: text("institution"),
  academicLevel: mysqlEnum("academicLevel", [
    "graduation",
    "lato_sensu",
    "professional_masters",
    "academic_masters",
    "professional_doctorate",
    "academic_doctorate",
    "postdoctorate"
  ]),
  password: varchar("password", { length: 255 }),
  termsAccepted: timestamp("termsAccepted"),
  emailVerified: timestamp("emailVerified"),
  verificationToken: varchar("verificationToken", { length: 64 }),
  verificationTokenExpiry: timestamp("verificationTokenExpiry"),
  resetPasswordToken: varchar("resetPasswordToken", { length: 64 }),
  resetPasswordTokenExpiry: timestamp("resetPasswordTokenExpiry"),
  
  // ORCID integration
  orcidId: varchar("orcidId", { length: 19 }), // Format: 0000-0001-2345-6789
  orcidAccessToken: text("orcidAccessToken"),
  orcidRefreshToken: text("orcidRefreshToken"),
  orcidTokenExpiry: timestamp("orcidTokenExpiry"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Articles table for storing submitted scientific papers
 */
export const articles = mysqlTable("articles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  
  // File fields (optional - user can paste text instead of uploading file)
  fileName: text("fileName"),
  fileKey: text("fileKey"),
  fileUrl: text("fileUrl"),
  fileSize: int("fileSize"),
  mimeType: varchar("mimeType", { length: 100 }),
  
  // Submission metadata
  submissionType: mysqlEnum("submissionType", ["file", "text"]).notNull().default("file"),
  uploadedAt: timestamp("uploadedAt").defaultNow().notNull(),
  
  // AI Analysis fields
  analysisStatus: mysqlEnum("analysisStatus", [
    "pending",
    "extracting",
    "analyzing",
    "generating_recommendations",
    "complete",
    "error"
  ]).default("pending"),
  analysisError: text("analysisError"),
  analyzed: timestamp("analyzed"),
  extractedText: longtext("extractedText"), // LONGTEXT: suporta até 4GB de texto
  title: text("title"),
  abstract: text("abstract"),
  keywords: text("keywords"),
  researchArea: text("researchArea"),
  methodology: text("methodology"),
  academicLevel: mysqlEnum("academicLevel", [
    "undergraduate",
    "masters",
    "doctorate",
    "postdoctorate"
  ]),
});

export type Article = typeof articles.$inferSelect;
export type InsertArticle = typeof articles.$inferInsert;

/**
 * Journal recommendations table
 */
export const journalRecommendations = mysqlTable("journal_recommendations", {
  id: int("id").autoincrement().primaryKey(),
  articleId: int("articleId").notNull(),
  journalName: text("journalName").notNull(),
  issn: varchar("issn", { length: 20 }),
  publisher: text("publisher"),
  impactFactor: varchar("impactFactor", { length: 20 }),
  scope: text("scope"),
  submissionUrl: text("submissionUrl"),
  matchScore: int("matchScore"),
  reasoning: text("reasoning"),
  // Novos campos
  publicationTime: varchar("publicationTime", { length: 100 }), // Ex: "3-6 meses"
  qualis: varchar("qualis", { length: 10 }), // Ex: "A1", "A2", "B1"
  rejectionRate: int("rejectionRate"), // Porcentagem de rejeição (0-100)
  publicationFeeUSD: varchar("publicationFeeUSD", { length: 20 }), // Preço em USD
  publicationFeeBRL: varchar("publicationFeeBRL", { length: 20 }), // Preço convertido em BRL
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type JournalRecommendation = typeof journalRecommendations.$inferSelect;
export type InsertJournalRecommendation = typeof journalRecommendations.$inferInsert;

/**
 * Favorite journals table
 */
export const favoriteJournals = mysqlTable("favorite_journals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  recommendationId: int("recommendationId").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FavoriteJournal = typeof favoriteJournals.$inferSelect;
export type InsertFavoriteJournal = typeof favoriteJournals.$inferInsert;

/**
 * Submission history table
 * Tracks user submissions to journals with status updates
 */
export const submissionHistory = mysqlTable("submission_history", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  recommendationId: int("recommendationId").notNull(),
  status: mysqlEnum("status", [
    "not_submitted",      // Não submetido
    "preparing",          // Preparando submissão
    "submitted",          // Submetido
    "under_review",       // Em análise
    "revision_requested", // Revisão solicitada
    "accepted",           // Aceito
    "rejected",           // Rejeitado
    "withdrawn"           // Retirado
  ]).notNull().default("not_submitted"),
  submissionDate: date("submissionDate"), // Data de submissão
  responseDate: date("responseDate"),     // Data de resposta da revista
  notes: text("notes"),                   // Notas do usuário
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SubmissionHistory = typeof submissionHistory.$inferSelect;
export type InsertSubmissionHistory = typeof submissionHistory.$inferInsert;
