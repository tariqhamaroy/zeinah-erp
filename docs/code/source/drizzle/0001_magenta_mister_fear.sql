CREATE TABLE `auditLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int,
	`userId` int NOT NULL,
	`action` varchar(100) NOT NULL,
	`entityType` varchar(100),
	`entityId` int,
	`changes` text,
	`ipAddress` varchar(45),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `auditLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `chartOfAccounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`code` varchar(50) NOT NULL,
	`name` varchar(255) NOT NULL,
	`category` enum('asset','liability','equity','revenue','expense','cost_of_sales') NOT NULL,
	`accountType` varchar(100) NOT NULL,
	`parentAccountId` int,
	`isActive` boolean NOT NULL DEFAULT true,
	`openingDebit` int NOT NULL DEFAULT 0,
	`openingCredit` int NOT NULL DEFAULT 0,
	`openingBalanceDate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `chartOfAccounts_id` PRIMARY KEY(`id`),
	CONSTRAINT `company_code_idx` UNIQUE(`companyId`,`code`)
);
--> statement-breakpoint
CREATE TABLE `companies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`tradeLicenseNo` varchar(100) NOT NULL,
	`taxRegistrationNo` varchar(100),
	`phone` varchar(50),
	`email` varchar(320),
	`address` text,
	`industry` varchar(100),
	`legalStructure` varchar(100),
	`subscriptionTier` enum('basic','primary','premium','enterprise') NOT NULL DEFAULT 'basic',
	`subscriptionStatus` enum('pending','active','suspended','cancelled') NOT NULL DEFAULT 'pending',
	`subscriptionStartDate` timestamp,
	`subscriptionEndDate` timestamp,
	`financialYearStart` varchar(5),
	`vatPeriod` enum('monthly','quarterly') DEFAULT 'quarterly',
	`baseCurrency` varchar(3) DEFAULT 'AED',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `companies_id` PRIMARY KEY(`id`),
	CONSTRAINT `companies_tradeLicenseNo_unique` UNIQUE(`tradeLicenseNo`)
);
--> statement-breakpoint
CREATE TABLE `corporateTaxTransactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`fiscalYear` varchar(9) NOT NULL,
	`taxableIncome` int NOT NULL,
	`taxRate` int NOT NULL,
	`taxAmount` int NOT NULL,
	`adjustments` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `corporateTaxTransactions_id` PRIMARY KEY(`id`),
	CONSTRAINT `company_year_idx` UNIQUE(`companyId`,`fiscalYear`)
);
--> statement-breakpoint
CREATE TABLE `costCenters` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`code` varchar(50) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `costCenters_id` PRIMARY KEY(`id`),
	CONSTRAINT `cc_company_code_idx` UNIQUE(`companyId`,`code`)
);
--> statement-breakpoint
CREATE TABLE `documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`fileUrl` text NOT NULL,
	`fileKey` varchar(500) NOT NULL,
	`fileSize` int,
	`mimeType` varchar(100),
	`documentType` enum('invoice','receipt','cheque','grn','payment_voucher','other'),
	`ocrStatus` enum('pending','processing','completed','failed') NOT NULL DEFAULT 'pending',
	`ocrResult` text,
	`ocrProcessedAt` timestamp,
	`journalEntryId` int,
	`isProcessed` boolean NOT NULL DEFAULT false,
	`uploadedBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `employees` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`employeeCode` varchar(50) NOT NULL,
	`firstName` varchar(100) NOT NULL,
	`lastName` varchar(100) NOT NULL,
	`email` varchar(320),
	`phone` varchar(50),
	`position` varchar(100),
	`department` varchar(100),
	`hireDate` timestamp,
	`basicSalary` int NOT NULL,
	`allowances` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `employees_id` PRIMARY KEY(`id`),
	CONSTRAINT `emp_company_code_idx` UNIQUE(`companyId`,`employeeCode`)
);
--> statement-breakpoint
CREATE TABLE `inventoryItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`itemCode` varchar(50) NOT NULL,
	`itemName` varchar(255) NOT NULL,
	`description` text,
	`category` varchar(100),
	`unitOfMeasure` varchar(50),
	`unitCost` int NOT NULL DEFAULT 0,
	`unitPrice` int NOT NULL DEFAULT 0,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `inventoryItems_id` PRIMARY KEY(`id`),
	CONSTRAINT `inv_company_code_idx` UNIQUE(`companyId`,`itemCode`)
);
--> statement-breakpoint
CREATE TABLE `inventoryMovements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`itemId` int NOT NULL,
	`movementDate` timestamp NOT NULL,
	`movementType` enum('in','out','adjustment') NOT NULL,
	`quantity` int NOT NULL,
	`unitCost` int NOT NULL,
	`reference` varchar(100),
	`warehouseId` int,
	`journalEntryId` int,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `inventoryMovements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `journalEntries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`entryNumber` varchar(50) NOT NULL,
	`entryDate` timestamp NOT NULL,
	`description` text,
	`reference` varchar(100),
	`entrySource` enum('manual','auto_ocr','import') NOT NULL DEFAULT 'manual',
	`documentId` int,
	`isBalanced` boolean NOT NULL DEFAULT false,
	`totalDebit` int NOT NULL DEFAULT 0,
	`totalCredit` int NOT NULL DEFAULT 0,
	`status` enum('draft','posted','void') NOT NULL DEFAULT 'draft',
	`postedAt` timestamp,
	`postedBy` int,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `journalEntries_id` PRIMARY KEY(`id`),
	CONSTRAINT `company_number_idx` UNIQUE(`companyId`,`entryNumber`)
);
--> statement-breakpoint
CREATE TABLE `journalEntryLines` (
	`id` int AUTO_INCREMENT NOT NULL,
	`journalEntryId` int NOT NULL,
	`accountId` int NOT NULL,
	`description` text,
	`debit` int NOT NULL DEFAULT 0,
	`credit` int NOT NULL DEFAULT 0,
	`lineNumber` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `journalEntryLines_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payrollRecords` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`employeeId` int NOT NULL,
	`payrollPeriod` varchar(7) NOT NULL,
	`basicSalary` int NOT NULL,
	`allowances` int NOT NULL DEFAULT 0,
	`deductions` int NOT NULL DEFAULT 0,
	`netSalary` int NOT NULL,
	`paymentDate` timestamp,
	`paymentStatus` enum('pending','paid') NOT NULL DEFAULT 'pending',
	`journalEntryId` int,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `payrollRecords_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vatTransactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`journalEntryId` int NOT NULL,
	`transactionDate` timestamp NOT NULL,
	`vatType` enum('input','output') NOT NULL,
	`vatRate` int NOT NULL,
	`taxableAmount` int NOT NULL,
	`vatAmount` int NOT NULL,
	`vatPeriod` varchar(7) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `vatTransactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','client_admin') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `companyId` int;--> statement-breakpoint
CREATE INDEX `audit_company_idx` ON `auditLogs` (`companyId`);--> statement-breakpoint
CREATE INDEX `user_idx` ON `auditLogs` (`userId`);--> statement-breakpoint
CREATE INDEX `created_at_idx` ON `auditLogs` (`createdAt`);--> statement-breakpoint
CREATE INDEX `coa_company_idx` ON `chartOfAccounts` (`companyId`);--> statement-breakpoint
CREATE INDEX `category_idx` ON `chartOfAccounts` (`category`);--> statement-breakpoint
CREATE INDEX `doc_company_idx` ON `documents` (`companyId`);--> statement-breakpoint
CREATE INDEX `ocr_status_idx` ON `documents` (`ocrStatus`);--> statement-breakpoint
CREATE INDEX `item_date_idx` ON `inventoryMovements` (`itemId`,`movementDate`);--> statement-breakpoint
CREATE INDEX `inv_mov_company_idx` ON `inventoryMovements` (`companyId`);--> statement-breakpoint
CREATE INDEX `company_date_idx` ON `journalEntries` (`companyId`,`entryDate`);--> statement-breakpoint
CREATE INDEX `status_idx` ON `journalEntries` (`status`);--> statement-breakpoint
CREATE INDEX `entry_idx` ON `journalEntryLines` (`journalEntryId`);--> statement-breakpoint
CREATE INDEX `account_idx` ON `journalEntryLines` (`accountId`);--> statement-breakpoint
CREATE INDEX `payroll_company_period_idx` ON `payrollRecords` (`companyId`,`payrollPeriod`);--> statement-breakpoint
CREATE INDEX `employee_idx` ON `payrollRecords` (`employeeId`);--> statement-breakpoint
CREATE INDEX `company_period_idx` ON `vatTransactions` (`companyId`,`vatPeriod`);--> statement-breakpoint
CREATE INDEX `vat_company_date_idx` ON `vatTransactions` (`companyId`,`transactionDate`);--> statement-breakpoint
CREATE INDEX `company_idx` ON `users` (`companyId`);