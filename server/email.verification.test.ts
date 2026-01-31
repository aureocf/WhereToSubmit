import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock database functions
vi.mock("./db", () => ({
  getUserByVerificationToken: vi.fn(),
  verifyUserEmail: vi.fn(),
  getDb: vi.fn().mockResolvedValue({}),
}));

// Mock email functions
vi.mock("./email", () => ({
  sendWelcomeEmail: vi.fn().mockResolvedValue(true),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("email verification", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should successfully verify email with valid token", async () => {
    const { getUserByVerificationToken, verifyUserEmail } = await import("./db");
    
    const mockUser = {
      id: 1,
      email: "test@example.com",
      fullName: "Test User",
      verificationToken: "valid-token-123",
      verificationTokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
    };

    vi.mocked(getUserByVerificationToken).mockResolvedValue(mockUser as any);
    vi.mocked(verifyUserEmail).mockResolvedValue(undefined);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.verifyEmail({
      token: "valid-token-123",
    });

    expect(result.success).toBe(true);
    expect(result.message).toContain("✅");
    expect(verifyUserEmail).toHaveBeenCalledWith(1);
  });

  it("should reject verification with invalid token", async () => {
    const { getUserByVerificationToken } = await import("./db");
    
    vi.mocked(getUserByVerificationToken).mockResolvedValue(undefined);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.verifyEmail({
        token: "invalid-token",
      })
    ).rejects.toThrow("Token de verificação inválido ou expirado");
  });

  it("should reject verification with expired token", async () => {
    const { getUserByVerificationToken } = await import("./db");
    
    const mockUser = {
      id: 1,
      email: "test@example.com",
      fullName: "Test User",
      verificationToken: "expired-token",
      verificationTokenExpiry: new Date(Date.now() - 1000), // Expired 1 second ago
    };

    vi.mocked(getUserByVerificationToken).mockResolvedValue(mockUser as any);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.verifyEmail({
        token: "expired-token",
      })
    ).rejects.toThrow("Token de verificação expirado");
  });
});
