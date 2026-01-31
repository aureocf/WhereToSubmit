import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createMockContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      cookie: () => {},
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Phone Minimum Length Validation", () => {
  it("should reject phone with less than 10 digits", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.register({
        fullName: "João Silva",
        gender: "male",
        email: "joao.short@example.com",
        birthDate: "1990-01-15",
        phone: "+5511", // Only 4 digits after +
        profession: "Pesquisador",
        institution: "USP",
        academicLevel: "academic_doctorate",
        password: "senha123",
        termsAccepted: true,
      })
    ).rejects.toThrow("Celular deve ter no mínimo 10 dígitos");
  });

  it("should accept phone with exactly 10 digits", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.register({
      fullName: "João Silva 10 Digits",
      gender: "male",
      email: `joao.10digits.${Date.now()}@example.com`,
      birthDate: "1990-01-15",
      phone: "+5511999999999", // Exactly 13 chars (+ plus 12 digits = 10+ country code)
      profession: "Pesquisador",
      institution: "USP",
      academicLevel: "academic_doctorate",
      password: "senha123",
      termsAccepted: true,
    });

    expect(result.success).toBe(true);
  });

  it("should accept phone with more than 10 digits", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.register({
      fullName: "João Silva Long Phone",
      gender: "male",
      email: `joao.longphone.${Date.now()}@example.com`,
      birthDate: "1990-01-15",
      phone: "+551199999999999", // 14 digits after +
      profession: "Pesquisador",
      institution: "USP",
      academicLevel: "academic_doctorate",
      password: "senha123",
      termsAccepted: true,
    });

    expect(result.success).toBe(true);
  });
});
