import * as pdfParse from 'pdf-parse';
import { invokeLLM } from './_core/llm';
import axios from 'axios';

/**
 * Extract text from PDF file
 */
export async function extractTextFromPDF(pdfUrl: string): Promise<string> {
  try {
    // Download PDF
    const response = await axios.get(pdfUrl, {
      responseType: 'arraybuffer',
    });
    
    const pdfBuffer = Buffer.from(response.data);
    
    // Extract text
    const data = await (pdfParse as any).default(pdfBuffer);
    
    return data.text;
  } catch (error) {
    console.error('[PDF] Failed to extract text:', error);
    throw new Error('Falha ao extrair texto do PDF');
  }
}

interface ArticleAnalysis {
  title: string;
  abstract: string;
  keywords: string[];
  researchArea: string;
  methodology: string;
  academicLevel: 'undergraduate' | 'masters' | 'doctorate' | 'postdoctorate';
}

/**
 * Analyze article content using AI
 */
export async function analyzeArticleWithAI(text: string): Promise<ArticleAnalysis> {
  // Limit text to first 15000 characters to avoid token limits
  const limitedText = text.substring(0, 15000);
  
  const systemPrompt = `Você é um especialista em análise de artigos científicos. Sua tarefa é extrair informações estruturadas de artigos acadêmicos em português ou inglês.

Analise o texto fornecido e extraia:
1. Título do artigo
2. Resumo/Abstract (máximo 500 palavras)
3. Palavras-chave (5-10 palavras)
4. Área de pesquisa principal
5. Metodologia utilizada (qualitativa, quantitativa, mista, revisão, experimental, etc.)
6. Nível acadêmico estimado (graduação, mestrado, doutorado, pós-doutorado)

Responda APENAS com um JSON válido no seguinte formato:
{
  "title": "Título do artigo",
  "abstract": "Resumo do artigo",
  "keywords": ["palavra1", "palavra2", "palavra3"],
  "researchArea": "Área de pesquisa",
  "methodology": "Metodologia",
  "academicLevel": "masters"
}

Valores válidos para academicLevel: "undergraduate", "masters", "doctorate", "postdoctorate"`;

  try {
    const response = await invokeLLM({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Analise o seguinte artigo científico:\n\n${limitedText}` },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'article_analysis',
          strict: true,
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string', description: 'Título do artigo' },
              abstract: { type: 'string', description: 'Resumo do artigo' },
              keywords: {
                type: 'array',
                items: { type: 'string' },
                description: 'Lista de palavras-chave',
              },
              researchArea: { type: 'string', description: 'Área de pesquisa principal' },
              methodology: { type: 'string', description: 'Metodologia utilizada' },
              academicLevel: {
                type: 'string',
                enum: ['undergraduate', 'masters', 'doctorate', 'postdoctorate'],
                description: 'Nível acadêmico estimado',
              },
            },
            required: ['title', 'abstract', 'keywords', 'researchArea', 'methodology', 'academicLevel'],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0]?.message?.content;
    if (!content || typeof content !== 'string') {
      throw new Error('Resposta vazia da IA');
    }

    const analysis: ArticleAnalysis = JSON.parse(content);
    
    return analysis;
  } catch (error) {
    console.error('[AI Analysis] Failed to analyze article:', error);
    throw new Error('Falha ao analisar artigo com IA');
  }
}

interface JournalRecommendation {
  journalName: string;
  issn?: string;
  publisher?: string;
  impactFactor?: string;
  scope?: string;
  submissionUrl?: string;
  matchScore: number;
  reasoning: string;
}

/**
 * Generate journal recommendations based on article analysis
 */
export async function generateJournalRecommendations(
  analysis: ArticleAnalysis
): Promise<JournalRecommendation[]> {
  const systemPrompt = `Você é um especialista em publicações científicas e conhece as principais revistas acadêmicas brasileiras e internacionais.

Sua tarefa é recomendar 5 revistas científicas adequadas para submissão de um artigo, baseado nas características do artigo fornecidas.

Considere:
- Área de pesquisa e escopo da revista
- Nível acadêmico do trabalho
- Metodologia utilizada
- Palavras-chave e temas
- Revistas de acesso aberto e pagas
- Revistas brasileiras e internacionais

Para cada revista, forneça:
- Nome completo da revista
- ISSN (se conhecido)
- Editora/Publisher
- Fator de impacto aproximado (se conhecido)
- Escopo da revista
- URL de submissão (se conhecida)
- Score de compatibilidade (0-100)
- Justificativa da recomendação

Responda APENAS com um JSON válido.`;

  const userPrompt = `Recomende 5 revistas científicas para o seguinte artigo:

Título: ${analysis.title}
Área de Pesquisa: ${analysis.researchArea}
Palavras-chave: ${analysis.keywords.join(', ')}
Metodologia: ${analysis.methodology}
Nível Acadêmico: ${analysis.academicLevel}

Resumo:
${analysis.abstract.substring(0, 500)}`;

  try {
    const response = await invokeLLM({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'journal_recommendations',
          strict: true,
          schema: {
            type: 'object',
            properties: {
              recommendations: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    journalName: { type: 'string' },
                    issn: { type: 'string' },
                    publisher: { type: 'string' },
                    impactFactor: { type: 'string' },
                    scope: { type: 'string' },
                    submissionUrl: { type: 'string' },
                    matchScore: { type: 'integer', minimum: 0, maximum: 100 },
                    reasoning: { type: 'string' },
                  },
                  required: ['journalName', 'matchScore', 'reasoning'],
                  additionalProperties: false,
                },
              },
            },
            required: ['recommendations'],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0]?.message?.content;
    if (!content || typeof content !== 'string') {
      throw new Error('Resposta vazia da IA');
    }

    const result: { recommendations: JournalRecommendation[] } = JSON.parse(content);
    
    return result.recommendations;
  } catch (error) {
    console.error('[AI Recommendations] Failed to generate recommendations:', error);
    throw new Error('Falha ao gerar recomendações de revistas');
  }
}
