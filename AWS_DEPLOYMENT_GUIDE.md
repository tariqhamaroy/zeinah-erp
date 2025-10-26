# Zeinah ERP - AWS Deployment Guide

Complete guide for deploying the AFAQ Al Ain AI Accounting System (Zeinah ERP) to Amazon Web Services.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Prerequisites](#prerequisites)
3. [AWS Services Setup](#aws-services-setup)
4. [Database Setup (RDS)](#database-setup-rds)
5. [Application Deployment (EC2/ECS)](#application-deployment-ec2ecs)
6. [Storage Configuration (S3)](#storage-configuration-s3)
7. [Domain & SSL Setup](#domain--ssl-setup)
8. [Environment Variables](#environment-variables)
9. [Security Configuration](#security-configuration)
10. [Monitoring & Logging](#monitoring--logging)
11. [Backup & Disaster Recovery](#backup--disaster-recovery)
12. [Scaling & Performance](#scaling--performance)
13. [Cost Optimization](#cost-optimization)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     CloudFront (CDN)                         │
│                  SSL/TLS Termination                         │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                Application Load Balancer                     │
│              (Health Checks + Auto Scaling)                  │
└─────┬──────────────────────────────────────────┬────────────┘
      │                                           │
┌─────▼──────────┐                      ┌────────▼───────────┐
│   EC2/ECS      │                      │    EC2/ECS         │
│   Instance 1   │                      │    Instance 2      │
│  (Node.js App) │                      │  (Node.js App)     │
└────────┬───────┘                      └────────┬───────────┘
         │                                       │
         └───────────────┬───────────────────────┘
                         │
         ┌───────────────▼──────────────┐
         │   RDS MySQL/TiDB             │
         │   (Multi-AZ for HA)          │
         └──────────────────────────────┘
                         │
         ┌───────────────▼──────────────┐
         │   S3 Bucket                  │
         │   (Document Storage)         │
         └──────────────────────────────┘
```

---

## Prerequisites

### Required AWS Account Setup
- AWS Account with billing enabled
- IAM user with AdministratorAccess or specific permissions:
  - EC2, RDS, S3, CloudFront, Route53, ACM, IAM, CloudWatch

### Local Development Tools
- AWS CLI v2 installed and configured
- Node.js 22.x
- pnpm package manager
- Git

### Domain Name
- Registered domain (e.g., `zeinah-erp.com`)
- Access to DNS management

---

## AWS Services Setup

### 1. Create VPC (Virtual Private Cloud)

```bash
# Create VPC
aws ec2 create-vpc --cidr-block 10.0.0.0/16 --tag-specifications 'ResourceType=vpc,Tags=[{Key=Name,Value=zeinah-erp-vpc}]'

# Create Subnets (Public & Private in 2 AZs for HA)
# Public Subnet 1 (AZ-1)
aws ec2 create-subnet --vpc-id <VPC_ID> --cidr-block 10.0.1.0/24 --availability-zone us-east-1a

# Public Subnet 2 (AZ-2)
aws ec2 create-subnet --vpc-id <VPC_ID> --cidr-block 10.0.2.0/24 --availability-zone us-east-1b

# Private Subnet 1 (AZ-1) - for RDS
aws ec2 create-subnet --vpc-id <VPC_ID> --cidr-block 10.0.10.0/24 --availability-zone us-east-1a

# Private Subnet 2 (AZ-2) - for RDS
aws ec2 create-subnet --vpc-id <VPC_ID> --cidr-block 10.0.11.0/24 --availability-zone us-east-1b

# Create Internet Gateway
aws ec2 create-internet-gateway --tag-specifications 'ResourceType=internet-gateway,Tags=[{Key=Name,Value=zeinah-erp-igw}]'
aws ec2 attach-internet-gateway --vpc-id <VPC_ID> --internet-gateway-id <IGW_ID>

# Create Route Table for Public Subnets
aws ec2 create-route-table --vpc-id <VPC_ID>
aws ec2 create-route --route-table-id <RT_ID> --destination-cidr-block 0.0.0.0/0 --gateway-id <IGW_ID>
```

---

## Database Setup (RDS)

### Option 1: Amazon RDS MySQL (Recommended for Standard Deployment)

```bash
# Create DB Subnet Group
aws rds create-db-subnet-group \
  --db-subnet-group-name zeinah-erp-db-subnet \
  --db-subnet-group-description "Zeinah ERP Database Subnet Group" \
  --subnet-ids subnet-xxx subnet-yyy

# Create RDS MySQL Instance
aws rds create-db-instance \
  --db-instance-identifier zeinah-erp-db \
  --db-instance-class db.t3.medium \
  --engine mysql \
  --engine-version 8.0.35 \
  --master-username admin \
  --master-user-password <STRONG_PASSWORD> \
  --allocated-storage 100 \
  --storage-type gp3 \
  --storage-encrypted \
  --vpc-security-group-ids <SG_ID> \
  --db-subnet-group-name zeinah-erp-db-subnet \
  --backup-retention-period 7 \
  --preferred-backup-window "03:00-04:00" \
  --preferred-maintenance-window "sun:04:00-sun:05:00" \
  --multi-az \
  --publicly-accessible false \
  --enable-cloudwatch-logs-exports '["error","general","slowquery"]'
```

**Database Configuration:**
- Instance: `db.t3.medium` (2 vCPU, 4 GB RAM) - Scale up as needed
- Storage: 100 GB GP3 (can auto-scale to 1000 GB)
- Multi-AZ: Enabled for high availability
- Backups: 7-day retention, automated daily backups
- Encryption: At-rest encryption enabled

### Option 2: TiDB Cloud (Recommended for High Scale)

For 10,000+ companies with high transaction volume:

1. Sign up at https://tidbcloud.com
2. Create a Serverless Tier cluster (starts free, scales automatically)
3. Get connection string (MySQL-compatible)
4. Use the connection string in `DATABASE_URL`

---

## Application Deployment (EC2/ECS)

### Option A: EC2 Deployment (Simple, Direct Control)

#### 1. Create EC2 Instance

```bash
# Create Security Group
aws ec2 create-security-group \
  --group-name zeinah-erp-app-sg \
  --description "Security group for Zeinah ERP application" \
  --vpc-id <VPC_ID>

# Allow HTTP/HTTPS
aws ec2 authorize-security-group-ingress --group-id <SG_ID> --protocol tcp --port 80 --cidr 0.0.0.0/0
aws ec2 authorize-security-group-ingress --group-id <SG_ID> --protocol tcp --port 443 --cidr 0.0.0.0/0
aws ec2 authorize-security-group-ingress --group-id <SG_ID> --protocol tcp --port 22 --cidr <YOUR_IP>/32

# Launch EC2 Instance
aws ec2 run-instances \
  --image-id ami-0c55b159cbfafe1f0 \
  --instance-type t3.medium \
  --key-name <YOUR_KEY_PAIR> \
  --security-group-ids <SG_ID> \
  --subnet-id <PUBLIC_SUBNET_ID> \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=zeinah-erp-app}]' \
  --user-data file://user-data.sh
```

#### 2. User Data Script (`user-data.sh`)

```bash
#!/bin/bash
# Update system
yum update -y

# Install Node.js 22
curl -fsSL https://rpm.nodesource.com/setup_22.x | bash -
yum install -y nodejs

# Install pnpm
npm install -g pnpm

# Install PM2 for process management
npm install -g pm2

# Install Nginx as reverse proxy
amazon-linux-extras install nginx1 -y

# Clone application
cd /home/ec2-user
git clone https://github.com/your-org/zeinah-erp.git
cd zeinah-erp

# Install dependencies
pnpm install

# Build application
pnpm build

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup

# Configure Nginx
cat > /etc/nginx/conf.d/zeinah-erp.conf << 'EOF'
server {
    listen 80;
    server_name _;

    location / {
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
EOF

# Start Nginx
systemctl start nginx
systemctl enable nginx
```

#### 3. PM2 Ecosystem Config (`ecosystem.config.js`)

```javascript
module.exports = {
  apps: [{
    name: 'zeinah-erp',
    script: 'server/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: '/var/log/zeinah-erp/error.log',
    out_file: '/var/log/zeinah-erp/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    max_memory_restart: '1G',
    autorestart: true,
    watch: false
  }]
};
```

### Option B: ECS Deployment (Container-based, Auto-scaling)

#### 1. Create Dockerfile

```dockerfile
FROM node:22-alpine

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install pnpm and dependencies
RUN npm install -g pnpm && pnpm install --frozen-lockfile

# Copy application code
COPY . .

# Build application
RUN pnpm build

EXPOSE 3000

CMD ["node", "server/index.js"]
```

#### 2. Build and Push to ECR

```bash
# Create ECR repository
aws ecr create-repository --repository-name zeinah-erp

# Get login token
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com

# Build image
docker build -t zeinah-erp .

# Tag image
docker tag zeinah-erp:latest <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/zeinah-erp:latest

# Push to ECR
docker push <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/zeinah-erp:latest
```

#### 3. Create ECS Cluster and Service

```bash
# Create ECS Cluster
aws ecs create-cluster --cluster-name zeinah-erp-cluster

# Create Task Definition (task-definition.json)
# Create ECS Service with ALB
aws ecs create-service \
  --cluster zeinah-erp-cluster \
  --service-name zeinah-erp-service \
  --task-definition zeinah-erp-task \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx,subnet-yyy],securityGroups=[sg-xxx],assignPublicIp=ENABLED}" \
  --load-balancers "targetGroupArn=<TG_ARN>,containerName=zeinah-erp,containerPort=3000"
```

---

## Storage Configuration (S3)

### Create S3 Bucket for Document Storage

```bash
# Create bucket
aws s3 mb s3://zeinah-erp-documents --region us-east-1

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket zeinah-erp-documents \
  --versioning-configuration Status=Enabled

# Enable encryption
aws s3api put-bucket-encryption \
  --bucket zeinah-erp-documents \
  --server-side-encryption-configuration '{
    "Rules": [{
      "ApplyServerSideEncryptionByDefault": {
        "SSEAlgorithm": "AES256"
      }
    }]
  }'

# Configure CORS
aws s3api put-bucket-cors \
  --bucket zeinah-erp-documents \
  --cors-configuration file://cors.json

# Set lifecycle policy (optional - delete old versions after 90 days)
aws s3api put-bucket-lifecycle-configuration \
  --bucket zeinah-erp-documents \
  --lifecycle-configuration file://lifecycle.json
```

**cors.json:**
```json
{
  "CORSRules": [{
    "AllowedOrigins": ["https://zeinah-erp.com"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedHeaders": ["*"],
    "MaxAgeSeconds": 3000
  }]
}
```

---

## Domain & SSL Setup

### 1. Request SSL Certificate (ACM)

```bash
# Request certificate
aws acm request-certificate \
  --domain-name zeinah-erp.com \
  --subject-alternative-names *.zeinah-erp.com \
  --validation-method DNS \
  --region us-east-1

# Get validation records
aws acm describe-certificate --certificate-arn <CERT_ARN>

# Add CNAME records to your DNS (Route53 or external)
```

### 2. Configure Route53 (if using AWS DNS)

```bash
# Create hosted zone
aws route53 create-hosted-zone --name zeinah-erp.com --caller-reference $(date +%s)

# Create A record pointing to ALB
aws route53 change-resource-record-sets --hosted-zone-id <ZONE_ID> --change-batch file://dns-record.json
```

### 3. Setup CloudFront (Optional but Recommended)

```bash
# Create CloudFront distribution
aws cloudfront create-distribution --distribution-config file://cloudfront-config.json
```

Benefits:
- Global CDN for faster load times
- DDoS protection
- SSL/TLS termination
- Caching static assets

---

## Environment Variables

Create `.env.production` file on EC2 or configure in ECS Task Definition:

```bash
# Database
DATABASE_URL=mysql://admin:password@zeinah-erp-db.xxxxx.us-east-1.rds.amazonaws.com:3306/zeinah_erp

# JWT Secret (generate with: openssl rand -base64 32)
JWT_SECRET=your-super-secret-jwt-key-change-this

# OAuth (Manus Auth - pre-configured)
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im
VITE_APP_ID=your-app-id

# Owner Info
OWNER_OPEN_ID=your-owner-openid
OWNER_NAME=AFAQ Al Ain

# S3 Storage
AWS_REGION=us-east-1
AWS_S3_BUCKET=zeinah-erp-documents
AWS_ACCESS_KEY_ID=<IAM_ACCESS_KEY>
AWS_SECRET_ACCESS_KEY=<IAM_SECRET_KEY>

# Built-in Services
BUILT_IN_FORGE_API_URL=https://forge.manus.im
BUILT_IN_FORGE_API_KEY=your-forge-api-key

# Application
NODE_ENV=production
PORT=3000
VITE_APP_TITLE=Zeinah ERP
VITE_APP_LOGO=/logo.png

# Analytics (optional)
VITE_ANALYTICS_ENDPOINT=https://analytics.example.com
VITE_ANALYTICS_WEBSITE_ID=your-website-id
```

**Security Best Practice:** Use AWS Secrets Manager or Parameter Store for sensitive values:

```bash
# Store secrets
aws secretsmanager create-secret --name zeinah-erp/database-url --secret-string "mysql://..."
aws secretsmanager create-secret --name zeinah-erp/jwt-secret --secret-string "your-jwt-secret"

# Retrieve in application
aws secretsmanager get-secret-value --secret-id zeinah-erp/database-url --query SecretString --output text
```

---

## Security Configuration

### 1. IAM Roles and Policies

**EC2 Instance Role:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::zeinah-erp-documents/*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "secretsmanager:GetSecretValue"
      ],
      "Resource": "arn:aws:secretsmanager:*:*:secret:zeinah-erp/*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents"
      ],
      "Resource": "arn:aws:logs:*:*:*"
    }
  ]
}
```

### 2. Security Group Rules

**Application Security Group:**
- Inbound: Port 80 (HTTP) from ALB only
- Inbound: Port 443 (HTTPS) from ALB only
- Inbound: Port 22 (SSH) from your IP only (for management)
- Outbound: All traffic

**Database Security Group:**
- Inbound: Port 3306 (MySQL) from Application SG only
- Outbound: None needed

### 3. Enable AWS WAF (Web Application Firewall)

```bash
# Create WAF Web ACL
aws wafv2 create-web-acl \
  --name zeinah-erp-waf \
  --scope REGIONAL \
  --default-action Allow={} \
  --rules file://waf-rules.json \
  --visibility-config SampledRequestsEnabled=true,CloudWatchMetricsEnabled=true,MetricName=ZeinahERPWAF
```

**Protection against:**
- SQL Injection
- XSS attacks
- DDoS attacks
- Rate limiting

---

## Monitoring & Logging

### 1. CloudWatch Logs

```bash
# Create log group
aws logs create-log-group --log-group-name /aws/zeinah-erp/application

# Set retention
aws logs put-retention-policy \
  --log-group-name /aws/zeinah-erp/application \
  --retention-in-days 30
```

### 2. CloudWatch Alarms

```bash
# CPU Utilization Alarm
aws cloudwatch put-metric-alarm \
  --alarm-name zeinah-erp-high-cpu \
  --alarm-description "Alert when CPU exceeds 80%" \
  --metric-name CPUUtilization \
  --namespace AWS/EC2 \
  --statistic Average \
  --period 300 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 2 \
  --alarm-actions <SNS_TOPIC_ARN>

# Database Connection Alarm
aws cloudwatch put-metric-alarm \
  --alarm-name zeinah-erp-db-connections \
  --alarm-description "Alert when DB connections exceed 80%" \
  --metric-name DatabaseConnections \
  --namespace AWS/RDS \
  --statistic Average \
  --period 300 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 2 \
  --alarm-actions <SNS_TOPIC_ARN>
```

### 3. Application Performance Monitoring (APM)

Consider integrating:
- **AWS X-Ray** for distributed tracing
- **New Relic** or **Datadog** for comprehensive APM
- **Sentry** for error tracking

---

## Backup & Disaster Recovery

### 1. RDS Automated Backups

Already configured in RDS setup:
- Daily automated backups (7-day retention)
- Backup window: 03:00-04:00 UTC
- Point-in-time recovery enabled

### 2. Manual Snapshots

```bash
# Create manual snapshot
aws rds create-db-snapshot \
  --db-instance-identifier zeinah-erp-db \
  --db-snapshot-identifier zeinah-erp-db-snapshot-$(date +%Y%m%d)

# Copy snapshot to another region (DR)
aws rds copy-db-snapshot \
  --source-db-snapshot-identifier arn:aws:rds:us-east-1:xxx:snapshot:zeinah-erp-db-snapshot-20250126 \
  --target-db-snapshot-identifier zeinah-erp-db-snapshot-20250126-dr \
  --region eu-west-1
```

### 3. S3 Backup

S3 versioning is enabled, providing automatic backup of all documents.

**Cross-region replication (optional):**
```bash
aws s3api put-bucket-replication \
  --bucket zeinah-erp-documents \
  --replication-configuration file://replication.json
```

### 4. Disaster Recovery Plan

**RTO (Recovery Time Objective):** 4 hours  
**RPO (Recovery Point Objective):** 1 hour

**Recovery Steps:**
1. Restore RDS from latest snapshot (30-45 minutes)
2. Launch new EC2/ECS instances (10-15 minutes)
3. Update DNS to point to new infrastructure (5-10 minutes)
4. Verify application functionality (30 minutes)

---

## Scaling & Performance

### 1. Auto Scaling (EC2)

```bash
# Create Launch Template
aws ec2 create-launch-template \
  --launch-template-name zeinah-erp-template \
  --version-description "v1" \
  --launch-template-data file://launch-template.json

# Create Auto Scaling Group
aws autoscaling create-auto-scaling-group \
  --auto-scaling-group-name zeinah-erp-asg \
  --launch-template LaunchTemplateName=zeinah-erp-template,Version='$Latest' \
  --min-size 2 \
  --max-size 10 \
  --desired-capacity 2 \
  --vpc-zone-identifier "subnet-xxx,subnet-yyy" \
  --target-group-arns <TG_ARN> \
  --health-check-type ELB \
  --health-check-grace-period 300

# Create Scaling Policies
aws autoscaling put-scaling-policy \
  --auto-scaling-group-name zeinah-erp-asg \
  --policy-name scale-up \
  --scaling-adjustment 2 \
  --adjustment-type ChangeInCapacity \
  --cooldown 300
```

### 2. Database Scaling

**Vertical Scaling (Increase instance size):**
```bash
aws rds modify-db-instance \
  --db-instance-identifier zeinah-erp-db \
  --db-instance-class db.r6g.xlarge \
  --apply-immediately
```

**Read Replicas (for read-heavy workloads):**
```bash
aws rds create-db-instance-read-replica \
  --db-instance-identifier zeinah-erp-db-replica \
  --source-db-instance-identifier zeinah-erp-db \
  --db-instance-class db.t3.medium
```

### 3. Caching Strategy

**ElastiCache Redis (optional):**
```bash
aws elasticache create-cache-cluster \
  --cache-cluster-id zeinah-erp-cache \
  --engine redis \
  --cache-node-type cache.t3.micro \
  --num-cache-nodes 1 \
  --security-group-ids <SG_ID> \
  --subnet-group-name zeinah-erp-cache-subnet
```

Use for:
- Session storage
- Frequently accessed data (Chart of Accounts, user profiles)
- API response caching

---

## Cost Optimization

### Estimated Monthly Costs (UAE Region - me-south-1)

| Service | Configuration | Monthly Cost (USD) |
|---------|--------------|-------------------|
| EC2 (t3.medium × 2) | 2 vCPU, 4GB RAM each | ~$60 |
| RDS MySQL (db.t3.medium) | Multi-AZ, 100GB storage | ~$120 |
| S3 Storage | 100GB documents | ~$2.30 |
| Data Transfer | 500GB/month | ~$45 |
| CloudFront | 500GB/month | ~$42 |
| ALB | Application Load Balancer | ~$22 |
| **Total** | | **~$291/month** |

### Cost Optimization Tips

1. **Use Reserved Instances** - Save up to 72% on EC2/RDS by committing to 1-3 years
2. **Right-size instances** - Start small, scale up based on actual usage
3. **S3 Lifecycle Policies** - Move old documents to Glacier after 90 days
4. **CloudFront Caching** - Reduce origin requests and data transfer costs
5. **Auto Scaling** - Scale down during off-peak hours
6. **Spot Instances** - Use for non-critical background jobs (70-90% savings)

### Cost Monitoring

```bash
# Enable Cost Explorer
aws ce get-cost-and-usage \
  --time-period Start=2025-01-01,End=2025-01-31 \
  --granularity MONTHLY \
  --metrics BlendedCost \
  --group-by Type=SERVICE

# Set up billing alerts
aws cloudwatch put-metric-alarm \
  --alarm-name zeinah-erp-billing-alert \
  --alarm-description "Alert when monthly bill exceeds $500" \
  --metric-name EstimatedCharges \
  --namespace AWS/Billing \
  --statistic Maximum \
  --period 21600 \
  --threshold 500 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 1 \
  --alarm-actions <SNS_TOPIC_ARN>
```

---

## Post-Deployment Checklist

- [ ] Database connection verified
- [ ] S3 document upload/download working
- [ ] SSL certificate installed and HTTPS working
- [ ] DNS records propagated
- [ ] Auto-scaling configured and tested
- [ ] Backups running successfully
- [ ] CloudWatch alarms configured
- [ ] Security groups properly restricted
- [ ] IAM roles following least privilege
- [ ] Application logs flowing to CloudWatch
- [ ] Health checks passing
- [ ] Load testing completed
- [ ] Disaster recovery plan documented
- [ ] Team trained on monitoring and alerts
- [ ] Cost alerts configured

---

## Troubleshooting

### Common Issues

**1. Database Connection Timeout**
- Check security group allows traffic from app servers
- Verify DATABASE_URL is correct
- Ensure RDS is in "Available" state

**2. S3 Access Denied**
- Verify IAM role has S3 permissions
- Check bucket policy
- Ensure AWS credentials are configured

**3. High CPU Usage**
- Check CloudWatch metrics for bottlenecks
- Review slow query logs in RDS
- Consider scaling up instance size

**4. SSL Certificate Issues**
- Verify ACM certificate is validated
- Check ALB listener configuration
- Ensure security group allows port 443

---

## Support & Maintenance

### Regular Maintenance Tasks

**Weekly:**
- Review CloudWatch dashboards
- Check error logs
- Verify backup completion

**Monthly:**
- Review and optimize costs
- Update security patches
- Test disaster recovery procedures
- Review and rotate access keys

**Quarterly:**
- Perform load testing
- Review and update security policies
- Audit IAM permissions
- Update documentation

### Getting Help

- **AWS Support:** https://console.aws.amazon.com/support/
- **AFAQ Al Ain Support:** support@afaqalain.ae
- **Emergency Hotline:** +971-XXX-XXXX

---

## Conclusion

This deployment guide provides a production-ready setup for Zeinah ERP on AWS. The architecture is designed for:

✅ **High Availability** - Multi-AZ deployment with automatic failover  
✅ **Scalability** - Auto-scaling to handle 10,000+ companies  
✅ **Security** - Encryption, WAF, and security best practices  
✅ **Performance** - CDN, caching, and optimized database  
✅ **Cost-Effective** - Right-sized resources with optimization tips  

For production deployment assistance, contact the AFAQ Al Ain technical team.

---

**Document Version:** 1.0  
**Last Updated:** January 26, 2025  
**Maintained by:** AFAQ Al Ain Tax Consultant & Bookkeeping

