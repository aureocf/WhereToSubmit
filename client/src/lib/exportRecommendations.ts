interface JournalRecommendation {
  id: number;
  journalName: string;
  issn: string | null;
  publisher: string | null;
  impactFactor: string | null;
  scope: string | null;
  submissionUrl: string | null;
  matchScore: number | null;
  reasoning: string | null;
}

interface ExportOptions {
  includeISSN?: boolean;
  includePublisher?: boolean;
  includeImpactFactor?: boolean;
  includeScope?: boolean;
  includeSubmissionUrl?: boolean;
  includeMatchScore?: boolean;
  includeReasoning?: boolean;
}

/**
 * Export recommendations to CSV format
 */
export function exportToCSV(
  recommendations: JournalRecommendation[],
  articleTitle: string,
  options: ExportOptions = {}
): void {
  const {
    includeISSN = true,
    includePublisher = true,
    includeImpactFactor = true,
    includeScope = true,
    includeSubmissionUrl = true,
    includeMatchScore = true,
    includeReasoning = true,
  } = options;

  // Build CSV header
  const headers = ['Revista'];
  if (includeISSN) headers.push('ISSN');
  if (includePublisher) headers.push('Editora');
  if (includeImpactFactor) headers.push('Impact Factor');
  if (includeMatchScore) headers.push('Match Score (%)');
  if (includeScope) headers.push('Escopo');
  if (includeReasoning) headers.push('Justificativa');
  if (includeSubmissionUrl) headers.push('URL de Submissão');

  // Build CSV rows
  const rows = recommendations.map((rec) => {
    const row = [escapeCSV(rec.journalName)];
    if (includeISSN) row.push(escapeCSV(rec.issn || '—'));
    if (includePublisher) row.push(escapeCSV(rec.publisher || '—'));
    if (includeImpactFactor) row.push(escapeCSV(rec.impactFactor || '—'));
    if (includeMatchScore) row.push(rec.matchScore?.toString() || '—');
    if (includeScope) row.push(escapeCSV(rec.scope || '—'));
    if (includeReasoning) row.push(escapeCSV(rec.reasoning || '—'));
    if (includeSubmissionUrl) row.push(escapeCSV(rec.submissionUrl || '—'));
    return row.join(',');
  });

  // Combine header and rows
  const csv = [headers.join(','), ...rows].join('\n');

  // Create and download file
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `recomendacoes_${sanitizeFilename(articleTitle)}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Export recommendations to Excel format (using HTML table trick)
 */
export function exportToExcel(
  recommendations: JournalRecommendation[],
  articleTitle: string,
  options: ExportOptions = {}
): void {
  const {
    includeISSN = true,
    includePublisher = true,
    includeImpactFactor = true,
    includeScope = true,
    includeSubmissionUrl = true,
    includeMatchScore = true,
    includeReasoning = true,
  } = options;

  // Build HTML table
  let html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
    <head>
      <meta charset="utf-8">
      <style>
        table { border-collapse: collapse; width: 100%; }
        th { background-color: #4F46E5; color: white; font-weight: bold; padding: 10px; border: 1px solid #ddd; }
        td { padding: 8px; border: 1px solid #ddd; }
        tr:nth-child(even) { background-color: #f9fafb; }
      </style>
    </head>
    <body>
      <h2>Recomendações de Revistas - ${escapeHTML(articleTitle)}</h2>
      <table>
        <thead>
          <tr>
            <th>Revista</th>
            ${includeISSN ? '<th>ISSN</th>' : ''}
            ${includePublisher ? '<th>Editora</th>' : ''}
            ${includeImpactFactor ? '<th>Impact Factor</th>' : ''}
            ${includeMatchScore ? '<th>Match Score (%)</th>' : ''}
            ${includeScope ? '<th>Escopo</th>' : ''}
            ${includeReasoning ? '<th>Justificativa</th>' : ''}
            ${includeSubmissionUrl ? '<th>URL de Submissão</th>' : ''}
          </tr>
        </thead>
        <tbody>
  `;

  recommendations.forEach((rec) => {
    html += '<tr>';
    html += `<td>${escapeHTML(rec.journalName)}</td>`;
    if (includeISSN) html += `<td>${escapeHTML(rec.issn || '—')}</td>`;
    if (includePublisher) html += `<td>${escapeHTML(rec.publisher || '—')}</td>`;
    if (includeImpactFactor) html += `<td>${escapeHTML(rec.impactFactor || '—')}</td>`;
    if (includeMatchScore) html += `<td>${rec.matchScore || '—'}</td>`;
    if (includeScope) html += `<td>${escapeHTML(rec.scope || '—')}</td>`;
    if (includeReasoning) html += `<td>${escapeHTML(rec.reasoning || '—')}</td>`;
    if (includeSubmissionUrl) html += `<td>${rec.submissionUrl ? `<a href="${escapeHTML(rec.submissionUrl)}">${escapeHTML(rec.submissionUrl)}</a>` : '—'}</td>`;
    html += '</tr>';
  });

  html += `
        </tbody>
      </table>
    </body>
    </html>
  `;

  // Create and download file
  const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `recomendacoes_${sanitizeFilename(articleTitle)}.xls`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Escape CSV special characters
 */
function escapeCSV(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Escape HTML special characters
 */
function escapeHTML(value: string): string {
  const div = document.createElement('div');
  div.textContent = value;
  return div.innerHTML;
}

/**
 * Sanitize filename for download
 */
function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9_\-]/g, '_')
    .substring(0, 50);
}
