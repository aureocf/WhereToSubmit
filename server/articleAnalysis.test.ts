import { describe, expect, it } from "vitest";
import { extractTextFromPDF, analyzeArticleWithAI } from "./articleAnalysis";

describe("Article Analysis", () => {
  it("should extract text from PDF URL", async () => {
    // Using Bitcoin whitepaper as test PDF
    const pdfUrl = "https://bitcoin.org/bitcoin.pdf";
    
    const text = await extractTextFromPDF(pdfUrl);
    
    expect(text).toBeDefined();
    expect(text.length).toBeGreaterThan(100);
    expect(text).toContain("Bitcoin"); // Should contain the word Bitcoin
  }, 60000); // 60 second timeout for PDF download and parsing

  it("should analyze article text with AI", async () => {
    const sampleText = `
      Título: Análise de Algoritmos de Machine Learning para Classificação de Dados Médicos
      
      Resumo: Este estudo investiga a aplicação de algoritmos de aprendizado de máquina 
      na classificação de dados médicos, com foco em diagnóstico de doenças cardiovasculares. 
      Utilizamos técnicas de Random Forest, Support Vector Machines e Redes Neurais para 
      analisar um conjunto de dados com 10.000 registros de pacientes. Os resultados 
      demonstram que o modelo de Random Forest alcançou a maior acurácia (92.5%), 
      seguido por SVM (89.3%) e Redes Neurais (87.1%).
      
      Palavras-chave: machine learning, classificação, dados médicos, diagnóstico, 
      doenças cardiovasculares
      
      1. Introdução
      O uso de técnicas de aprendizado de máquina tem crescido exponencialmente na área 
      médica nos últimos anos...
      
      2. Metodologia
      Utilizamos uma abordagem quantitativa experimental, com validação cruzada k-fold...
    `;
    
    const analysis = await analyzeArticleWithAI(sampleText);
    
    expect(analysis).toBeDefined();
    expect(analysis.title).toBeDefined();
    expect(analysis.title.length).toBeGreaterThan(10);
    expect(analysis.abstract).toBeDefined();
    expect(analysis.keywords).toBeDefined();
    expect(analysis.keywords.length).toBeGreaterThan(0);
    expect(analysis.researchArea).toBeDefined();
    expect(analysis.methodology).toBeDefined();
    expect(['undergraduate', 'masters', 'doctorate', 'postdoctorate']).toContain(analysis.academicLevel);
  }, 60000); // 60 second timeout for AI analysis

  it("should handle empty PDF gracefully", async () => {
    // Test with invalid URL
    await expect(
      extractTextFromPDF("https://example.com/nonexistent.pdf")
    ).rejects.toThrow();
  }, 30000);
});
