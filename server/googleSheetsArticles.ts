import { google } from 'googleapis';

interface ArticleData {
  id: number;
  userId: number;
  title: string | null;
  academicLevel: string;
  submissionType: string;
  analysisStatus: string;
  uploadedAt: Date;
  extractedText: string | null;
}

const SPREADSHEET_ID = process.env.GOOGLE_SHEETS_SPREADSHEET_ID || '10-LYjVtpXtUAzHe0Fddshg07rWDRF9dHzB6dh49eRM4';
const SERVICE_ACCOUNT_JSON = process.env.GOOGLE_SERVICE_ACCOUNT_JSON || '';

/**
 * Get authenticated Google Sheets client
 */
function getAuthClient() {
  if (!SERVICE_ACCOUNT_JSON) {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON not configured');
  }

  const credentials = JSON.parse(SERVICE_ACCOUNT_JSON);
  
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  return auth;
}

/**
 * Format academic level for display
 */
function formatAcademicLevel(level: string): string {
  const levelMap: Record<string, string> = {
    undergraduate: 'Graduação',
    masters: 'Mestrado',
    doctorate: 'Doutorado',
    postdoctorate: 'Pós-Doutorado',
  };
  return levelMap[level] || level;
}

/**
 * Format analysis status for display
 */
function formatAnalysisStatus(status: string): string {
  const statusMap: Record<string, string> = {
    pending: 'Pendente',
    extracting: 'Extraindo texto',
    analyzing: 'Analisando',
    generating_recommendations: 'Gerando recomendações',
    completed: 'Concluído',
    failed: 'Falhou',
  };
  return statusMap[status] || status;
}

/**
 * Format submission type for display
 */
function formatSubmissionType(type: string): string {
  const typeMap: Record<string, string> = {
    file: 'Arquivo (PDF/DOCX)',
    text: 'Texto colado',
  };
  return typeMap[type] || type;
}

/**
 * Send article data to Google Sheets
 * Creates "Artigos Enviados" sheet if it doesn't exist
 */
export async function sendArticleToGoogleSheets(data: ArticleData): Promise<boolean> {
  if (!SPREADSHEET_ID || !SERVICE_ACCOUNT_JSON) {
    console.warn('[Google Sheets Articles] Missing credentials');
    return false;
  }

  try {
    const auth = getAuthClient();
    const sheets = google.sheets({ version: 'v4', auth });

    // Ensure "Artigos Enviados" sheet exists
    await ensureArticlesSheetExists(sheets);

    // Prepare data row
    const textPreview = data.extractedText 
      ? data.extractedText.substring(0, 200) + '...'
      : 'Sem texto';

    const values = [
      [
        data.id.toString(),
        data.title || 'Sem título',
        formatAcademicLevel(data.academicLevel),
        formatSubmissionType(data.submissionType),
        formatAnalysisStatus(data.analysisStatus),
        data.uploadedAt.toISOString().split('T')[0], // Data no formato YYYY-MM-DD
        textPreview,
      ],
    ];

    // Append data to sheet
    const response = await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Artigos Enviados!A:G',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values,
      },
    });

    console.log('[Google Sheets Articles] Article sent successfully:', {
      articleId: data.id,
      title: data.title,
      response: response.data,
    });
    return true;
  } catch (error) {
    console.error('[Google Sheets Articles] Failed to send article:', error);
    return false;
  }
}

/**
 * Ensure "Artigos Enviados" sheet exists in the spreadsheet
 * Creates it with headers if it doesn't exist
 */
async function ensureArticlesSheetExists(sheets: any): Promise<void> {
  try {
    // Check if sheet exists
    const spreadsheet = await sheets.spreadsheets.get({
      spreadsheetId: SPREADSHEET_ID,
    });

    const sheetExists = spreadsheet.data.sheets?.some(
      (sheet: any) => sheet.properties.title === 'Artigos Enviados'
    );

    if (!sheetExists) {
      // Create new sheet
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId: SPREADSHEET_ID,
        requestBody: {
          requests: [
            {
              addSheet: {
                properties: {
                  title: 'Artigos Enviados',
                  gridProperties: {
                    frozenRowCount: 1,
                  },
                },
              },
            },
          ],
        },
      });

      // Add headers
      const headers = [
        [
          'ID',
          'Título',
          'Nível Acadêmico',
          'Tipo de Submissão',
          'Status da Análise',
          'Data de Envio',
          'Resumo (primeiros 200 caracteres)',
        ],
      ];

      await sheets.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: 'Artigos Enviados!A1:G1',
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: headers,
        },
      });

      // Format header row
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId: SPREADSHEET_ID,
        requestBody: {
          requests: [
            {
              repeatCell: {
                range: {
                  sheetId: (await getSheetId(sheets, 'Artigos Enviados')),
                  startRowIndex: 0,
                  endRowIndex: 1,
                },
                cell: {
                  userEnteredFormat: {
                    backgroundColor: { red: 0.2, green: 0.4, blue: 0.8 },
                    textFormat: {
                      bold: true,
                      foregroundColor: { red: 1, green: 1, blue: 1 },
                    },
                    horizontalAlignment: 'CENTER',
                  },
                },
                fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment)',
              },
            },
          ],
        },
      });

      console.log('[Google Sheets Articles] Created "Artigos Enviados" sheet with headers');
    }
  } catch (error) {
    console.error('[Google Sheets Articles] Error ensuring sheet exists:', error);
    throw error;
  }
}

/**
 * Get sheet ID by title
 */
async function getSheetId(sheets: any, title: string): Promise<number> {
  const spreadsheet = await sheets.spreadsheets.get({
    spreadsheetId: SPREADSHEET_ID,
  });

  const sheet = spreadsheet.data.sheets?.find(
    (s: any) => s.properties.title === title
  );

  return sheet?.properties.sheetId || 0;
}

/**
 * Send all existing articles to Google Sheets (one-time sync)
 */
export async function syncAllArticlesToGoogleSheets(articles: ArticleData[]): Promise<number> {
  let successCount = 0;

  for (const article of articles) {
    const success = await sendArticleToGoogleSheets(article);
    if (success) {
      successCount++;
    }
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log(`[Google Sheets Articles] Synced ${successCount}/${articles.length} articles`);
  return successCount;
}
