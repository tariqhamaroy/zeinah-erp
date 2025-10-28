# Authentication Code

## Server-Side Authentication

### File: `server/authRouter.ts`

```typescript
import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import bcrypt from 'bcrypt';
import { publicProcedure, protectedProcedure, router } from './_core/trpc';
import { users } from '../drizzle/schema';
import { eq } from 'drizzle-orm';
import { COOKIE_NAME, getSessionCookieOptions } from './_core/cookies';

export const authRouter = router({
  /**
   * Login endpoint
   * Authenticates user and creates session
   */
  login: publicProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string().min(6),
    }))
    .mutation(async ({ input, ctx }) => {
      const { email, password } = input;

      // Find user by email
      const user = await ctx.db.query.users.findFirst({
        where: eq(users.email, email),
      });

      if (!user) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid email or password',
        });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password || '');
      if (!isValidPassword) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid email or password',
        });
      }

      // Check if account is active
      if (!user.isActive) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Account is inactive. Please contact support.',
        });
      }

      // Create session token
      const sessionToken = await ctx.sdk.createSession({
        openId: user.openId || user.email,
        name: user.name || user.email,
        expiresInMs: 365 * 24 * 60 * 60 * 1000, // 1 year
      });

      // Set cookie
      const cookieOptions = getSessionCookieOptions(ctx.req);
      (ctx.res as any).cookie(COOKIE_NAME, sessionToken, {
        ...cookieOptions,
        maxAge: 365 * 24 * 60 * 60 * 1000,
      });

      // Update last signed in timestamp
      await ctx.db.update(users)
        .set({ lastSignedIn: new Date() })
        .where(eq(users.id, user.id));

      // Return user data (exclude password)
      const { password: _, ...userData } = user;
      return { user: userData };
    }),

  /**
   * Get current authenticated user
   */
  me: publicProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      return null;
    }

    const user = await ctx.db.query.users.findFirst({
      where: eq(users.openId, ctx.user.openId),
    });

    if (!user) {
      return null;
    }

    const { password: _, ...userData } = user;
    return userData;
  }),

  /**
   * Logout endpoint
   * Clears session cookie
   */
  logout: protectedProcedure.mutation(async ({ ctx }) => {
    (ctx.res as any).clearCookie(COOKIE_NAME);
    return { success: true };
  }),

  /**
   * Register new user
   */
  register: publicProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string().min(6),
      name: z.string().optional(),
      companyId: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const { email, password, name, companyId } = input;

      // Check if email already exists
      const existingUser = await ctx.db.query.users.findFirst({
        where: eq(users.email, email),
      });

      if (existingUser) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Email already registered',
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const [newUser] = await ctx.db.insert(users).values({
        email,
        password: hashedPassword,
        name: name || null,
        companyId: companyId || null,
        openId: email,
        role: 'user',
        isActive: true,
      });

      const { password: _, ...userData } = newUser;
      return { user: userData };
    }),
});
```

---

### File: `server/_core/cookies.ts`

```typescript
import type { Request } from 'express';

export const COOKIE_NAME = 'afaq_session';

export function getSessionCookieOptions(req: Request) {
  const isProduction = process.env.NODE_ENV === 'production';
  const isSecure = req.protocol === 'https' || isProduction;

  return {
    httpOnly: true,
    secure: isSecure,
    sameSite: 'lax' as const,
    path: '/',
  };
}
```

---

## Client-Side Authentication

### File: `client/src/_core/hooks/useAuth.ts`

```typescript
import { trpc } from '@/lib/trpc';

export function useAuth() {
  const { data: user, isLoading, refetch } = trpc.auth.me.useQuery();
  const loginMutation = trpc.auth.login.useMutation();
  const logoutMutation = trpc.auth.logout.useMutation();

  const login = async (email: string, password: string) => {
    const result = await loginMutation.mutateAsync({ email, password });
    
    // Store user in localStorage for persistence
    localStorage.setItem('user', JSON.stringify(result.user));
    
    // Refetch user data
    await refetch();
    
    return result;
  };

  const logout = async () => {
    await logoutMutation.mutateAsync();
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return {
    user,
    isLoading,
    login,
    logout,
    isAuthenticated: !!user,
  };
}
```

---

### File: `client/src/pages/Login.tsx`

```typescript
import { useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function Login() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await login(email, password);
      toast.success('Login successful!');
      
      // Redirect based on role
      if (result.user.role === 'admin') {
        setLocation('/admin');
      } else {
        setLocation('/dashboard');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 to-teal-100 p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="space-y-1">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-white">A</span>
            </div>
          </div>
          <CardTitle className="text-2xl text-center font-bold">
            Welcome to AFAQ Accounting
          </CardTitle>
          <CardDescription className="text-center">
            Sign in to access your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                disabled={isLoading}
                autoComplete="email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                disabled={isLoading}
                autoComplete="current-password"
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-teal-600 hover:bg-teal-700" 
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col space-y-2">
          <div className="text-sm text-center text-gray-600">
            Don't have an account?{' '}
            <a href="/register-company" className="text-teal-600 hover:underline font-medium">
              Register your company
            </a>
          </div>
          <div className="text-xs text-center text-gray-500">
            <a href="/forgot-password" className="hover:underline">
              Forgot password?
            </a>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
```

---

### File: `client/src/App.tsx` (Protected Route Pattern)

```typescript
import { useEffect } from 'react';
import { Route, Switch, useLocation } from 'wouter';
import { useAuth } from '@/_core/hooks/useAuth';
import { Loader2 } from 'lucide-react';

// Pages
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import CompanyRegistration from '@/pages/CompanyRegistration';
import ClientDashboard from '@/pages/ClientDashboard';
import AdminDashboard from '@/pages/AdminDashboard';
import NotFound from '@/pages/NotFound';

// Protected Route Component
function ProtectedRoute({ 
  children, 
  requiredRole 
}: { 
  children: React.ReactNode;
  requiredRole?: 'admin' | 'user';
}) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation('/login');
    } else if (user && requiredRole && user.role !== requiredRole) {
      setLocation('/dashboard');
    }
  }, [user, isLoading, requiredRole, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (requiredRole && user.role !== requiredRole) {
    return null;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/register-company" component={CompanyRegistration} />

      {/* Protected Routes */}
      <Route path="/dashboard">
        <ProtectedRoute>
          <ClientDashboard />
        </ProtectedRoute>
      </Route>

      <Route path="/admin">
        <ProtectedRoute requiredRole="admin">
          <AdminDashboard />
        </ProtectedRoute>
      </Route>

      {/* 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}
```

---

## TRPC Context with Authentication

### File: `server/_core/context.ts`

```typescript
import type { Request, Response } from 'express';
import { db } from '../db';
import { ManusSDK } from './sdk';

export async function createContext({ req, res }: { req: Request; res: Response }) {
  // Get SDK instance
  const sdk = new ManusSDK();

  // Authenticate request
  const user = await sdk.authenticateRequest(req);

  return {
    req,
    res,
    db,
    sdk,
    user,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
```

---

### File: `server/_core/trpc.ts`

```typescript
import { initTRPC, TRPCError } from '@trpc/server';
import type { Context } from './context';

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;

/**
 * Protected procedure - requires authentication
 */
export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'You must be logged in to access this resource',
    });
  }

  // Get user from database
  const dbUser = await ctx.db.query.users.findFirst({
    where: (users, { eq }) => eq(users.openId, ctx.user!.openId),
  });

  if (!dbUser) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'User not found',
    });
  }

  if (!dbUser.isActive) {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'Account is inactive',
    });
  }

  return next({
    ctx: {
      ...ctx,
      user: {
        ...ctx.user,
        id: dbUser.id,
        companyId: dbUser.companyId,
        role: dbUser.role,
      },
    },
  });
});

/**
 * Admin-only procedure
 */
export const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'Admin access required',
    });
  }

  return next({ ctx });
});
```

---

**Total Lines: ~450 lines**

