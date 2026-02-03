import { getDb } from "./db";
import { submissionHistory } from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";

export type SubmissionStatus = 
  | "not_submitted"
  | "preparing"
  | "submitted"
  | "under_review"
  | "revision_requested"
  | "accepted"
  | "rejected"
  | "withdrawn";

/**
 * Create or update submission history for a recommendation
 */
export async function upsertSubmissionHistory(
  userId: number,
  recommendationId: number,
  status: SubmissionStatus,
  submissionDate?: string,
  responseDate?: string,
  notes?: string
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Submission History] Database not available");
    return null;
  }

  try {
    // Check if entry already exists
    const existing = await db
      .select()
      .from(submissionHistory)
      .where(
        and(
          eq(submissionHistory.userId, userId),
          eq(submissionHistory.recommendationId, recommendationId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      // Update existing entry
      await db
        .update(submissionHistory)
        .set({
          status,
          submissionDate: (submissionDate as any) || existing[0].submissionDate,
          responseDate: (responseDate as any) || existing[0].responseDate,
          notes: notes !== undefined ? notes : existing[0].notes,
        })
        .where(eq(submissionHistory.id, existing[0].id));

      return existing[0].id;
    } else {
      // Insert new entry
      const result = await db.insert(submissionHistory).values({
        userId,
        recommendationId,
        status,
        submissionDate: submissionDate as any || null,
        responseDate: responseDate as any || null,
        notes: notes || null,
      });

      return Number(result[0].insertId);
    }
  } catch (error) {
    console.error("[Submission History] Error upserting:", error);
    return null;
  }
}

/**
 * Get submission history for a specific recommendation
 */
export async function getSubmissionHistoryForRecommendation(
  userId: number,
  recommendationId: number
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Submission History] Database not available");
    return null;
  }

  try {
    const result = await db
      .select()
      .from(submissionHistory)
      .where(
        and(
          eq(submissionHistory.userId, userId),
          eq(submissionHistory.recommendationId, recommendationId)
        )
      )
      .limit(1);

    return result[0] || null;
  } catch (error) {
    console.error("[Submission History] Error fetching:", error);
    return null;
  }
}

/**
 * Get all submission history for a user
 */
export async function getAllSubmissionHistory(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Submission History] Database not available");
    return [];
  }

  try {
    const result = await db
      .select()
      .from(submissionHistory)
      .where(eq(submissionHistory.userId, userId))
      .orderBy(desc(submissionHistory.updatedAt));

    return result;
  } catch (error) {
    console.error("[Submission History] Error fetching all:", error);
    return [];
  }
}

/**
 * Delete submission history entry
 */
export async function deleteSubmissionHistory(
  userId: number,
  recommendationId: number
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Submission History] Database not available");
    return false;
  }

  try {
    await db
      .delete(submissionHistory)
      .where(
        and(
          eq(submissionHistory.userId, userId),
          eq(submissionHistory.recommendationId, recommendationId)
        )
      );

    return true;
  } catch (error) {
    console.error("[Submission History] Error deleting:", error);
    return false;
  }
}
