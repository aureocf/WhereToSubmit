import jsPDF from 'jspdf';

interface ArticleData {
  title: string;
  abstract: string;
  researchArea: string;
  methodology: string;
  keywords: string;
  academicLevel: string;
  uploadedAt: Date;
}

interface Recommendation {
  journalName: string;
  issn: string | null;
  publisher: string | null;
  impactFactor: string | null;
  scope: string | null;
  submissionUrl: string | null;
  matchScore: number | null;
  reasoning: string | null;
  publicationTime: string | null;
  qualis: string | null;
  rejectionRate: number | null;
  publicationFeeUSD: string | null;
  publicationFeeBRL: string | null;
}

export function generatePDFReport(
  article: ArticleData,
  recommendations: Recommendation[],
  userName: string
): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  let yPosition = margin;

  // Helper function to add text with word wrap
  const addText = (text: string, fontSize: number, isBold: boolean = false, color: [number, number, number] = [0, 0, 0]) => {
    doc.setFontSize(fontSize);
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    doc.setTextColor(...color);
    
    const lines = doc.splitTextToSize(text, contentWidth);
    
    // Check if we need a new page
    if (yPosition + (lines.length * fontSize * 0.4) > pageHeight - margin) {
      doc.addPage();
      yPosition = margin;
    }
    
    doc.text(lines, margin, yPosition);
    yPosition += lines.length * fontSize * 0.4 + 5;
  };

  // Header
  doc.setFillColor(37, 99, 235); // Blue
  doc.rect(0, 0, pageWidth, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('WhereToSubmit', margin, 25);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Relatório de Análise de Artigo Científico', margin, 33);
  
  yPosition = 55;

  // Title
  addText(`Relatório de Análise`, 18, true, [37, 99, 235]);
  yPosition += 5;

  // Date and User
  const dateStr = new Date().toLocaleDateString('pt-BR', { 
    day: '2-digit', 
    month: 'long', 
    year: 'numeric' 
  });
  addText(`Gerado em: ${dateStr}`, 10, false, [107, 114, 128]);
  addText(`Pesquisador: ${userName}`, 10, false, [107, 114, 128]);
  yPosition += 10;

  // Article Information Section
  addText('1. Informações do Artigo', 16, true, [37, 99, 235]);
  yPosition += 3;
  
  addText(`Título: ${article.title}`, 11, true);
  addText(`Área de Pesquisa: ${article.researchArea}`, 10);
  addText(`Metodologia: ${article.methodology}`, 10);
  addText(`Nível Acadêmico: ${article.academicLevel}`, 10);
  addText(`Palavras-chave: ${article.keywords}`, 10);
  yPosition += 5;

  addText('Resumo:', 11, true);
  addText(article.abstract, 10);
  yPosition += 10;

  // Recommendations Section
  addText(`2. Recomendações de Revistas Científicas (${recommendations.length})`, 16, true, [37, 99, 235]);
  yPosition += 5;

  recommendations.forEach((rec, index) => {
    // Check if we need a new page for this recommendation
    if (yPosition > pageHeight - 80) {
      doc.addPage();
      yPosition = margin;
    }

    // Recommendation number and title
    addText(`${index + 1}. ${rec.journalName}`, 12, true);
    
    // Compatibility score
    if (rec.matchScore !== null) {
      doc.setFillColor(240, 249, 255);
      doc.roundedRect(margin, yPosition, 60, 8, 2, 2, 'F');
      doc.setTextColor(37, 99, 235);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text(`${rec.matchScore}% compatível`, margin + 3, yPosition + 5.5);
    }
    yPosition += 12;
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'normal');

    // Publisher and ISSN
    if (rec.publisher) {
      addText(`Editora: ${rec.publisher}`, 10);
    }
    if (rec.issn) {
      addText(`ISSN: ${rec.issn}`, 10);
    }
    if (rec.impactFactor) {
      addText(`Fator de Impacto: ${rec.impactFactor}`, 10);
    }
    if (rec.qualis) {
      addText(`Qualis: ${rec.qualis}`, 10);
    }
    if (rec.publicationTime) {
      addText(`Tempo de Publicação: ${rec.publicationTime}`, 10);
    }
    if (rec.rejectionRate !== null) {
      addText(`Taxa de Rejeição: ${rec.rejectionRate}%`, 10);
    }
    if (rec.publicationFeeBRL) {
      addText(`Preço de Publicação: ${rec.publicationFeeBRL}`, 10);
    }
    
    // Scope
    if (rec.scope) {
      addText(`Escopo: ${rec.scope}`, 10);
    }
    
    yPosition += 3;

    // Reasoning box
    if (rec.reasoning) {
      doc.setFillColor(240, 249, 255);
      const reasoningLines = doc.splitTextToSize(rec.reasoning, contentWidth - 10);
      const boxHeight = reasoningLines.length * 4 + 10;
      
      if (yPosition + boxHeight > pageHeight - margin) {
        doc.addPage();
        yPosition = margin;
      }
      
      doc.roundedRect(margin, yPosition, contentWidth, boxHeight, 3, 3, 'F');
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text('Por que recomendamos:', margin + 5, yPosition + 7);
      doc.setFont('helvetica', 'normal');
      doc.text(reasoningLines, margin + 5, yPosition + 13);
      yPosition += boxHeight + 5;
    }

    // Submission URL
    if (rec.submissionUrl) {
      doc.setTextColor(37, 99, 235);
      doc.setFontSize(9);
      doc.textWithLink('Acessar página de submissão', margin, yPosition, { url: rec.submissionUrl });
      yPosition += 7;
    }
    
    doc.setTextColor(0, 0, 0);
    yPosition += 10;
  });

  // Footer on last page
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text(
      `Página ${i} de ${totalPages}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );
    doc.text(
      'WhereToSubmit - Encontre a revista científica ideal para seu artigo',
      pageWidth / 2,
      pageHeight - 5,
      { align: 'center' }
    );
  }

  // Save the PDF
  const fileName = `WhereToSubmit_${article.title.replace(/[^a-z0-9]/gi, '_').substring(0, 30)}_${Date.now()}.pdf`;
  doc.save(fileName);
}
