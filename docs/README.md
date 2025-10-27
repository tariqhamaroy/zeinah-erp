# AFAQ Al Ain AI Accounting System - Complete Documentation

## Welcome to the Complete System Documentation

This documentation provides comprehensive information about the AFAQ Al Ain AI Accounting System (Zeinah ERP), a full-featured accounting and ERP solution designed specifically for UAE businesses.

---

## Documentation Structure

### [Part 1: System Overview & Architecture](./01-System-Overview-Architecture.md)
**What you'll learn:**
- Executive summary and project overview
- System architecture and technology stack
- Project structure and organization
- Key architectural decisions
- Core features overview
- Security architecture
- Database architecture overview
- API architecture overview

**Who should read this:**
- Project managers
- System architects
- New developers joining the project
- Technical decision makers

---

### [Part 2: Database Schema](./02-Database-Schema.md)
**What you'll learn:**
- Complete database schema reference
- All 31 tables with detailed column descriptions
- Table relationships and foreign keys
- Data types and conventions
- Indexes and constraints
- Best practices for data management

**Who should read this:**
- Database administrators
- Backend developers
- Data analysts
- System integrators

**Key Sections:**
- Core Tables (users, companies)
- Accounting Tables (chartOfAccounts, journalEntries)
- Transaction Tables (sales, purchases, payments)
- Tax Tables (VAT, corporate tax)
- Inventory, Payroll, Banking tables
- Data type conventions

---

### [Part 3: API Reference](./03-API-Reference.md)
**What you'll learn:**
- Complete TRPC API documentation
- All endpoints with input/output schemas
- Authentication and authorization
- Error handling
- Usage examples for each endpoint

**Who should read this:**
- Frontend developers
- API consumers
- Integration developers
- QA testers

**Key Sections:**
- Authentication API (login, register, logout)
- Company API (registration, profile)
- Chart of Accounts API (CRUD operations)
- Journal Entry API (transaction management)
- Reports API (financial statements)
- Transaction APIs (sales, purchases, payments)
- VAT API (tax compliance)
- Document API (file management)

---

### [Part 4: Frontend Documentation & User Guide](./04-Frontend-User-Guide.md)
**What you'll learn:**
- Frontend architecture and components
- User interface documentation
- Step-by-step user guides
- Page-by-page feature documentation
- Best practices for using the system

**Who should read this:**
- End users (accountants, bookkeepers)
- Frontend developers
- UI/UX designers
- Training personnel
- Customer support

**Key Sections:**
- Frontend architecture
- Component structure
- Getting started guide
- Chart of accounts setup
- Recording transactions
- Generating financial reports
- VAT management
- Document management

---

### [Part 5: Deployment & Technical Guide](./05-Deployment-Technical-Guide.md)
**What you'll learn:**
- Development environment setup
- Environment configuration
- Database management with Drizzle ORM
- Deployment procedures (Manus Platform and VPS)
- Troubleshooting common issues
- Performance optimization
- Security best practices

**Who should read this:**
- DevOps engineers
- System administrators
- Backend developers
- Technical support

**Key Sections:**
- Development setup
- Environment variables
- Database migrations
- Manus Platform deployment
- Manual VPS deployment
- PM2 process management
- Nginx configuration
- Troubleshooting guide
- Performance optimization
- Security hardening

---

## Quick Start Guide

### For End Users

1. **Getting Started:**
   - Read [Part 4: User Guide](./04-Frontend-User-Guide.md#getting-started)
   - Follow company registration steps
   - Set up chart of accounts
   - Start recording transactions

2. **Common Tasks:**
   - [Creating journal entries](./04-Frontend-User-Guide.md#journal-entries)
   - [Recording sales invoices](./04-Frontend-User-Guide.md#sales-invoices)
   - [Generating reports](./04-Frontend-User-Guide.md#financial-reports)
   - [Managing VAT](./04-Frontend-User-Guide.md#vat-management)

---

### For Developers

1. **Setup Development Environment:**
   - Read [Part 5: Development Setup](./05-Deployment-Technical-Guide.md#development-setup)
   - Clone repository
   - Install dependencies
   - Configure environment
   - Run migrations
   - Start dev server

2. **Understanding the Codebase:**
   - Read [Part 1: Architecture](./01-System-Overview-Architecture.md#system-architecture)
   - Review [Part 2: Database Schema](./02-Database-Schema.md)
   - Study [Part 3: API Reference](./03-API-Reference.md)
   - Explore frontend components in [Part 4](./04-Frontend-User-Guide.md#component-structure)

3. **Making Changes:**
   - Understand the [project structure](./01-System-Overview-Architecture.md#project-structure)
   - Follow [database migration workflow](./05-Deployment-Technical-Guide.md#schema-changes-workflow)
   - Test with [debugging tools](./05-Deployment-Technical-Guide.md#debugging-tools)

---

### For System Administrators

1. **Deployment:**
   - Choose deployment method:
     - [Manus Platform](./05-Deployment-Technical-Guide.md#manus-platform-deployment) (recommended)
     - [Manual VPS deployment](./05-Deployment-Technical-Guide.md#manual-deployment-vpscloud)
   - Configure environment variables
   - Set up database
   - Configure SSL/HTTPS
   - Set up backups

2. **Maintenance:**
   - [Database backups](./05-Deployment-Technical-Guide.md#database-backup)
   - [Monitoring](./05-Deployment-Technical-Guide.md#monitoring)
   - [Performance optimization](./05-Deployment-Technical-Guide.md#performance-optimization)
   - [Security updates](./05-Deployment-Technical-Guide.md#security-best-practices)

---

## System Features

### Financial Management
✅ Chart of Accounts with unlimited hierarchy  
✅ Double-entry bookkeeping  
✅ Journal entries with validation  
✅ Trial balance  
✅ Income statement (P&L)  
✅ Balance sheet  
✅ Cash flow statement  
✅ Statement of changes in equity  

### Transaction Management
✅ Sales invoices with VAT  
✅ Cash receipts  
✅ Cash payments  
✅ Purchase orders  
✅ Purchase invoices  
✅ Supplier payments  

### UAE Tax Compliance
✅ VAT registration and configuration  
✅ VAT transaction tracking  
✅ VAT return filing (FTA format)  
✅ Corporate tax calculation  
✅ Tax return preparation  

### Inventory Management
✅ Inventory item master  
✅ Stock movements  
✅ Stock adjustments  
✅ Goods receipt notes  
✅ Multi-location support  

### Payroll Management
✅ Employee management  
✅ Payroll processing  
✅ Salary components  
✅ Employee loans  
✅ End of service benefits  

### Advanced Features
✅ Bank reconciliation  
✅ Vendor reconciliation  
✅ Accounts receivable aging  
✅ Financial ratio analysis  
✅ Document management (S3 storage)  
✅ Cost center tracking  
✅ Multi-user support  
✅ Role-based access control  

---

## Technology Stack

### Frontend
- **React 18.3.1** - UI framework
- **TypeScript 5.9.3** - Type safety
- **Tailwind CSS** - Styling
- **Shadcn/UI** - Component library
- **TRPC** - Type-safe API client
- **TanStack Query** - Server state management
- **Recharts** - Data visualization

### Backend
- **Node.js 22.13.0** - Runtime
- **Express** - Web framework
- **TRPC 11.6.0** - Type-safe API
- **Drizzle ORM** - Database ORM
- **MySQL 8.0** - Database
- **JWT (Jose)** - Authentication
- **Bcrypt** - Password hashing

### Infrastructure
- **Manus Platform** - Deployment platform
- **AWS S3** - File storage
- **PM2** - Process management
- **Nginx** - Reverse proxy

---

## System Requirements

### Development Environment
- **OS:** Windows 10+, macOS 10.15+, Ubuntu 20.04+
- **RAM:** 8GB minimum, 16GB recommended
- **Storage:** 10GB free space
- **Node.js:** 22.13.0 or higher
- **MySQL:** 8.0 or higher

### Production Environment
- **OS:** Ubuntu 22.04 LTS (recommended)
- **RAM:** 2GB minimum, 4GB recommended
- **Storage:** 20GB minimum
- **CPU:** 2 cores minimum
- **MySQL:** 8.0 or higher
- **HTTPS:** SSL certificate required

---

## Support and Resources

### Documentation
- [System Overview](./01-System-Overview-Architecture.md)
- [Database Schema](./02-Database-Schema.md)
- [API Reference](./03-API-Reference.md)
- [User Guide](./04-Frontend-User-Guide.md)
- [Technical Guide](./05-Deployment-Technical-Guide.md)

### Getting Help
- **Technical Issues:** Check [Troubleshooting Guide](./05-Deployment-Technical-Guide.md#troubleshooting)
- **User Questions:** Refer to [User Guide](./04-Frontend-User-Guide.md)
- **API Questions:** Check [API Reference](./03-API-Reference.md)
- **Database Issues:** Review [Database Schema](./02-Database-Schema.md)

---

## Version Information

**Current Version:** d786d29e  
**Last Updated:** October 27, 2025  
**Node.js Version:** 22.13.0  
**Database Version:** MySQL 8.0  
**Framework:** React 18.3.1 + TRPC 11.6.0  

---

## License

Copyright © 2025 AFAQ Al Ain Tax Consultant & Bookkeeping. All rights reserved.

---

## Changelog

### Version d786d29e (October 27, 2025)
- ✅ Fixed authentication cookie issue (sameSite configuration)
- ✅ Fixed database connection (DATABASE_URL configuration)
- ✅ Fixed all TypeScript compilation errors (20+ deprecated callbacks)
- ✅ Added comprehensive error handling to all report pages
- ✅ Fixed Trial Balance floating-point comparison
- ✅ Applied database migrations
- ✅ Created complete system documentation

### Previous Versions
- Version a0b2327d: Initial database setup and migration
- Version f229091a: TypeScript error fixes
- Version be3c8ffe: Report page error handling

---

## Next Steps

### For New Users
1. Read [Getting Started Guide](./04-Frontend-User-Guide.md#getting-started)
2. Register your company
3. Set up chart of accounts
4. Start recording transactions

### For Developers
1. Read [System Architecture](./01-System-Overview-Architecture.md)
2. Set up [Development Environment](./05-Deployment-Technical-Guide.md#development-setup)
3. Review [API Documentation](./03-API-Reference.md)
4. Start coding!

### For Administrators
1. Plan [Deployment Strategy](./05-Deployment-Technical-Guide.md#deployment-guide)
2. Configure [Environment](./05-Deployment-Technical-Guide.md#environment-configuration)
3. Set up [Monitoring](./05-Deployment-Technical-Guide.md#monitoring)
4. Implement [Security](./05-Deployment-Technical-Guide.md#security-best-practices)

---

**Thank you for using AFAQ Al Ain AI Accounting System!**

