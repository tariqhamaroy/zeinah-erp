CREATE TABLE `bankAccounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`accountId` int NOT NULL,
	`bankName` varchar(100) NOT NULL,
	`accountNumber` varchar(50) NOT NULL,
	`iban` varchar(50),
	`currency` varchar(3) NOT NULL DEFAULT 'AED',
	`currentBalance` int NOT NULL DEFAULT 0,
	`status` enum('active','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `bankAccounts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bankReconciliationItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`reconciliationId` int NOT NULL,
	`transactionType` enum('deposit_in_transit','outstanding_check','bank_charge','bank_interest','error') NOT NULL,
	`description` text NOT NULL,
	`amount` int NOT NULL,
	`transactionDate` date NOT NULL,
	`journalEntryId` int,
	`cleared` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `bankReconciliationItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bankReconciliations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`bankAccountId` int NOT NULL,
	`reconciliationNumber` varchar(50) NOT NULL,
	`reconciliationDate` date NOT NULL,
	`statementDate` date NOT NULL,
	`statementBalance` int NOT NULL,
	`bookBalance` int NOT NULL,
	`status` enum('draft','completed') NOT NULL DEFAULT 'draft',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`completedAt` timestamp,
	CONSTRAINT `bankReconciliations_id` PRIMARY KEY(`id`)
);
