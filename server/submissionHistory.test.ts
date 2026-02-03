import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";
import { getDb } from "./db";
import { users, articles, journalRecommendations, submissionHistory } from "../drizzle/schema";

describe("Submission History & PDF Export", () => {
  let testUserId: number = 1; // Use existing user ID
  let testArticleId: number;
  let testRecommendationId: number;
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // Create test article
    const articleResult = await db.insert(articles).values({
      userId: testUserId,
      title: "Test Article for Submission",
      extractedText: "Test article content",
      academicLevel: "masters",
      researchArea: "Computer Science",
      analyzed: true,
      analysisStatus: "complete",
    });
    testArticleId = Number(articleResult[0].insertId);

    // Create test recommendation
    const recResult = await db.insert(journalRecommendations).values({
      articleId: testArticleId,
      journalName: "Test Journal",
      matchScore: 85,
      qualis: "A1",
      impactFactor: "3.5",
    });
    testRecommendationId = Number(recResult[0].insertId);

    // Create caller with test user context
    caller = appRouter.createCaller({
      user: {
        id: testUserId,
        openId: "test-submission-user",
        name: "Test User Submission",
        email: "test-submission@example.com",
        role: "user",
      },
    });
  });

  describe("Submission History", () => {
    it("should update submission status", async () => {
      const result = await caller.submissionHistory.updateStatus({
        recommendationId: testRecommendationId,
        status: "submitted",
        submissionDate: "2026-02-01",
      });

      expect(result.success).toBe(true);
      expect(result.message).toContain("sucesso");
    });

    it("should retrieve submission history for recommendation", async () => {
      const history = await caller.submissionHistory.getForRecommendation({
        recommendationId: testRecommendationId,
      });

      expect(history).toBeDefined();
      expect(history?.status).toBe("submitted");
      expect(history?.recommendationId).toBe(testRecommendationId);
    });

    it("should update existing submission status", async () => {
      const result = await caller.submissionHistory.updateStatus({
        recommendationId: testRecommendationId,
        status: "accepted",
        responseDate: "2026-02-15",
        notes: "Great review!",
      });

      expect(result.success).toBe(true);

      const history = await caller.submissionHistory.getForRecommendation({
        recommendationId: testRecommendationId,
      });

      expect(history?.status).toBe("accepted");
      expect(history?.notes).toBe("Great review!");
    });

    it("should retrieve all submission history for user", async () => {
      const allHistory = await caller.submissionHistory.getAll();

      expect(Array.isArray(allHistory)).toBe(true);
      expect(allHistory.length).toBeGreaterThan(0);
      expect(allHistory[0].userId).toBe(testUserId);
    });
  });

  describe("PDF Export", () => {
    it("should generate PDF for article with recommendations", async () => {
      const result = await caller.articles.exportPDF({
        articleId: testArticleId,
      });

      expect(result.success).toBe(true);
      expect(result.pdfData).toBeDefined();
      expect(result.pdfData.length).toBeGreaterThan(0);
      expect(result.fileName).toContain(".pdf");
      expect(result.fileName).toContain("Test Article");
    });

    it("should fail to export PDF for article without recommendations", async () => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Create article without recommendations
      const articleResult = await db.insert(articles).values({
        userId: testUserId,
        title: "Article Without Recommendations",
        extractedText: "Test content",
        academicLevel: "doctorate",
        analyzed: false,
      });
      const emptyArticleId = Number(articleResult[0].insertId);

      await expect(
        caller.articles.exportPDF({
          articleId: emptyArticleId,
        })
      ).rejects.toThrow();
    });
  });

  describe("Status Workflow", () => {
    it("should follow complete submission workflow", async () => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Create new recommendation for workflow test
      const recResult = await db.insert(journalRecommendations).values({
        articleId: testArticleId,
        journalName: "Workflow Test Journal",
        matchScore: 90,
        qualis: "A2",
      });
      const workflowRecId = Number(recResult[0].insertId);

      // Step 1: Preparing
      await caller.submissionHistory.updateStatus({
        recommendationId: workflowRecId,
        status: "preparing",
      });

      let history = await caller.submissionHistory.getForRecommendation({
        recommendationId: workflowRecId,
      });
      expect(history?.status).toBe("preparing");

      // Step 2: Submitted
      await caller.submissionHistory.updateStatus({
        recommendationId: workflowRecId,
        status: "submitted",
        submissionDate: "2026-02-01",
      });

      history = await caller.submissionHistory.getForRecommendation({
        recommendationId: workflowRecId,
      });
      expect(history?.status).toBe("submitted");

      // Step 3: Under Review
      await caller.submissionHistory.updateStatus({
        recommendationId: workflowRecId,
        status: "under_review",
      });

      history = await caller.submissionHistory.getForRecommendation({
        recommendationId: workflowRecId,
      });
      expect(history?.status).toBe("under_review");

      // Step 4: Revision Requested
      await caller.submissionHistory.updateStatus({
        recommendationId: workflowRecId,
        status: "revision_requested",
        notes: "Minor revisions needed",
      });

      history = await caller.submissionHistory.getForRecommendation({
        recommendationId: workflowRecId,
      });
      expect(history?.status).toBe("revision_requested");
      expect(history?.notes).toBe("Minor revisions needed");

      // Step 5: Accepted
      await caller.submissionHistory.updateStatus({
        recommendationId: workflowRecId,
        status: "accepted",
        responseDate: "2026-03-01",
      });

      history = await caller.submissionHistory.getForRecommendation({
        recommendationId: workflowRecId,
      });
      expect(history?.status).toBe("accepted");
    });
  });
});
