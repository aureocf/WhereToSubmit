import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, articles, InsertArticle, journalRecommendations, InsertJournalRecommendation, favoriteJournals, InsertFavoriteJournal } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "fullName", "profession", "institution", "phone", "password"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }
    if (user.gender !== undefined) {
      values.gender = user.gender;
      updateSet.gender = user.gender;
    }
    if (user.birthDate !== undefined) {
      values.birthDate = user.birthDate;
      updateSet.birthDate = user.birthDate;
    }
    if (user.academicLevel !== undefined) {
      values.academicLevel = user.academicLevel;
      updateSet.academicLevel = user.academicLevel;
    }
    if (user.termsAccepted !== undefined) {
      values.termsAccepted = user.termsAccepted;
      updateSet.termsAccepted = user.termsAccepted;
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createUser(user: InsertUser) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db.insert(users).values(user);
  return result;
}

export async function createArticle(article: InsertArticle) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db.insert(articles).values(article);
  return result;
}

export async function getUserArticles(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get articles: database not available");
    return [];
  }

  const result = await db
    .select()
    .from(articles)
    .where(eq(articles.userId, userId))
    .orderBy(desc(articles.uploadedAt));

  return result;
}

export async function getLatestArticle(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get article: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(articles)
    .where(eq(articles.userId, userId))
    .orderBy(desc(articles.uploadedAt))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

/**
 * Get all articles for a user
 */
export async function getAllArticles(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get articles: database not available");
    return [];
  }

  const result = await db
    .select()
    .from(articles)
    .where(eq(articles.userId, userId))
    .orderBy(desc(articles.uploadedAt));

  return result;
}

export async function getUserByVerificationToken(token: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.verificationToken, token)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function verifyUserEmail(userId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db
    .update(users)
    .set({
      emailVerified: new Date(),
      verificationToken: null,
      verificationTokenExpiry: null,
    })
    .where(eq(users.id, userId));
}

/**
 * Set password reset token for user
 */
export async function setPasswordResetToken(
  email: string,
  token: string,
  expiry: Date
): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot set reset token: database not available");
    return false;
  }

  try {
    await db
      .update(users)
      .set({
        resetPasswordToken: token,
        resetPasswordTokenExpiry: expiry,
      })
      .where(eq(users.email, email));
    return true;
  } catch (error) {
    console.error("[Database] Failed to set reset token:", error);
    return false;
  }
}

/**
 * Get user by password reset token
 */
export async function getUserByResetToken(token: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.resetPasswordToken, token))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Reset user password and clear reset token
 */
export async function resetUserPassword(
  userId: number,
  newPasswordHash: string
): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot reset password: database not available");
    return false;
  }

  try {
    await db
      .update(users)
      .set({
        password: newPasswordHash,
        resetPasswordToken: null,
        resetPasswordTokenExpiry: null,
      })
      .where(eq(users.id, userId));
    return true;
  } catch (error) {
    console.error("[Database] Failed to reset password:", error);
    return false;
  }
}

/**
 * Update article analysis status
 */
export async function updateArticleStatus(
  articleId: number,
  status: 'pending' | 'extracting' | 'analyzing' | 'generating_recommendations' | 'complete' | 'error',
  error?: string
): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update article status: database not available");
    return false;
  }

  try {
    await db
      .update(articles)
      .set({
        analysisStatus: status,
        analysisError: error || null,
      })
      .where(eq(articles.id, articleId));
    return true;
  } catch (error) {
    console.error("[Database] Failed to update article status:", error);
    return false;
  }
}

/**
 * Update article with analysis results
 */
export async function updateArticleAnalysis(
  articleId: number,
  analysis: {
    title: string;
    abstract: string;
    keywords: string;
    researchArea: string;
    methodology: string;
    academicLevel: 'undergraduate' | 'masters' | 'doctorate' | 'postdoctorate';
  }
): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update article: database not available");
    return false;
  }

  try {
    await db
      .update(articles)
      .set({
        ...analysis,
        analyzed: new Date(),
      })
      .where(eq(articles.id, articleId));
    return true;
  } catch (error) {
    console.error("[Database] Failed to update article analysis:", error);
    return false;
  }
}

/**
 * Save journal recommendations
 */
export async function saveJournalRecommendations(
  articleId: number,
  recommendations: InsertJournalRecommendation[]
): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot save recommendations: database not available");
    return false;
  }

  try {
    await db.insert(journalRecommendations).values(recommendations);
    return true;
  } catch (error) {
    console.error("[Database] Failed to save recommendations:", error);
    return false;
  }
}

/**
 * Get journal recommendations for an article
 */
export async function getJournalRecommendations(articleId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get recommendations: database not available");
    return [];
  }

  const recs = await db
    .select()
    .from(journalRecommendations)
    .where(eq(journalRecommendations.articleId, articleId))
    .orderBy(desc(journalRecommendations.matchScore));

  return recs;
}

/**
 * Get article by ID
 */
export async function getArticleById(articleId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get article: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(articles)
    .where(eq(articles.id, articleId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Add journal to favorites
 */
export async function addFavoriteJournal(userId: number, recommendationId: number, notes?: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot add favorite: database not available");
    return false;
  }

  try {
    await db.insert(favoriteJournals).values({
      userId,
      recommendationId,
      notes: notes || null,
    });
    return true;
  } catch (error) {
    console.error("[Database] Failed to add favorite:", error);
    return false;
  }
}

/**
 * Remove journal from favorites
 */
export async function removeFavoriteJournal(userId: number, recommendationId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot remove favorite: database not available");
    return false;
  }

  try {
    await db
      .delete(favoriteJournals)
      .where(
        eq(favoriteJournals.userId, userId) && eq(favoriteJournals.recommendationId, recommendationId)
      );
    return true;
  } catch (error) {
    console.error("[Database] Failed to remove favorite:", error);
    return false;
  }
}

/**
 * Get user's favorite journals
 */
export async function getFavoriteJournals(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get favorites: database not available");
    return [];
  }

  const favorites = await db
    .select()
    .from(favoriteJournals)
    .where(eq(favoriteJournals.userId, userId))
    .orderBy(desc(favoriteJournals.createdAt));

  return favorites;
}

/**
 * Check if journal is favorited by user
 */
export async function isFavoriteJournal(userId: number, recommendationId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    return false;
  }

  const result = await db
    .select()
    .from(favoriteJournals)
    .where(
      eq(favoriteJournals.userId, userId) && eq(favoriteJournals.recommendationId, recommendationId)
    )
    .limit(1);

  return result.length > 0;
}

/**
 * Get user statistics
 */
export async function getUserStatistics(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get statistics: database not available");
    return null;
  }

  try {
    // Get all user articles
    const userArticles = await db
      .select()
      .from(articles)
      .where(eq(articles.userId, userId));

    // Calculate metrics
    const totalArticles = userArticles.length;
    const analyzedArticles = userArticles.filter(a => a.analyzed).length;
    const pendingArticles = totalArticles - analyzedArticles;

    // Get research areas distribution
    const researchAreas: Record<string, number> = {};
    userArticles.forEach(article => {
      if (article.researchArea) {
        researchAreas[article.researchArea] = (researchAreas[article.researchArea] || 0) + 1;
      }
    });

    // Get articles by month (last 6 months)
    const articlesByMonth: Record<string, number> = {};
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    userArticles.forEach(article => {
      const date = new Date(article.uploadedAt);
      if (date >= sixMonthsAgo) {
        const monthKey = date.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
        articlesByMonth[monthKey] = (articlesByMonth[monthKey] || 0) + 1;
      }
    });

    // Get total recommendations count
    let totalRecommendations = 0;
    for (const article of userArticles) {
      if (article.analyzed) {
        const recs = await db
          .select()
          .from(journalRecommendations)
          .where(eq(journalRecommendations.articleId, article.id));
        totalRecommendations += recs.length;
      }
    }

    // Get most recommended journals
    const journalCounts: Record<string, number> = {};
    for (const article of userArticles) {
      if (article.analyzed) {
        const recs = await db
          .select()
          .from(journalRecommendations)
          .where(eq(journalRecommendations.articleId, article.id));
        
        recs.forEach(rec => {
          journalCounts[rec.journalName] = (journalCounts[rec.journalName] || 0) + 1;
        });
      }
    }

    const topJournals = Object.entries(journalCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    return {
      totalArticles,
      analyzedArticles,
      pendingArticles,
      totalRecommendations,
      researchAreas,
      articlesByMonth,
      topJournals,
    };
  } catch (error) {
    console.error("[Database] Failed to get statistics:", error);
    return null;
  }
}

/**
 * Link ORCID account to user
 */
export async function linkORCIDAccount(
  userId: number,
  orcidId: string,
  accessToken: string,
  refreshToken: string,
  expiresIn: number
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot link ORCID: database not available");
    return false;
  }

  try {
    const tokenExpiry = new Date(Date.now() + expiresIn * 1000);
    
    await db
      .update(users)
      .set({
        orcidId,
        orcidAccessToken: accessToken,
        orcidRefreshToken: refreshToken,
        orcidTokenExpiry: tokenExpiry,
      })
      .where(eq(users.id, userId));

    return true;
  } catch (error) {
    console.error("[Database] Failed to link ORCID account:", error);
    return false;
  }
}

/**
 * Unlink ORCID account from user
 */
export async function unlinkORCIDAccount(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot unlink ORCID: database not available");
    return false;
  }

  try {
    await db
      .update(users)
      .set({
        orcidId: null,
        orcidAccessToken: null,
        orcidRefreshToken: null,
        orcidTokenExpiry: null,
      })
      .where(eq(users.id, userId));

    return true;
  } catch (error) {
    console.error("[Database] Failed to unlink ORCID account:", error);
    return false;
  }
}

/**
 * Get user's ORCID tokens
 */
export async function getUserORCIDTokens(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get ORCID tokens: database not available");
    return null;
  }

  try {
    const [user] = await db
      .select({
        orcidId: users.orcidId,
        orcidAccessToken: users.orcidAccessToken,
        orcidRefreshToken: users.orcidRefreshToken,
        orcidTokenExpiry: users.orcidTokenExpiry,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    return user || null;
  } catch (error) {
    console.error("[Database] Failed to get ORCID tokens:", error);
    return null;
  }
}

export async function deleteArticle(articleId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  // First verify the article belongs to the user
  const article = await db.select().from(articles).where(eq(articles.id, articleId)).limit(1);
  if (!article || article.length === 0) {
    throw new Error('Article not found');
  }
  if (article[0].userId !== userId) {
    throw new Error('Unauthorized: Article does not belong to user');
  }

  // Delete journal recommendations first (foreign key constraint)
  await db.delete(journalRecommendations).where(eq(journalRecommendations.articleId, articleId));

  // Delete the article
  await db.delete(articles).where(eq(articles.id, articleId));

  console.log(`[DB] Deleted article ${articleId} and its recommendations`);
}

export async function updateUserProfile(userId: number, updates: {
  fullName?: string;
  email?: string;
  profession?: string;
  institution?: string;
  phone?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  academicLevel?: 'graduation' | 'lato_sensu' | 'professional_masters' | 'academic_masters' | 'professional_doctorate' | 'academic_doctorate' | 'postdoctorate';
}) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  await db.update(users).set(updates).where(eq(users.id, userId));
  
  console.log(`[DB] Updated profile for user ${userId}`);
}
