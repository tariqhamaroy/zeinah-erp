import { z } from "zod";
import { TRPCError } from "@trpc/server";
import bcrypt from "bcryptjs";
import { publicProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { sdk } from "./_core/sdk";
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";

export const authRouter = router({
  // Register new user
  register: publicProcedure
    .input(
      z.object({
        name: z.string().min(1),
        email: z.string().email(),
        password: z.string().min(6),
        companyId: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      // Check if email already exists
      const existingUser = await db.getUserByEmail(input.email);
      if (existingUser) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Email already registered",
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(input.password, 10);

      // Create user
      const userId = await db.createUser({
        name: input.name,
        email: input.email,
        password: hashedPassword,
        companyId: input.companyId,
        role: input.companyId ? "user" : "admin",
        loginMethod: "email",
        isActive: 1,
      });

      return { success: true, userId };
    }),

  // Test endpoint to check if user is authenticated
  test: publicProcedure.query(async ({ ctx }) => {
    return {
      isAuthenticated: !!ctx.user,
      user: ctx.user ? { id: ctx.user.id, email: ctx.user.email, role: ctx.user.role } : null,
      hasCookie: !!ctx.req.cookies,
      cookies: ctx.req.cookies,
    };
  }),

  // Login
  login: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Find user by email
      const user = await db.getUserByEmail(input.email);
      if (!user || !user.password) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid email or password",
        });
      }

      // Check if user is active
      if (user.isActive === 0) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Account is deactivated. Please contact administrator.",
        });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(input.password, user.password);
      if (!isValidPassword) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid email or password",
        });
      }

      // Update last signed in
      await db.updateUserLastSignIn(user.id);

      // Create session token using openId (use email as fallback if no openId)
      const sessionIdentifier = user.openId || user.email;
      const sessionToken = await sdk.createSessionToken(sessionIdentifier, {
        name: user.name || user.email,
        expiresInMs: ONE_YEAR_MS,
      });

      // FORCE cookie by setting Set-Cookie header directly
      const cookieOptions = getSessionCookieOptions(ctx.req);
      const cookieValue = `${COOKIE_NAME}=${sessionToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${ONE_YEAR_MS / 1000}${cookieOptions.secure ? '; Secure' : ''}`;
      
      console.log('[auth.login] FORCING cookie with direct header:', { 
        cookieName: COOKIE_NAME, 
        cookieValue: cookieValue.substring(0, 100) + '...',
        hasRes: !!ctx.res,
        hasSetHeader: typeof ctx.res.setHeader
      });
      
      // Force set the cookie header
      ctx.res.setHeader('Set-Cookie', cookieValue);
      
      console.log('[auth.login] Cookie FORCED successfully');

      // Return user data (password excluded)
      const { password, ...userData } = user;
      return {
        success: true,
        user: userData,
      };
    }),

  // Request password reset
  requestPasswordReset: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .mutation(async ({ input }) => {
      const user = await db.getUserByEmail(input.email);
      if (!user) {
        // Don't reveal if email exists
        return { success: true, message: "If email exists, reset link will be sent" };
      }

      // TODO: Generate reset token and send email
      // For now, just return success
      return { success: true, message: "Password reset instructions sent to email" };
    }),

  // Reset password
  resetPassword: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        newPassword: z.string().min(6),
      })
    )
    .mutation(async ({ input }) => {
      const user = await db.getUserByEmail(input.email);
      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found",
        });
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(input.newPassword, 10);

      // Update password
      await db.updateUserPassword(user.id, hashedPassword);

      return { success: true, message: "Password updated successfully" };
    }),

  // Get current user (protected)
  me: publicProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      return null;
    }
    // Return user without password
    const { password, ...userData } = ctx.user;
    console.log('[auth.me] Returning user data:', { 
      id: userData.id, 
      email: userData.email, 
      companyId: userData.companyId,
      hasCompanyId: 'companyId' in userData,
      allKeys: Object.keys(userData)
    });
    return userData;
  }),

  // Logout
  logout: publicProcedure.mutation(async ({ ctx }) => {
    // Clear session cookie with proper options
    const cookieOptions = getSessionCookieOptions(ctx.req);
    ctx.res.clearCookie(COOKIE_NAME, cookieOptions);
    return { success: true };
  }),
});
