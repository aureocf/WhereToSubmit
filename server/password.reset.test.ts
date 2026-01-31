import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createPublicContext(): TrpcContext {
  return {
    user: undefined,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Password Reset Flow", () => {
  it("should accept password reset request for any email (security best practice)", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.requestPasswordReset({
      email: "nonexistent@example.com",
    });

    expect(result.success).toBe(true);
    expect(result.message).toContain("Se o email existir");
  });

  it("should reject password reset with invalid token", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.resetPassword({
        token: "invalid-token-12345",
        newPassword: "NewPass123",
      })
    ).rejects.toThrow("Token de recuperação inválido ou expirado");
  });

  it("should validate new password requirements", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    // Test short password
    await expect(
      caller.auth.resetPassword({
        token: "any-token",
        newPassword: "short",
      })
    ).rejects.toThrow();

    // Test password without letters
    await expect(
      caller.auth.resetPassword({
        token: "any-token",
        newPassword: "12345678",
      })
    ).rejects.toThrow();

    // Test password without numbers
    await expect(
      caller.auth.resetPassword({
        token: "any-token",
        newPassword: "abcdefgh",
      })
    ).rejects.toThrow();
  });
});
