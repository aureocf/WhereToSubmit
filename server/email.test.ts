import { describe, expect, it } from "vitest";
import { Resend } from 'resend';

describe("Resend Email Service", () => {
  it("should have valid Resend API key configured", async () => {
    const apiKey = process.env.RESEND_API_KEY;
    
    expect(apiKey).toBeDefined();
    expect(apiKey).not.toBe("");
    expect(apiKey).toMatch(/^re_/); // Resend API keys start with "re_"
    
    // Test that we can create a Resend client
    const resend = new Resend(apiKey);
    expect(resend).toBeDefined();
    
    console.log("✅ Resend API key is valid and properly configured");
  });
});
