/**
 * Test script to sync existing articles to Google Sheets
 * Run with: tsx test_sheets_sync.ts
 */

import { getAllArticles } from './server/db';
import { syncAllArticlesToGoogleSheets } from './server/googleSheetsArticles';

async function main() {
  console.log('🔄 Starting Google Sheets sync test...\n');

  try {
    // Get all articles from all users
    console.log('📊 Fetching articles from database...');
    
    // We need to query directly since getAllArticles requires userId
    const { getDb } = await import('./server/db');
    const db = await getDb();
    if (!db) {
      throw new Error('Database not available');
    }
    
    const { articles } = await import('./drizzle/schema');
    const allArticles = await db.select().from(articles);
    
    console.log(`✅ Found ${allArticles.length} articles\n`);

    if (allArticles.length === 0) {
      console.log('⚠️  No articles to sync');
      return;
    }

    // Transform articles to match expected format
    const articlesData = allArticles.map(article => ({
      id: article.id,
      userId: article.userId,
      title: article.title,
      academicLevel: 'undergraduate', // Default
      submissionType: (article.submissionType as string) || 'text',
      analysisStatus: (article.analysisStatus as string) || 'pending',
      uploadedAt: article.uploadedAt,
      extractedText: article.extractedText,
    }));

    console.log('📤 Syncing articles to Google Sheets...');
    console.log('   This will create "Artigos Enviados" sheet if it doesn\'t exist\n');

    const syncedCount = await syncAllArticlesToGoogleSheets(articlesData);

    console.log('\n✅ Sync completed!');
    console.log(`   Synced: ${syncedCount}/${allArticles.length} articles`);
    console.log('\n📋 Check your Google Sheets spreadsheet for the "Artigos Enviados" tab');
    
  } catch (error) {
    console.error('\n❌ Sync failed:', error);
    process.exit(1);
  }
}

main();
