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

describe("Phone Validation", () => {
  it("should reject phone without + prefix", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.register({
        fullName: "João Silva",
        gender: "male",
        email: "joao@example.com",
        birthDate: "1990-01-15",
        phone: "5511999999999", // Missing + prefix
        profession: "Pesquisador",
        institution: "USP",
        academicLevel: "academic_doctorate",
        password: "senha123",
        termsAccepted: true,
      })
    ).rejects.toThrow("Celular deve estar no formato");
  });

  it("should reject phone with spaces", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.register({
        fullName: "João Silva",
        gender: "male",
        email: "joao2@example.com",
        birthDate: "1990-01-15",
        phone: "+55 11 99999-9999", // Contains spaces and dash
        profession: "Pesquisador",
        institution: "USP",
        academicLevel: "academic_doctorate",
        password: "senha123",
        termsAccepted: true,
      })
    ).rejects.toThrow("Celular deve estar no formato");
  });

  it("should reject phone with special characters", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.register({
        fullName: "João Silva",
        gender: "male",
        email: "joao3@example.com",
        birthDate: "1990-01-15",
        phone: "+55(11)99999-9999", // Contains parentheses and dash
        profession: "Pesquisador",
        institution: "USP",
        academicLevel: "academic_doctorate",
        password: "senha123",
        termsAccepted: true,
      })
    ).rejects.toThrow("Celular deve estar no formato");
  });

  it("should accept valid phone format", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.register({
      fullName: "João Silva Valid",
      gender: "male",
      email: `joao.valid.${Date.now()}@example.com`,
      birthDate: "1990-01-15",
      phone: "+5511999999999", // Correct format
      profession: "Pesquisador",
      institution: "USP",
      academicLevel: "academic_doctorate",
      password: "senha123",
      termsAccepted: true,
    });

    expect(result.success).toBe(true);
  });
});
