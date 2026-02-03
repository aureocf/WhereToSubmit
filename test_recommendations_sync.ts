/**
 * Test script to sync existing journal recommendations to Google Sheets
 * Run with: tsx test_recommendations_sync.ts
 */

import { getDb } from './server/db';
import { syncAllRecommendationsToGoogleSheets } from './server/googleSheetsRecommendations';

async function main() {
  console.log('🔄 Starting Google Sheets recommendations sync...\n');

  try {
    // Get database connection
    const db = await getDb();
    if (!db) {
      throw new Error('Database not available');
    }

    // Import schema
    const { journalRecommendations, articles } = await import('./drizzle/schema');
    
    // Get all recommendations with article titles
    console.log('📊 Fetching recommendations from database...');
    const rawRecommendations: any[] = await db.execute(`
      SELECT 
        jr.id,
        jr.articleId,
        a.title as articleTitle,
        jr.journalName,
        jr.qualis,
        jr.impactFactor,
        jr.rejectionRate,
        jr.publicationTime,
        jr.matchScore,
        jr.publicationFeeUSD,
        jr.publicationFeeBRL,
        jr.reasoning,
        jr.submissionUrl
      FROM journal_recommendations jr
      LEFT JOIN articles a ON jr.articleId = a.id
    `);
    
    const allRecommendations = rawRecommendations.map((row: any) => ({
      id: row.id,
      articleId: row.articleId,
      articleTitle: row.articleTitle,
      journalName: row.journalName,
      qualis: row.qualis,
      impactFactor: row.impactFactor,
      rejectionRate: row.rejectionRate,
      publicationTime: row.publicationTime,
      matchScore: row.matchScore,
      publicationFeeUSD: row.publicationFeeUSD,
      publicationFeeBRL: row.publicationFeeBRL,
      reasoning: row.reasoning,
      submissionUrl: row.submissionUrl,
    }));

    console.log(`✅ Found ${allRecommendations.length} recommendations\n`);

    if (allRecommendations.length === 0) {
      console.log('⚠️  No recommendations to sync');
      return;
    }

    console.log('📤 Syncing recommendations to Google Sheets...');
    console.log('   This will create "Recomendações de Revistas" sheet if it doesn\'t exist\n');

    const syncedCount = await syncAllRecommendationsToGoogleSheets(allRecommendations);

    console.log('\n✅ Sync completed!');
    console.log(`   Synced: ${syncedCount}/${allRecommendations.length} recommendations`);
    console.log('\n📋 Check your Google Sheets spreadsheet for the "Recomendações de Revistas" tab');
    
  } catch (error) {
    console.error('\n❌ Sync failed:', error);
    process.exit(1);
  }
}

main();
