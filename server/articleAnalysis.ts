import { invokeLLM } from './_core/llm';
import { exec } from 'child_process';
import { promisify } from 'util';
import { writeFile, unlink } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { nanoid } from 'nanoid';
import mammoth from 'mammoth';

const execAsync = promisify(exec);

/**
 * Extract text from PDF file using pdftotext (poppler-utils)
 */
export async function extractTextFromPDF(pdfUrl: string): Promise<string> {
  let tempPdfPath: string | null = null;
  let tempTxtPath: string | null = null;
  let isLocalFile = false;
  
  try {
    // Check if it's a local file path or URL
    if (pdfUrl.startsWith('file://') || pdfUrl.startsWith('/')) {
      // Local file
      isLocalFile = true;
      tempPdfPath = pdfUrl.replace('file://', '');
    } else {
      // Download PDF from URL (signed URLs don't need auth headers)
      console.log('[PDF] Downloading from signed URL');
      const response = await fetch(pdfUrl, {
        method: 'GET',
        headers: {
          'User-Agent': 'WhereToSubmit/1.0'
        }
      });
      if (!response.ok) {
        console.error('[PDF] Download failed:', response.status, response.statusText);
        throw new Error(`Failed to download PDF: ${response.statusText}`);
      }
      console.log('[PDF] Download successful');
      
      const pdfBuffer = Buffer.from(await response.arrayBuffer());
      
      // Create temp file paths
      const tempId = nanoid();
      tempPdfPath = join(tmpdir(), `article-${tempId}.pdf`);
      
      // Save PDF to temp file
      await writeFile(tempPdfPath, pdfBuffer);
    }
    
    // Create temp txt path
    const tempId = nanoid();
    tempTxtPath = join(tmpdir(), `article-${tempId}.txt`);
    
    // Extract text using pdftotext
    console.log('[PDF] Running pdftotext command...');
    try {
      const { stdout, stderr } = await execAsync(`pdftotext "${tempPdfPath}" "${tempTxtPath}"`);
      if (stderr) {
        console.warn('[PDF] pdftotext warnings:', stderr);
      }
      console.log('[PDF] pdftotext completed successfully');
    } catch (cmdError: any) {
      console.error('[PDF] pdftotext command failed:', cmdError.message);
      // Continue anyway - file might have been created
    }
    
    // Check if output file exists
    const fs = await import('fs/promises');
    try {
      await fs.access(tempTxtPath);
      console.log('[PDF] Output file exists, reading...');
    } catch {
      console.error('[PDF] Output file was not created by pdftotext');
      throw new Error('pdftotext não conseguiu criar arquivo de saída');
    }
    
    // Read extracted text
    const textBuffer = await fs.readFile(tempTxtPath);
    const text = textBuffer.toString('utf-8').trim();
    
    console.log(`[PDF] Read ${text.length} characters from output file`);
    
    if (!text || text.length === 0) {
      throw new Error('PDF não contém texto extraível (arquivo vazio ou apenas imagens)');
    }
    
    console.log(`[PDF] Successfully extracted ${text.length} characters from PDF`);
    return text;
    
  } catch (error) {
    console.error('[PDF] Failed to extract text:', error);
    throw new Error('Falha ao extrair texto do PDF');
  } finally {
    // Clean up temp files (but not local files)
    try {
      if (tempPdfPath && !isLocalFile) await unlink(tempPdfPath);
      if (tempTxtPath) await unlink(tempTxtPath);
    } catch (cleanupError) {
      console.warn('[PDF] Failed to clean up temp files:', cleanupError);
    }
  }
}

/**
 * Extract text from DOCX file using mammoth
 */
export async function extractTextFromDOCX(docxUrl: string): Promise<string> {
  let tempDocxPath: string | null = null;
  
  try {
    // Download DOCX to temp file
    const response = await fetch(docxUrl);
    if (!response.ok) {
      throw new Error(`Failed to download DOCX: ${response.statusText}`);
    }
    
    const docxBuffer = Buffer.from(await response.arrayBuffer());
    
    // Create temp file path
    const tempId = nanoid();
    tempDocxPath = join(tmpdir(), `article-${tempId}.docx`);
    
    // Save DOCX to temp file
    await writeFile(tempDocxPath, docxBuffer);
    
    // Extract text using mammoth
    const result = await mammoth.extractRawText({ path: tempDocxPath });
    const text = result.value.trim();
    
    if (!text || text.length === 0) {
      throw new Error('DOCX não contém texto extraível');
    }
    
    console.log(`[DOCX] Successfully extracted ${text.length} characters from DOCX`);
    return text;
    
  } catch (error) {
    console.error('[DOCX] Failed to extract text:', error);
    throw new Error('Falha ao extrair texto do DOCX');
  } finally {
    // Clean up temp file
    try {
      if (tempDocxPath) await unlink(tempDocxPath);
    } catch (cleanupError) {
      console.warn('[DOCX] Failed to clean up temp file:', cleanupError);
    }
  }
}

/**
 * Extract text from article file (PDF or DOCX)
 */
export async function extractTextFromArticle(fileUrl: string, mimeType: string): Promise<string> {
  if (mimeType === 'application/pdf') {
    return extractTextFromPDF(fileUrl);
  } else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return extractTextFromDOCX(fileUrl);
  } else {
    throw new Error(`Tipo de arquivo não suportado: ${mimeType}`);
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
 * Analyze article text with AI to extract metadata
 */
export async function analyzeArticleWithAI(text: string): Promise<ArticleAnalysis> {
  try {
    // Limit text to first 30000 characters to avoid token limits
    // This is enough to capture title, abstract, methodology, and keywords
    const truncatedText = text.substring(0, 30000);
    
    const response = await invokeLLM({
      messages: [
        {
          role: 'system',
          content: 'Você é um assistente especializado em análise de artigos científicos. Extraia informações estruturadas do texto fornecido e retorne em formato JSON.'
        },
        {
          role: 'user',
          content: `Analise o seguinte artigo científico e extraia as seguintes informações em formato JSON:

Artigo:
${truncatedText}

Retorne um JSON com a seguinte estrutura:
{
  "title": "título do artigo",
  "abstract": "resumo do artigo (máximo 300 palavras)",
  "keywords": ["palavra1", "palavra2", "palavra3"],
  "researchArea": "área de pesquisa principal",
  "methodology": "metodologia utilizada",
  "academicLevel": "undergraduate" | "masters" | "doctorate" | "postdoctorate"
}

Se alguma informação não estiver clara, faça uma inferência baseada no conteúdo.`
        }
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
                description: 'Palavras-chave do artigo'
              },
              researchArea: { type: 'string', description: 'Área de pesquisa' },
              methodology: { type: 'string', description: 'Metodologia utilizada' },
              academicLevel: {
                type: 'string',
                enum: ['undergraduate', 'masters', 'doctorate', 'postdoctorate'],
                description: 'Nível acadêmico do artigo'
              }
            },
            required: ['title', 'abstract', 'keywords', 'researchArea', 'methodology', 'academicLevel'],
            additionalProperties: false
          }
        }
      }
    });

    const content = response.choices[0].message.content;
    if (!content || typeof content !== 'string') {
      throw new Error('AI returned empty response');
    }

    const analysis = JSON.parse(content) as ArticleAnalysis;
    console.log('[AI] Article analysis completed:', analysis.title);
    
    return analysis;
  } catch (error) {
    console.error('[AI] Failed to analyze article:', error);
    throw new Error('Falha ao analisar artigo com IA');
  }
}
interface JournalRecommendation {
  journalName: string;
  issn?: string;
  publisher?: string;
  impactFactor?: number;
  scope?: string;
  submissionUrl?: string;
  matchScore: number;
  reasoning: string;
  publicationTime?: string; // Tempo médio de publicação (ex: "3-6 meses")
  qualis?: string; // Classificação Qualis (ex: "A1", "B2")
  rejectionRate?: number; // Taxa de rejeição (0-100)
  publicationFeeUSD?: number; // Taxa de publicação em USD
}

/**
 * Generate journal recommendations based on article analysis
 */
export async function generateJournalRecommendations(
  analysis: ArticleAnalysis
): Promise<JournalRecommendation[]> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: 'system',
          content: 'Você é um especialista em publicações acadêmicas e conhece bem o cenário de revistas científicas internacionais e brasileiras.'
        },
        {
          role: 'user',
          content: `Com base na análise do artigo abaixo, recomende entre 25 a 50 revistas científicas adequadas para submissão:

Título: ${analysis.title}
Área de Pesquisa: ${analysis.researchArea}
Metodologia: ${analysis.methodology}
Nível Acadêmico: ${analysis.academicLevel}
Palavras-chave: ${analysis.keywords.join(', ')}

Retorne um JSON com a seguinte estrutura (array de 25 a 50 recomendações):
[
  {
    "journalName": "nome da revista",
    "issn": "ISSN da revista (use '0000-0000' se desconhecido)",
    "publisher": "editora",
    "impactFactor": fator de impacto (número, use 0 se desconhecido),
    "scope": "escopo e foco da revista",
    "submissionUrl": "URL de submissão (use 'https://example.com' se desconhecido)",
    "matchScore": pontuação de compatibilidade de 0 a 100,
    "reasoning": "justificativa da recomendação",
    "publicationTime": "tempo médio entre envio e publicação (ex: '3-6 meses', '6-12 meses')",
    "qualis": "classificação Qualis brasileira (ex: 'A1', 'A2', 'B1', 'B2', use 'N/A' se não aplicável)",
    "rejectionRate": taxa de rejeição em porcentagem de 0 a 100 (seja realista: revistas top tier 85-95%, alto impacto 70-85%, médio impacto 50-70%, baixo impacto 30-50%),
    "publicationFeeUSD": taxa de publicação em dólares (número, use 0 para revistas gratuitas)
  }
]

IMPORTANTE: 
- Todos os campos são obrigatórios. Se não souber um valor exato, use estimativas razoáveis.
- Priorize revistas de acesso aberto e com boa reputação na área.
- Inclua tanto revistas internacionais quanto brasileiras quando relevante.
- Para revistas brasileiras, sempre inclua a classificação Qualis.
- Retorne entre 25 e 50 recomendações ordenadas por relevância (matchScore).
- Inclua uma variedade de revistas: alto impacto, médio impacto e acesso aberto.
- Para revistas brasileiras, SEMPRE inclua a classificação Qualis correta.
- TAXAS DE REJEIÇÃO REALISTAS: Nature/Science (90-95%), revistas Q1 (75-85%), Q2 (60-75%), Q3 (45-60%), Q4 (30-50%). Seja conservador e realista.

ADEQUAÇÃO POR NÍVEL ACADÊM ICO:
- GRADUAÇÃO (undergraduate): Priorize revistas B3 e B4 (mais acessíveis para iniciantes). Inclua algumas B1/B2 como desafio. Evite A1/A2 (muito competitivas). Foque em revistas com taxas de rejeição menores (30-50%) e tempos de publicação mais rápidos.
- MESTRADO (masters): Foco principal em B1, B2, B3. Inclua algumas A3, A4 como opções ambiciosas. Poucas B4. Taxas de rejeição moderadas (40-65%).
- DOUTORADO (doctorate): Priorize A1, A2, A3 (alto impacto). Inclua algumas B1 como alternativas seguras. Evite B3/B4. Aceite taxas de rejeição mais altas (60-85%).
- PÓS-DOUTORADO (postdoctorate): Foco exclusivo em A1 e A2 (máximo impacto). Apenas revistas top-tier e de alto prestígio internacional. Taxas de rejeição altas (75-95%) são aceitáveis.

IMPORTANTE: NUNCA recomende revistas classificadas como Qualis C. Apenas A1, A2, A3, A4, B1, B2, B3, B4 ou N/A (para revistas internacionais sem classificação Qualis).`
        }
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
                    impactFactor: { type: 'number' },
                    scope: { type: 'string' },
                    submissionUrl: { type: 'string' },
                    matchScore: { type: 'number' },
                    reasoning: { type: 'string' },
                    publicationTime: { type: 'string' },
                    qualis: { type: 'string' },
                    rejectionRate: { type: 'number' },
                    publicationFeeUSD: { type: 'number' }
                  },
                  required: ['journalName', 'issn', 'publisher', 'impactFactor', 'scope', 'submissionUrl', 'matchScore', 'reasoning', 'publicationTime', 'qualis', 'rejectionRate', 'publicationFeeUSD'],
                  additionalProperties: false
                }
              }
            },
            required: ['recommendations'],
            additionalProperties: false
          }
        }
      }
    });

    const content = response.choices[0].message.content;
    if (!content || typeof content !== 'string') {
      throw new Error('AI returned empty response');
    }

    const result = JSON.parse(content) as { recommendations: JournalRecommendation[] };
    console.log(`[AI] Generated ${result.recommendations.length} journal recommendations`);
    
    return result.recommendations;
  } catch (error) {
    console.error('[AI] Failed to generate recommendations:', error);
    throw new Error('Falha ao gerar recomendações de revistas');
  }
}
