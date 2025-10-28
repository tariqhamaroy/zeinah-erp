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
  let user: User | null = null;

  // TEMPORARY: Bypass authentication and use default user for testing
  try {
    // Try to authenticate normally first
    user = await sdk.authenticateRequest(opts.req);
    if (user) {
      console.log('[TRPC Context] User authenticated:', { id: user.id, email: user.email });
    }
  } catch (error) {
    // If authentication fails, use default user (gihad.hussain@yahoo.com)
    const db = await import('../db');
    user = await db.getUserByEmail('gihad.hussain@yahoo.com');
    if (user) {
      console.log('[TRPC Context] Using default user for testing:', { id: user.id, email: user.email });
    }
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
