import { describe, it, expect } from "vitest";
import { sendToGoogleSheets } from "./googleSheets";

describe("Google Sheets Integration - Validate New Spreadsheet", () => {
  it("should successfully connect to the new spreadsheet", async () => {
    // Try to append a test row to verify access
    const testData = {
      fullName: "Test User - Validation",
      gender: "Outro",
      email: "test-validation@example.com",
      birthDate: "1990-01-01",
      phone: "11999999999",
      profession: "Pesquisador",
      institution: "Universidade Teste",
      academicLevel: "Mestrado",
      registrationDate: new Date().toISOString(),
      verificationStatus: "Verificado",
    };

    // This will throw an error if the spreadsheet ID is invalid or inaccessible
    const result = await sendToGoogleSheets(testData);
    expect(result).toBe(true);
  });

  it("should have correct spreadsheet ID format", () => {
    const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
    
    expect(spreadsheetId).toBeDefined();
    expect(spreadsheetId).toBeTruthy();
    expect(spreadsheetId?.length).toBeGreaterThan(20);
  });
});
