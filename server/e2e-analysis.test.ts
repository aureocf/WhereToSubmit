import { describe, it, expect } from 'vitest';
import { extractTextFromPDF } from './articleAnalysis';
import { analyzeArticleWithAI } from './articleAnalysis';

describe('End-to-End Article Analysis', () => {
  it('should complete full analysis flow with user PDF', async () => {
    const pdfPath = '/home/ubuntu/upload/TCCCINDYSEGUNDAVERSAO.pdf';
    
    console.log('📄 Step 1: Extracting text from PDF...');
    const text = await extractTextFromPDF(pdfPath);
    
    expect(text).toBeDefined();
    expect(text.length).toBeGreaterThan(100);
    console.log(`✅ Extracted ${text.length} characters`);
    
    console.log('\n🤖 Step 2: Analyzing article with AI...');
    const analysis = await analyzeArticleWithAI(text);
    
    expect(analysis).toBeDefined();
    expect(analysis.title).toBeDefined();
    expect(analysis.abstract).toBeDefined();
    expect(analysis.keywords).toBeDefined();
    expect(analysis.researchArea).toBeDefined();
    
    console.log('\n✅ Analysis Results:');
    console.log(`Title: ${analysis.title}`);
    console.log(`Research Area: ${analysis.researchArea}`);
    console.log(`Keywords: ${analysis.keywords.join(', ')}`);
    console.log(`Academic Level: ${analysis.academicLevel}`);
    console.log(`Abstract: ${analysis.abstract.substring(0, 200)}...`);
    
    console.log('\n🎉 Full analysis completed successfully!');
  }, 60000); // 60 second timeout for AI analysis
});
