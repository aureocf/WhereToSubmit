import axios from 'axios';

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

const SPREADSHEET_ID = process.env.GOOGLE_SHEETS_SPREADSHEET_ID || '';
const GOOGLE_SHEETS_API_KEY = process.env.GOOGLE_SHEETS_API_KEY || '';

/**
 * Send user registration data to Google Sheets
 * Spreadsheet: 'Cadastros - WhereToSubmit'
 * Owner: aureocf@gmail.com
 */
export async function sendToGoogleSheets(data: UserRegistrationData): Promise<boolean> {
  if (!SPREADSHEET_ID || !GOOGLE_SHEETS_API_KEY) {
    console.warn('[Google Sheets] Missing credentials');
    return false;
  }

  try {
    const values = [
      [
        data.fullName,
        data.gender,
        data.email,
        data.birthDate,
        data.phone,
        data.profession,
        data.institution,
        data.academicLevel,
        data.registrationDate,
        data.verificationStatus,
      ],
    ];

    const response = await axios.post(
      `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/Cadastro de Usuários:append`,
      {
        values,
      },
      {
        params: {
          valueInputOption: 'USER_ENTERED',
          key: GOOGLE_SHEETS_API_KEY,
        },
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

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
    lato_sensu: 'Pós-graduação lato sensu',
    professional_masters: 'Mestrado profissional',
    academic_masters: 'Mestrado acadêmico',
    professional_doctorate: 'Doutorado profissional',
    academic_doctorate: 'Doutorado acadêmico',
    postdoctorate: 'Pós-doutorado',
  };
  return levelMap[level] || level;
}
