import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  console.log('[tRPC Context] Creating context for:', opts.req.method, opts.req.url);
  let user: User | null = null;

  try {
    user = await sdk.authenticateRequest(opts.req);
    console.log('[tRPC Context] User authenticated:', user?.id, user?.email);
  } catch (error) {
    // Authentication is optional for public procedures.
    console.log('[tRPC Context] Authentication failed or not required:', error);
    user = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
