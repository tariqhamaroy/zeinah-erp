CREATE TABLE `corporateTaxReturns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`taxYear` int NOT NULL,
	`periodStart` date NOT NULL,
	`periodEnd` date NOT NULL,
	`accountingProfit` int NOT NULL,
	`taxAdjustments` int NOT NULL DEFAULT 0,
	`taxableIncome` int NOT NULL,
	`taxFreeThreshold` int NOT NULL DEFAULT 37500000,
	`taxableAmount` int NOT NULL,
	`taxRate` int NOT NULL DEFAULT 9,
	`taxDue` int NOT NULL,
	`taxPaid` int NOT NULL DEFAULT 0,
	`taxCredits` int NOT NULL DEFAULT 0,
	`netTaxPayable` int NOT NULL,
	`status` enum('draft','submitted','assessed','paid') NOT NULL DEFAULT 'draft',
	`submittedAt` timestamp,
	`assessmentDate` timestamp,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `corporateTaxReturns_id` PRIMARY KEY(`id`),
	CONSTRAINT `company_year_idx` UNIQUE(`companyId`,`taxYear`)
);
--> statement-breakpoint
CREATE TABLE `vatReturns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`periodStart` date NOT NULL,
	`periodEnd` date NOT NULL,
	`returnPeriod` enum('monthly','quarterly') NOT NULL,
	`box1StandardSupplies` int NOT NULL DEFAULT 0,
	`box2StandardVat` int NOT NULL DEFAULT 0,
	`box3TouristRefunds` int NOT NULL DEFAULT 0,
	`box4ZeroRatedSupplies` int NOT NULL DEFAULT 0,
	`box5ExemptSupplies` int NOT NULL DEFAULT 0,
	`box6GoodsImported` int NOT NULL DEFAULT 0,
	`box7ImportAdjustments` int NOT NULL DEFAULT 0,
	`box8StandardExpenses` int NOT NULL DEFAULT 0,
	`box9RecoverableVat` int NOT NULL DEFAULT 0,
	`box10VatAdjustments` int NOT NULL DEFAULT 0,
	`box11NetVat` int NOT NULL,
	`status` enum('draft','submitted','paid','amended') NOT NULL DEFAULT 'draft',
	`submittedAt` timestamp,
	`submittedBy` int,
	`paymentDate` timestamp,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vatReturns_id` PRIMARY KEY(`id`),
	CONSTRAINT `company_period_idx` UNIQUE(`companyId`,`periodStart`,`periodEnd`)
);
--> statement-breakpoint
DROP TABLE `auditLogs`;--> statement-breakpoint
DROP TABLE `cashPayments`;--> statement-breakpoint
DROP TABLE `cashReceipts`;--> statement-breakpoint
DROP TABLE `corporateTaxTransactions`;--> statement-breakpoint
DROP TABLE `costCenters`;--> statement-breakpoint
DROP TABLE `employees`;--> statement-breakpoint
DROP TABLE `inventoryItems`;--> statement-breakpoint
DROP TABLE `inventoryMovements`;--> statement-breakpoint
DROP TABLE `payrollRecords`;--> statement-breakpoint
DROP TABLE `salesInvoiceItems`;--> statement-breakpoint
DROP TABLE `salesInvoices`;--> statement-breakpoint
DROP TABLE `vatTransactions`;