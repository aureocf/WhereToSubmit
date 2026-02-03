import { exec } from 'child_process';
import { promisify } from 'util';
import { writeFileSync, unlinkSync, readFileSync } from 'fs';
import { nanoid } from 'nanoid';

const execAsync = promisify(exec);

interface ArticleData {
  title: string | null;
  abstract: string | null;
  keywords: string | null;
  researchArea: string | null;
  academicLevel: string | null;
}

interface RecommendationData {
  journalName: string;
  qualis: string | null;
  impactFactor: string | null;
  rejectionRate: number | null;
  publicationTime: string | null;
  matchScore: number | null;
  publicationFeeUSD: string | null;
  publicationFeeBRL: string | null;
  reasoning: string | null;
  submissionUrl: string | null;
}

/**
 * Format academic level for display
 */
function formatAcademicLevel(level: string | null): string {
  if (!level) return 'Não informado';
  
  const levelMap: Record<string, string> = {
    undergraduate: 'Graduação',
    masters: 'Mestrado',
    doctorate: 'Doutorado',
    postdoctorate: 'Pós-Doutorado',
  };
  return levelMap[level] || level;
}

/**
 * Generate PDF report with article recommendations
 */
export async function generateRecommendationsPDF(
  article: ArticleData,
  recommendations: RecommendationData[]
): Promise<Buffer> {
  const tempId = nanoid();
  const markdownPath = `/tmp/recommendations-${tempId}.md`;
  const pdfPath = `/tmp/recommendations-${tempId}.pdf`;

  try {
    // Generate Markdown content
    let markdown = `# Relatório de Recomendações de Revistas Científicas

---

## Dados do Artigo

**Título:** ${article.title || 'Não informado'}

**Área de Pesquisa:** ${article.researchArea || 'Não informada'}

**Nível Acadêmico:** ${formatAcademicLevel(article.academicLevel)}

`;

    if (article.abstract) {
      markdown += `**Resumo:**\n\n${article.abstract}\n\n`;
    }

    if (article.keywords) {
      markdown += `**Palavras-chave:** ${article.keywords}\n\n`;
    }

    markdown += `---

## Revistas Recomendadas

Total de recomendações: **${recommendations.length}**

`;

    // Add each recommendation
    recommendations.forEach((rec, index) => {
      markdown += `### ${index + 1}. ${rec.journalName}

`;

      // Create info table
      markdown += `| Informação | Valor |\n`;
      markdown += `|------------|-------|\n`;
      
      if (rec.qualis) {
        markdown += `| **Qualis** | ${rec.qualis} |\n`;
      }
      
      if (rec.impactFactor) {
        markdown += `| **Fator de Impacto (JCR)** | ${rec.impactFactor} |\n`;
      }
      
      if (rec.matchScore !== null) {
        markdown += `| **Score de Compatibilidade** | ${rec.matchScore}% |\n`;
      }
      
      if (rec.rejectionRate !== null) {
        markdown += `| **Taxa de Rejeição** | ${rec.rejectionRate}% |\n`;
      }
      
      if (rec.publicationTime) {
        markdown += `| **Tempo de Publicação** | ${rec.publicationTime} |\n`;
      }
      
      if (rec.publicationFeeUSD) {
        markdown += `| **Taxa de Publicação (USD)** | ${rec.publicationFeeUSD} |\n`;
      }
      
      if (rec.publicationFeeBRL) {
        markdown += `| **Taxa de Publicação (BRL)** | ${rec.publicationFeeBRL} |\n`;
      }

      markdown += `\n`;

      if (rec.reasoning) {
        markdown += `**Justificativa:**\n\n${rec.reasoning}\n\n`;
      }

      if (rec.submissionUrl) {
        markdown += `**URL de Submissão:** ${rec.submissionUrl}\n\n`;
      }

      markdown += `---\n\n`;
    });

    // Add footer
    markdown += `\n\n---

*Relatório gerado por WhereToSubmit - ${new Date().toLocaleDateString('pt-BR')}*

*Este relatório foi gerado automaticamente com base na análise do seu artigo científico. As recomendações são sugestões e devem ser avaliadas considerando os objetivos específicos da sua pesquisa.*
`;

    // Write markdown to file
    writeFileSync(markdownPath, markdown, 'utf-8');

    // Convert markdown to PDF using manus-md-to-pdf utility
    await execAsync(`manus-md-to-pdf ${markdownPath} ${pdfPath}`);

    // Read PDF file
    const pdfBuffer = readFileSync(pdfPath);

    // Cleanup temp files
    unlinkSync(markdownPath);
    unlinkSync(pdfPath);

    return pdfBuffer;
  } catch (error) {
    // Cleanup on error
    try {
      unlinkSync(markdownPath);
    } catch {}
    try {
      unlinkSync(pdfPath);
    } catch {}

    console.error('[PDF Generator] Error generating PDF:', error);
    throw new Error('Falha ao gerar PDF. Tente novamente.');
  }
}
