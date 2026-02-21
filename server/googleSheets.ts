import { google } from 'googleapis';

interface UserRegistrationData {
  fullName: string;
  gender: string;
  email: string;
  birthDate: string;
  phone: string;
  profession: string;
  institution: string;
  academicLevel: string;
  registrationDate: string;
  verificationStatus: string;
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
 * Send user registration data to Google Sheets
 * Spreadsheet: 'Cadastros - WhereToSubmit'
 * Owner: aureocf@gmail.com
 */
export async function sendToGoogleSheets(data: UserRegistrationData): Promise<boolean> {
  console.log('[Google Sheets] Attempting to send user data...');
  console.log('[Google Sheets] SPREADSHEET_ID:', SPREADSHEET_ID);
  
  if (!SPREADSHEET_ID || !SERVICE_ACCOUNT_JSON) {
    console.warn('[Google Sheets] Missing credentials');
    return false;
  }

  try {
    const auth = getAuthClient();
    const sheets = google.sheets({ version: 'v4', auth });

    const values = [
      [
        data.fullName,
        formatGender(data.gender),
        data.email,
        data.birthDate,
        data.phone,
        data.profession,
        data.institution,
        formatAcademicLevel(data.academicLevel),
        data.registrationDate,
        data.verificationStatus,
      ],
    ];

    const response = await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Cadastro de Usuários!A:J',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values,
      },
    });

    console.log('[Google Sheets] Data sent successfully:', response.data);
    return true;
  } catch (error) {
    console.error('[Google Sheets] Failed to send data:', error);
    return false;
  }
}

/**
 * Format gender for display
 */
export function formatGender(gender: string): string {
  const genderMap: Record<string, string> = {
    male: 'Masculino',
    female: 'Feminino',
    other: 'Outro',
    prefer_not_to_say: 'Prefiro não informar',
  };
  return genderMap[gender] || gender;
}

/**
 * Format academic level for display
 */
export function formatAcademicLevel(level: string): string {
  const levelMap: Record<string, string> = {
    graduation: 'Graduação',
    lato_sensu: 'Pós-graduação Lato Sensu',
    professional_masters: 'Mestrado Profissional',
    academic_masters: 'Mestrado Acadêmico',
    professional_doctorate: 'Doutorado Profissional',
    academic_doctorate: 'Doutorado Acadêmico',
    postdoctorate: 'Pós-Doutorado',
  };
  return levelMap[level] || level;
}
