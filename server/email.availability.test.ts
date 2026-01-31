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

describe("Email Availability Check", () => {
  it("should return available for new email", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.checkEmailAvailability({
      email: `new.user.${Date.now()}@example.com`,
    });

    expect(result.available).toBe(true);
    expect(result.message).toBe("Email disponível");
  });

  it("should return unavailable for existing email", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    // First, create a user
    const email = `existing.user.${Date.now()}@example.com`;
    await caller.auth.register({
      fullName: "Existing User",
      gender: "male",
      email,
      birthDate: "1990-01-15",
      phone: "+5511999999999",
      profession: "Pesquisador",
      institution: "USP",
      academicLevel: "academic_doctorate",
      password: "senha123",
      termsAccepted: true,
    });

    // Then check availability
    const result = await caller.auth.checkEmailAvailability({ email });

    expect(result.available).toBe(false);
    expect(result.message).toBe("Este email já está em uso");
  });
});
