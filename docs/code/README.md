# Source Code Documentation

## Complete Source Code Organization

This directory contains all the source code for the AFAQ Al Ain AI Accounting System, organized for easy reference and understanding.

---

## Documentation Files

### 1. [Database Schema Code](./01-Database-Schema-Code.md)
**Contains:**
- Complete Drizzle ORM schema definitions (31 tables)
- Table relationships and foreign keys
- Database configuration
- Type definitions

**Files Documented:**
- `drizzle/schema.ts` - All table definitions
- `drizzle/relations.ts` - Table relationships
- `drizzle.config.ts` - Drizzle configuration
- `server/db.ts` - Database connection

**Lines of Code:** ~800 lines

---

### 2. [Authentication Code](./02-Authentication-Code.md)
**Contains:**
- Server-side authentication (login, logout, register)
- Client-side auth hooks
- Protected route patterns
- Session management
- Cookie handling

**Files Documented:**
- `server/authRouter.ts` - Auth API endpoints
- `server/_core/cookies.ts` - Cookie configuration
- `server/_core/context.ts` - TRPC context with auth
- `server/_core/trpc.ts` - Protected procedures
- `client/src/_core/hooks/useAuth.ts` - Auth hook
- `client/src/pages/Login.tsx` - Login page
- `client/src/App.tsx` - Protected routes

**Lines of Code:** ~450 lines

---

## Complete Source Code (All Files)

### Location: `./source/`

All source code files have been copied to the `source/` subdirectory for easy access:

```
source/
├── client/          # Frontend React application
│   ├── components/  # React components
│   ├── pages/       # Page components
│   ├── lib/         # Utilities and configurations
│   └── hooks/       # Custom React hooks
├── server/          # Backend Node.js/Express application
│   ├── _core/       # Core server functionality
│   ├── routers/     # TRPC API routers
│   └── db.ts        # Database connection
└── drizzle/         # Database schema and migrations
    ├── schema.ts    # Table definitions
    ├── relations.ts # Relationships
    └── migrations/  # SQL migration files
```

---

## Source Code Statistics

**Total Project Size:** 2.1 MB  
**Total Lines of Code:** 23,100 lines  
**Total Files:** 194 files

### Breakdown by Module:

| Module | Files | Lines | Description |
|--------|-------|-------|-------------|
| **Frontend (Client)** | 95 | 12,500 | React components, pages, hooks |
| **Backend (Server)** | 25 | 8,600 | TRPC routers, API logic |
| **Database (Drizzle)** | 15 | 1,200 | Schema, migrations |
| **UI Components** | 50 | 800 | Shadcn/UI components |
| **Configuration** | 9 | 200 | Config files |

---

## Key Files Reference

### Frontend Entry Points
- `client/src/main.tsx` - Application entry point
- `client/src/App.tsx` - Main app component with routing
- `client/src/lib/trpc.ts` - TRPC client setup

### Backend Entry Points
- `server/_core/index.ts` - Server entry point
- `server/routers.ts` - Main router aggregation
- `server/db.ts` - Database connection

### Core Routers
- `server/authRouter.ts` - Authentication
- `server/reportsRouter.ts` - Financial reports
- `server/transactionRouters.ts` - Transactions (sales, payments)
- `server/vatRouter.ts` - VAT management
- `server/inventoryRouter.ts` - Inventory management
- `server/payrollRouter.ts` - Payroll management

### Key Frontend Pages
- `client/src/pages/Login.tsx` - Login page
- `client/src/pages/ClientDashboard.tsx` - Main dashboard
- `client/src/pages/ChartOfAccounts.tsx` - Chart of accounts
- `client/src/pages/reports/TrialBalance.tsx` - Trial balance report
- `client/src/pages/reports/IncomeStatement.tsx` - Income statement
- `client/src/pages/reports/BalanceSheet.tsx` - Balance sheet

---

## How to Use This Documentation

### For Developers:

1. **Understanding the Architecture:**
   - Start with the main documentation in `/docs/01-System-Overview-Architecture.md`
   - Review database schema in `01-Database-Schema-Code.md`
   - Study authentication flow in `02-Authentication-Code.md`

2. **Working with Specific Features:**
   - Find the relevant router file in `source/server/`
   - Check the corresponding frontend page in `source/client/src/pages/`
   - Review the database tables used in `source/drizzle/schema.ts`

3. **Adding New Features:**
   - Create new router in `server/`
   - Add corresponding frontend page in `client/src/pages/`
   - Update database schema if needed in `drizzle/schema.ts`
   - Run `pnpm db:push` to apply migrations

### For Code Review:

1. **Backend Code:**
   - All routers are in `source/server/`
   - Each router handles specific domain (auth, reports, transactions, etc.)
   - TRPC provides type-safe API

2. **Frontend Code:**
   - Pages are in `source/client/src/pages/`
   - Reusable components in `source/client/src/components/`
   - Custom hooks in `source/client/src/hooks/` and `source/client/src/_core/hooks/`

3. **Database Code:**
   - Schema definitions in `source/drizzle/schema.ts`
   - Migrations in `source/drizzle/migrations/`

---

## Code Standards

### TypeScript
- Strict type checking enabled
- All files use TypeScript (.ts, .tsx)
- Type inference where possible
- Explicit types for public APIs

### Naming Conventions
- **Files:** camelCase for utilities, PascalCase for components
- **Variables:** camelCase
- **Constants:** UPPER_SNAKE_CASE
- **Components:** PascalCase
- **Database tables:** camelCase

### Code Organization
- One component per file
- Related files grouped in folders
- Shared utilities in `lib/` or `_core/`
- Types exported from source files

---

## Dependencies

### Frontend
- React 18.3.1
- TypeScript 5.9.3
- TRPC 11.6.0
- Tailwind CSS
- Shadcn/UI
- Wouter (routing)
- TanStack Query

### Backend
- Node.js 22.13.0
- Express
- TRPC 11.6.0
- Drizzle ORM
- MySQL2
- Bcrypt
- Zod (validation)

---

## Next Steps

1. **Explore the Code:**
   - Browse `source/` directory
   - Read documented code files
   - Review API endpoints

2. **Run the Project:**
   - Follow setup guide in `/docs/05-Deployment-Technical-Guide.md`
   - Install dependencies: `pnpm install`
   - Run dev server: `pnpm dev`

3. **Make Changes:**
   - Create feature branch
   - Make your changes
   - Test thoroughly
   - Create checkpoint

---

## Support

For questions about the code:
- Review the main documentation in `/docs/`
- Check API reference in `/docs/03-API-Reference.md`
- See deployment guide in `/docs/05-Deployment-Technical-Guide.md`

---

**Last Updated:** October 27, 2025  
**Version:** 94b604f7  
**Total Code Size:** 2.1 MB (23,100 lines)

