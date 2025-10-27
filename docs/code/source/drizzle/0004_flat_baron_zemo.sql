CREATE TABLE `vatTransactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`transactionDate` date NOT NULL,
	`transactionType` enum('sale','purchase','import','export') NOT NULL,
	`vatType` enum('standard','zero_rated','exempt','out_of_scope','reverse_charge') NOT NULL,
	`vatRate` int NOT NULL DEFAULT 5,
	`netAmount` int NOT NULL,
	`vatAmount` int NOT NULL,
	`grossAmount` int NOT NULL,
	`isInputVat` boolean NOT NULL DEFAULT false,
	`isOutputVat` boolean NOT NULL DEFAULT false,
	`isBlocked` boolean NOT NULL DEFAULT false,
	`invoiceNumber` varchar(100),
	`supplierTrn` varchar(100),
	`customerTrn` varchar(100),
	`journalEntryId` int,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `vatTransactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `vat_company_idx` ON `vatTransactions` (`companyId`);--> statement-breakpoint
CREATE INDEX `vat_date_idx` ON `vatTransactions` (`transactionDate`);--> statement-breakpoint
CREATE INDEX `vat_type_idx` ON `vatTransactions` (`vatType`);