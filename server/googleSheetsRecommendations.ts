import { google } from 'googleapis';

interface RecommendationData {
  id: number;
  articleId: number;
  articleTitle?: string;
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
 * Send recommendation data to Google Sheets
 * Creates "Recomendações de Revistas" sheet if it doesn't exist
 */
export async function sendRecommendationToGoogleSheets(data: RecommendationData): Promise<boolean> {
  if (!SPREADSHEET_ID || !SERVICE_ACCOUNT_JSON) {
    console.warn('[Google Sheets Recommendations] Missing credentials');
    return false;
  }

  try {
    const auth = getAuthClient();
    const sheets = google.sheets({ version: 'v4', auth });

    // Ensure "Recomendações de Revistas" sheet exists
    await ensureRecommendationsSheetExists(sheets);

    // Prepare data row
    const values = [
      [
        (data.id || 0).toString(),
        (data.articleId || 0).toString(),
        data.articleTitle || 'Sem título',
        data.journalName,
        data.qualis || 'N/A',
        data.impactFactor || 'N/A',
        data.rejectionRate !== null ? `${data.rejectionRate}%` : 'N/A',
        data.publicationTime || 'N/A',
        data.matchScore !== null ? `${data.matchScore}%` : 'N/A',
        data.publicationFeeUSD || 'N/A',
        data.publicationFeeBRL || 'N/A',
        data.reasoning || '',
        data.submissionUrl || '',
      ],
    ];

    // Append data to sheet
    const response = await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Recomendações de Revistas!A:M',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values,
      },
    });

    console.log('[Google Sheets Recommendations] Recommendation sent successfully:', {
      recommendationId: data.id,
      journalName: data.journalName,
      articleId: data.articleId,
    });
    return true;
  } catch (error) {
    console.error('[Google Sheets Recommendations] Failed to send recommendation:', error);
    return false;
  }
}

/**
 * Ensure "Recomendações de Revistas" sheet exists in the spreadsheet
 * Creates it with headers if it doesn't exist
 */
async function ensureRecommendationsSheetExists(sheets: any): Promise<void> {
  try {
    // Check if sheet exists
    const spreadsheet = await sheets.spreadsheets.get({
      spreadsheetId: SPREADSHEET_ID,
    });

    const sheetExists = spreadsheet.data.sheets?.some(
      (sheet: any) => sheet.properties.title === 'Recomendações de Revistas'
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
                  title: 'Recomendações de Revistas',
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
          'ID Recomendação',
          'ID Artigo',
          'Título do Artigo',
          'Nome da Revista',
          'Qualis',
          'Fator de Impacto (JCR)',
          'Taxa de Rejeição',
          'Tempo de Publicação',
          'Score de Compatibilidade',
          'Taxa de Publicação (USD)',
          'Taxa de Publicação (BRL)',
          'Justificativa',
          'URL de Submissão',
        ],
      ];

      await sheets.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: 'Recomendações de Revistas!A1:M1',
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
                  sheetId: (await getSheetId(sheets, 'Recomendações de Revistas')),
                  startRowIndex: 0,
                  endRowIndex: 1,
                },
                cell: {
                  userEnteredFormat: {
                    backgroundColor: { red: 0.2, green: 0.6, blue: 0.2 },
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

      console.log('[Google Sheets Recommendations] Created "Recomendações de Revistas" sheet with headers');
    }
  } catch (error) {
    console.error('[Google Sheets Recommendations] Error ensuring sheet exists:', error);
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
 * Send all existing recommendations to Google Sheets (one-time sync)
 */
export async function syncAllRecommendationsToGoogleSheets(recommendations: RecommendationData[]): Promise<number> {
  let successCount = 0;

  for (const recommendation of recommendations) {
    const success = await sendRecommendationToGoogleSheets(recommendation);
    if (success) {
      successCount++;
    }
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 300));
  }

  console.log(`[Google Sheets Recommendations] Synced ${successCount}/${recommendations.length} recommendations`);
  return successCount;
}
