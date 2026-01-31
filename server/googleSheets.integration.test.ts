import { describe, expect, it } from "vitest";
import { sendToGoogleSheets, formatGender, formatAcademicLevel } from "./googleSheets";

describe("Google Sheets Integration Test", () => {
  it("should send test data to Google Sheets", async () => {
    const testData = {
      fullName: "João da Silva Teste",
      gender: "male",
      email: "joao.teste@example.com",
      birthDate: "1990-01-15",
      phone: "+55 11 98765-4321",
      profession: "Pesquisador",
      institution: "Universidade de São Paulo",
      academicLevel: "academic_doctorate",
      registrationDate: new Date().toLocaleDateString("pt-BR"),
      verificationStatus: "Email",
    };

    console.log("📤 Enviando dados de teste para Google Sheets...");
    console.log("Dados:", testData);

    const result = await sendToGoogleSheets(testData);

    expect(result).toBe(true);
    console.log("✅ Dados enviados com sucesso para a planilha!");
    console.log("🔍 Verifique a planilha para confirmar que os dados foram adicionados.");
  });

  it("should format gender correctly", () => {
    expect(formatGender("male")).toBe("Masculino");
    expect(formatGender("female")).toBe("Feminino");
    expect(formatGender("other")).toBe("Outro");
  });

  it("should format academic level correctly", () => {
    expect(formatAcademicLevel("graduation")).toBe("Graduação");
    expect(formatAcademicLevel("professional_masters")).toBe("Mestrado Profissional");
    expect(formatAcademicLevel("academic_masters")).toBe("Mestrado Acadêmico");
    expect(formatAcademicLevel("professional_doctorate")).toBe("Doutorado Profissional");
    expect(formatAcademicLevel("academic_doctorate")).toBe("Doutorado Acadêmico");
    expect(formatAcademicLevel("postdoctorate")).toBe("Pós-Doutorado");
  });
});
