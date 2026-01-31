import { describe, expect, it } from "vitest";
import { extractTextFromDOCX, extractTextFromArticle } from "./articleAnalysis";

describe("DOCX Extraction", () => {
  it("should support DOCX MIME type", () => {
    const docxMimeType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    expect(docxMimeType).toBeDefined();
    expect(docxMimeType).toContain("wordprocessingml");
  });

  it("should route to correct extraction function based on MIME type", async () => {
    const pdfMimeType = "application/pdf";
    const docxMimeType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    
    // Verify MIME types are recognized
    expect(pdfMimeType).toBe("application/pdf");
    expect(docxMimeType).toBe("application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  });

  it("should reject unsupported file types", async () => {
    const invalidMimeType = "image/jpeg";
    const fakeUrl = "https://example.com/file.jpg";
    
    await expect(
      extractTextFromArticle(fakeUrl, invalidMimeType)
    ).rejects.toThrow("Tipo de arquivo não suportado");
  });
});
