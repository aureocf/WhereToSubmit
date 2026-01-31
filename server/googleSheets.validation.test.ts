import { describe, expect, it } from "vitest";
import axios from "axios";

const SPREADSHEET_ID = process.env.GOOGLE_SHEETS_SPREADSHEET_ID || '';
const GOOGLE_SHEETS_API_KEY = process.env.GOOGLE_SHEETS_API_KEY || '';

describe("Google Sheets Credentials Validation", () => {
  it("should validate Google Sheets API credentials", async () => {
    if (!SPREADSHEET_ID || !GOOGLE_SHEETS_API_KEY) {
      throw new Error("Google Sheets credentials not configured");
    }

    try {
      // Test if we can access the spreadsheet metadata
      const response = await axios.get(
        `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}`,
        {
          params: {
            key: GOOGLE_SHEETS_API_KEY,
          },
        }
      );

      expect(response.status).toBe(200);
      expect(response.data).toBeDefined();
      expect(response.data.spreadsheetId).toBe(SPREADSHEET_ID);
      
      console.log("✅ Google Sheets credentials are valid");
      console.log("📊 Spreadsheet title:", response.data.properties?.title);
      
      // Check for "Cadastro de Usuários" sheet
      const sheets = response.data.sheets || [];
      const targetSheet = sheets.find(
        (sheet: any) => sheet.properties?.title === "Cadastro de Usuários"
      );

      if (targetSheet) {
        console.log("✅ Sheet 'Cadastro de Usuários' found");
      } else {
        console.warn("⚠️  Sheet 'Cadastro de Usuários' not found");
        console.warn("Available sheets:", sheets.map((s: any) => s.properties?.title).join(", "));
      }
    } catch (error: any) {
      if (error.response?.status === 403) {
        throw new Error(
          "Google Sheets API key is invalid or doesn't have permission. " +
          "Make sure the API key is correct and the spreadsheet is shared publicly."
        );
      } else if (error.response?.status === 404) {
        throw new Error(
          "Spreadsheet not found. Check if the GOOGLE_SHEETS_SPREADSHEET_ID is correct."
        );
      } else {
        throw new Error(`Failed to validate credentials: ${error.message}`);
      }
    }
  });
});
