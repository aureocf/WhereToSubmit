import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock database functions
vi.mock("./db", () => ({
  getUserByEmail: vi.fn(),
  getDb: vi.fn().mockResolvedValue({}),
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

// Simple hash function for testing (matches the one in routers.ts)
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

describe("auth.login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should successfully login with correct credentials", async () => {
    const { getUserByEmail } = await import("./db");
    
    const testPassword = "Senha123";
    const hashedPassword = await hashPassword(testPassword);

    // Mock: user exists with hashed password and verified email
    vi.mocked(getUserByEmail).mockResolvedValue({
      id: 1,
      email: "user@example.com",
      fullName: "Test User",
      password: hashedPassword,
      emailVerified: new Date(),
    } as any);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.login({
      email: "user@example.com",
      password: testPassword,
    });

    expect(result.success).toBe(true);
    expect(result.user).toBeDefined();
    expect(result.user.email).toBe("user@example.com");
  });

  it("should reject login with incorrect password", async () => {
    const { getUserByEmail } = await import("./db");
    
    const correctPassword = "Senha123";
    const hashedPassword = await hashPassword(correctPassword);

    vi.mocked(getUserByEmail).mockResolvedValue({
      id: 1,
      email: "user@example.com",
      password: hashedPassword,
    } as any);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.login({
        email: "user@example.com",
        password: "WrongPassword123",
      })
    ).rejects.toThrow("Email ou senha incorretos");
  });

  it("should reject login with non-existent email", async () => {
    const { getUserByEmail } = await import("./db");
    
    // Mock: user doesn't exist
    vi.mocked(getUserByEmail).mockResolvedValue(undefined);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.login({
        email: "nonexistent@example.com",
        password: "Senha123",
      })
    ).rejects.toThrow("Email ou senha incorretos");
  });

  it("should validate email format", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.login({
        email: "invalid-email",
        password: "Senha123",
      })
    ).rejects.toThrow();
  });
});
