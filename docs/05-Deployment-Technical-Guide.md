# Part 5: Deployment & Technical Guide

## Table of Contents
1. [Development Setup](#development-setup)
2. [Environment Configuration](#environment-configuration)
3. [Database Management](#database-management)
4. [Deployment Guide](#deployment-guide)
5. [Troubleshooting](#troubleshooting)
6. [Performance Optimization](#performance-optimization)

---

## Development Setup

### Prerequisites

**Required Software:**
- Node.js 22.13.0 or higher
- PNPM 8.x or higher
- MySQL 8.0 or higher
- Git

**Installation:**
```bash
# Install Node.js (using nvm)
nvm install 22.13.0
nvm use 22.13.0

# Install PNPM
npm install -g pnpm

# Verify installations
node --version  # Should show v22.13.0
pnpm --version  # Should show 8.x.x
```

---

### Project Setup

**1. Clone Repository:**
```bash
git clone <repository-url>
cd afaq-accounting-system
```

**2. Install Dependencies:**
```bash
pnpm install
```

This installs all dependencies for both client and server.

**3. Environment Setup:**

Create `.env` file in project root:
```env
# Database
DATABASE_URL=mysql://user:password@localhost:3306/afaq_accounting

# Authentication
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
OWNER_NAME=Admin
OWNER_OPEN_ID=admin@afaq.ae

# OAuth (Manus Platform)
OAUTH_SERVER_URL=https://api.manus.im
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your-api-key

# Frontend
VITE_APP_ID=afaq-accounting-system
VITE_APP_TITLE=AFAQ Al Ain AI Accounting System
VITE_APP_LOGO=/logo.png
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
VITE_ANALYTICS_WEBSITE_ID=your-analytics-id
VITE_ANALYTICS_ENDPOINT=https://analytics.manus.im

# AWS S3 (for file storage)
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=afaq-documents
```

**4. Database Setup:**
```bash
# Create database
mysql -u root -p
CREATE DATABASE afaq_accounting;
EXIT;

# Run migrations
pnpm db:push
```

**5. Start Development Server:**
```bash
pnpm dev
```

This starts:
- Frontend dev server on `http://localhost:3000`
- Backend API server on `http://localhost:3000/api`
- TypeScript compiler in watch mode

---

## Environment Configuration

### Environment Variables

#### Database Configuration
```env
DATABASE_URL=mysql://username:password@host:port/database

# Format breakdown:
# mysql://        - Protocol
# username        - MySQL user
# password        - MySQL password
# host            - Database host (localhost or IP)
# port            - MySQL port (default 3306)
# database        - Database name
```

**Example for local development:**
```env
DATABASE_URL=mysql://root:password@localhost:3306/afaq_accounting
```

**Example for production:**
```env
DATABASE_URL=mysql://afaq_user:secure_pass@db.example.com:3306/afaq_prod
```

---

#### Authentication Configuration
```env
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters

# Security recommendations:
# - Use random string generator
# - Minimum 32 characters
# - Include letters, numbers, symbols
# - Never commit to version control
# - Different for each environment
```

**Generate secure JWT secret:**
```bash
# Using OpenSSL
openssl rand -base64 32

# Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

#### AWS S3 Configuration
```env
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
AWS_S3_BUCKET=afaq-documents-prod
```

**S3 Bucket Setup:**
1. Create S3 bucket in AWS Console
2. Set bucket policy for private access
3. Enable versioning (recommended)
4. Configure CORS for web uploads
5. Create IAM user with S3 access
6. Generate access keys

**CORS Configuration:**
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["https://yourdomain.com"],
    "ExposeHeaders": []
  }
]
```

---

## Database Management

### Drizzle ORM Commands

**Generate Migration:**
```bash
pnpm drizzle-kit generate
```

This creates SQL migration files based on schema changes.

**Apply Migrations:**
```bash
pnpm drizzle-kit migrate
```

This executes pending migrations on the database.

**Combined (Generate + Migrate):**
```bash
pnpm db:push
```

**View Database:**
```bash
pnpm drizzle-kit studio
```

Opens Drizzle Studio web interface for database browsing.

---

### Schema Changes Workflow

**1. Modify Schema:**
Edit `drizzle/schema.ts`:
```typescript
export const myNewTable = mysqlTable('myNewTable', {
  id: int('id').primaryKey().autoincrement(),
  name: varchar('name', { length: 255 }).notNull(),
  createdAt: datetime('createdAt').notNull().default(sql`CURRENT_TIMESTAMP`),
});
```

**2. Generate Migration:**
```bash
pnpm drizzle-kit generate
```

**3. Review Migration:**
Check generated SQL in `drizzle/migrations/` folder.

**4. Apply Migration:**
```bash
pnpm drizzle-kit migrate
```

**5. Verify:**
```bash
pnpm drizzle-kit studio
```

---

### Database Backup

**Manual Backup:**
```bash
# Backup database
mysqldump -u root -p afaq_accounting > backup_$(date +%Y%m%d).sql

# Restore database
mysql -u root -p afaq_accounting < backup_20251027.sql
```

**Automated Backup Script:**
```bash
#!/bin/bash
# backup.sh

DB_NAME="afaq_accounting"
DB_USER="root"
DB_PASS="password"
BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)

mysqldump -u $DB_USER -p$DB_PASS $DB_NAME > $BACKUP_DIR/backup_$DATE.sql

# Keep only last 30 days
find $BACKUP_DIR -name "backup_*.sql" -mtime +30 -delete
```

**Schedule with cron:**
```bash
# Run daily at 2 AM
0 2 * * * /path/to/backup.sh
```

---

## Deployment Guide

### Manus Platform Deployment

**1. Create Checkpoint:**
```bash
# In Manus interface or CLI
manus checkpoint create "Production release v1.0"
```

**2. Publish:**
- Click "Publish" button in Manus UI
- Or use CLI: `manus publish`

**3. Configure Domain:**
- Go to Settings → Domains
- Add custom domain
- Update DNS records
- Enable SSL

**4. Environment Variables:**
- Go to Settings → Secrets
- Add production environment variables
- Never expose sensitive keys

---

### Manual Deployment (VPS/Cloud)

**1. Server Requirements:**
- Ubuntu 22.04 LTS or similar
- 2GB RAM minimum (4GB recommended)
- 20GB storage
- Node.js 22.x
- MySQL 8.0
- Nginx (reverse proxy)
- PM2 (process manager)

**2. Server Setup:**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# Install PNPM
npm install -g pnpm

# Install MySQL
sudo apt install -y mysql-server
sudo mysql_secure_installation

# Install Nginx
sudo apt install -y nginx

# Install PM2
npm install -g pm2
```

**3. Deploy Application:**
```bash
# Clone repository
git clone <repo-url> /var/www/afaq-accounting
cd /var/www/afaq-accounting

# Install dependencies
pnpm install

# Build frontend
pnpm build

# Setup environment
cp .env.example .env
nano .env  # Edit with production values

# Run migrations
pnpm db:push

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

**4. Nginx Configuration:**
```nginx
# /etc/nginx/sites-available/afaq-accounting

server {
    listen 80;
    server_name yourdomain.com;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Frontend static files
    location / {
        root /var/www/afaq-accounting/dist;
        try_files $uri $uri/ /index.html;
    }

    # API proxy
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

**5. Enable Site:**
```bash
sudo ln -s /etc/nginx/sites-available/afaq-accounting /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

**6. SSL Certificate (Let's Encrypt):**
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

---

### PM2 Configuration

**ecosystem.config.js:**
```javascript
module.exports = {
  apps: [{
    name: 'afaq-accounting',
    script: 'tsx',
    args: 'server/_core/index.ts',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G'
  }]
};
```

**PM2 Commands:**
```bash
# Start application
pm2 start ecosystem.config.js

# View logs
pm2 logs afaq-accounting

# Monitor
pm2 monit

# Restart
pm2 restart afaq-accounting

# Stop
pm2 stop afaq-accounting

# Delete
pm2 delete afaq-accounting

# Save configuration
pm2 save

# Setup startup script
pm2 startup
```

---

## Troubleshooting

### Common Issues

#### 1. Database Connection Error
**Error:** `Error: connect ECONNREFUSED 127.0.0.1:3306`

**Solutions:**
```bash
# Check MySQL is running
sudo systemctl status mysql

# Start MySQL
sudo systemctl start mysql

# Check DATABASE_URL in .env
# Verify credentials are correct
mysql -u username -p database_name
```

---

#### 2. TypeScript Compilation Errors
**Error:** `TS2304: Cannot find name 'X'`

**Solutions:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules
pnpm install

# Clear TypeScript cache
rm -rf node_modules/.cache

# Check tsconfig.json is correct
```

---

#### 3. TRPC Type Errors
**Error:** `Type 'X' is not assignable to type 'Y'`

**Solutions:**
```bash
# Regenerate TRPC types
pnpm build

# Restart TypeScript server in IDE
# VSCode: Cmd+Shift+P → "TypeScript: Restart TS Server"
```

---

#### 4. Authentication Cookie Not Working
**Symptoms:** User logs in but immediately logged out

**Solutions:**
1. Check cookie settings in `server/_core/cookies.ts`
2. Verify `sameSite` is set to `'lax'` for same-origin
3. Ensure `secure: true` only in production (HTTPS)
4. Clear browser cookies and cache
5. Check `JWT_SECRET` is set in environment

---

#### 5. Reports Showing Blank
**Symptoms:** Report pages load but show no data

**Solutions:**
1. Check database has data:
   ```sql
   SELECT COUNT(*) FROM chartOfAccounts;
   SELECT COUNT(*) FROM journalEntries;
   ```
2. Verify user has `companyId` set
3. Check browser console for errors
4. Verify TRPC endpoints are working:
   ```bash
   curl http://localhost:3000/api/trpc/reports.trialBalance
   ```

---

#### 6. File Upload Errors
**Error:** `Failed to upload document`

**Solutions:**
1. Verify AWS credentials in `.env`
2. Check S3 bucket permissions
3. Verify CORS configuration
4. Check file size limits
5. Review server logs for detailed error

---

### Debugging Tools

**1. Browser DevTools:**
- Console: JavaScript errors
- Network: API requests/responses
- Application: Cookies, LocalStorage

**2. Server Logs:**
```bash
# PM2 logs
pm2 logs afaq-accounting

# Nginx logs
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/access.log

# MySQL logs
sudo tail -f /var/log/mysql/error.log
```

**3. Database Queries:**
```bash
# Drizzle Studio
pnpm drizzle-kit studio

# MySQL CLI
mysql -u root -p afaq_accounting

# Check table structure
DESCRIBE chartOfAccounts;

# Check data
SELECT * FROM users LIMIT 10;
```

---

## Performance Optimization

### Frontend Optimization

**1. Code Splitting:**
```typescript
// Lazy load pages
const TrialBalance = lazy(() => import('./pages/reports/TrialBalance'));

// Use in routes
<Suspense fallback={<Loading />}>
  <TrialBalance />
</Suspense>
```

**2. React Query Caching:**
```typescript
// Configure cache times
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,  // 5 minutes
      cacheTime: 10 * 60 * 1000,  // 10 minutes
    },
  },
});
```

**3. Image Optimization:**
- Use WebP format
- Lazy load images
- Compress images before upload
- Use CDN for static assets

---

### Backend Optimization

**1. Database Indexing:**
```sql
-- Add indexes for frequently queried columns
CREATE INDEX idx_company_id ON chartOfAccounts(companyId);
CREATE INDEX idx_entry_date ON journalEntries(entryDate);
CREATE INDEX idx_account_id ON journalEntryLines(accountId);
```

**2. Query Optimization:**
```typescript
// Use select to limit columns
const accounts = await db.select({
  id: chartOfAccounts.id,
  code: chartOfAccounts.code,
  name: chartOfAccounts.name
}).from(chartOfAccounts);

// Use pagination
const entries = await db.select()
  .from(journalEntries)
  .limit(50)
  .offset(page * 50);
```

**3. Caching:**
```typescript
// Cache frequently accessed data
const cache = new Map();

function getCachedCompany(id: number) {
  if (cache.has(id)) {
    return cache.get(id);
  }
  const company = db.query.companies.findFirst({ where: eq(companies.id, id) });
  cache.set(id, company);
  return company;
}
```

---

### Database Optimization

**1. Regular Maintenance:**
```sql
-- Analyze tables
ANALYZE TABLE chartOfAccounts;
ANALYZE TABLE journalEntries;

-- Optimize tables
OPTIMIZE TABLE chartOfAccounts;
OPTIMIZE TABLE journalEntries;
```

**2. Connection Pooling:**
```typescript
// In db.ts
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  database: 'afaq_accounting',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});
```

---

### Monitoring

**1. Application Monitoring:**
```bash
# PM2 monitoring
pm2 monit

# PM2 web dashboard
pm2 web
```

**2. Database Monitoring:**
```sql
-- Show running queries
SHOW PROCESSLIST;

-- Show slow queries
SHOW VARIABLES LIKE 'slow_query_log';
SET GLOBAL slow_query_log = 'ON';
```

**3. Server Monitoring:**
```bash
# CPU and memory
htop

# Disk usage
df -h

# Network
netstat -tulpn
```

---

## Security Best Practices

### 1. Environment Variables
- Never commit `.env` to version control
- Use different secrets for each environment
- Rotate secrets regularly
- Use strong, random values

### 2. Database Security
- Use strong passwords
- Limit user permissions
- Enable SSL connections
- Regular backups
- Encrypt sensitive data

### 3. API Security
- Validate all inputs
- Sanitize outputs
- Rate limiting
- CORS configuration
- HTTPS only in production

### 4. Authentication
- Strong password requirements
- Password hashing (bcrypt)
- HTTP-only cookies
- Session expiration
- Account lockout after failed attempts

---

**End of Technical Documentation**

