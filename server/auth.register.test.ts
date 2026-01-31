import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock database functions
vi.mock("./db", () => ({
  getUserByEmail: vi.fn(),
  createUser: vi.fn(),
  getDb: vi.fn().mockResolvedValue({}),
}));

// Mock Google Sheets integration
vi.mock("./googleSheets", () => ({
  sendToGoogleSheets: vi.fn().mockResolvedValue(true),
  formatGender: vi.fn((gender: string) => gender),
  formatAcademicLevel: vi.fn((level: string) => level),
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

describe("auth.register", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should successfully register a new user with valid data", async () => {
    const { getUserByEmail, createUser } = await import("./db");
    
    // Mock: user doesn't exist
    vi.mocked(getUserByEmail).mockResolvedValue(undefined);
    vi.mocked(createUser).mockResolvedValue({} as any);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.register({
      fullName: "João Silva",
      gender: "male",
      email: "joao@example.com",
      birthDate: "1990-01-15",
      phone: "+55 11 98765-4321",
      profession: "Pesquisador",
      institution: "USP",
      academicLevel: "academic_masters",
      password: "Senha123",
      termsAccepted: true,
    });

    expect(result.success).toBe(true);
    expect(result.message).toContain("✅");
    expect(createUser).toHaveBeenCalled();
  });

  it("should reject registration with existing email", async () => {
    const { getUserByEmail } = await import("./db");
    
    // Mock: user already exists
    vi.mocked(getUserByEmail).mockResolvedValue({
      id: 1,
      email: "existing@example.com",
    } as any);

    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.register({
        fullName: "Maria Santos",
        gender: "female",
        email: "existing@example.com",
        birthDate: "1992-05-20",
        phone: "+55 21 99876-5432",
        profession: "Estudante",
        institution: "UFRJ",
        academicLevel: "graduation",
        password: "Senha456",
        termsAccepted: true,
      })
    ).rejects.toThrow("Este email já está cadastrado");
  });

  it("should validate password requirements", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    // Password without numbers
    await expect(
      caller.auth.register({
        fullName: "Pedro Costa",
        gender: "male",
        email: "pedro@example.com",
        birthDate: "1988-12-10",
        phone: "+55 31 98888-7777",
        profession: "Professor",
        institution: "UFMG",
        academicLevel: "academic_doctorate",
        password: "SenhaFraca",
        termsAccepted: true,
      })
    ).rejects.toThrow();

    // Password too short
    await expect(
      caller.auth.register({
        fullName: "Ana Lima",
        gender: "female",
        email: "ana@example.com",
        birthDate: "1995-03-25",
        phone: "+55 41 97777-6666",
        profession: "Pesquisadora",
        institution: "UFPR",
        academicLevel: "postdoctorate",
        password: "Sen1",
        termsAccepted: true,
      })
    ).rejects.toThrow();
  });

  it("should require terms acceptance", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.register({
        fullName: "Carlos Mendes",
        gender: "other",
        email: "carlos@example.com",
        birthDate: "1993-07-18",
        phone: "+55 51 96666-5555",
        profession: "Estudante",
        institution: "UFRGS",
        academicLevel: "professional_masters",
        password: "Senha789",
        termsAccepted: false,
      })
    ).rejects.toThrow();
  });
});
