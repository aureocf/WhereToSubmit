import { describe, it, expect } from 'vitest';
import { extractTextFromPDF, analyzeArticleWithAI } from './articleAnalysis';
import { writeFile } from 'fs/promises';

describe('Real Article Analysis', () => {
  it('should extract text from user PDF', async () => {
    // Use local file for testing
    const pdfPath = 'file:///tmp/test-article.pdf';
    
    const text = await extractTextFromPDF(pdfPath);
    
    expect(text).toBeDefined();
    expect(text.length).toBeGreaterThan(100);
    expect(text).toContain('MIOPATIA MIOFIBRILAR');
    
    console.log(`✅ Extracted ${text.length} characters from PDF`);
    console.log(`First 200 chars: ${text.substring(0, 200)}`);
  }, 30000);

  it('should analyze user article with AI', async () => {
    // First extract text
    const pdfPath = 'file:///tmp/test-article.pdf';
    const text = await extractTextFromPDF(pdfPath);
    
    // Then analyze with AI
    const analysis = await analyzeArticleWithAI(text);
    
    expect(analysis).toBeDefined();
    expect(analysis.title).toBeDefined();
    expect(analysis.abstract).toBeDefined();
    expect(analysis.keywords).toBeDefined();
    expect(analysis.researchArea).toBeDefined();
    expect(analysis.methodology).toBeDefined();
    expect(analysis.academicLevel).toBeDefined();
    
    console.log('✅ AI Analysis Results:');
    console.log(`Title: ${analysis.title}`);
    console.log(`Research Area: ${analysis.researchArea}`);
    console.log(`Methodology: ${analysis.methodology}`);
    console.log(`Academic Level: ${analysis.academicLevel}`);
    console.log(`Keywords: ${analysis.keywords}`);
    console.log(`Abstract (first 200 chars): ${analysis.abstract.substring(0, 200)}`);
    
    // Save full analysis for review
    await writeFile('/tmp/analysis-result.json', JSON.stringify(analysis, null, 2));
    console.log('✅ Full analysis saved to /tmp/analysis-result.json');
  }, 60000);
});
