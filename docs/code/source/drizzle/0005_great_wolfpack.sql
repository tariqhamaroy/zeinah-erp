CREATE TABLE `cashPayments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`paymentNumber` varchar(100) NOT NULL,
	`paymentDate` date NOT NULL,
	`paidTo` varchar(255) NOT NULL,
	`amount` int NOT NULL,
	`paymentMethod` enum('cash','bank_transfer','cheque','card') NOT NULL,
	`accountId` int NOT NULL,
	`description` text,
	`journalEntryId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cashPayments_id` PRIMARY KEY(`id`),
	CONSTRAINT `cp_payment_number_idx` UNIQUE(`companyId`,`paymentNumber`)
);
--> statement-breakpoint
CREATE TABLE `cashReceipts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`receiptNumber` varchar(100) NOT NULL,
	`receiptDate` date NOT NULL,
	`receivedFrom` varchar(255) NOT NULL,
	`amount` int NOT NULL,
	`paymentMethod` enum('cash','bank_transfer','cheque','card') NOT NULL,
	`accountId` int NOT NULL,
	`description` text,
	`journalEntryId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cashReceipts_id` PRIMARY KEY(`id`),
	CONSTRAINT `cr_receipt_number_idx` UNIQUE(`companyId`,`receiptNumber`)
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
	CONSTRAINT `costCenters_id` PRIMARY KEY(`id`),
	CONSTRAINT `cc_company_code_idx` UNIQUE(`companyId`,`code`)
);
--> statement-breakpoint
CREATE TABLE `salesInvoiceItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`invoiceId` int NOT NULL,
	`description` text NOT NULL,
	`quantity` int NOT NULL,
	`unitPrice` int NOT NULL,
	`amount` int NOT NULL,
	`vatRate` int NOT NULL DEFAULT 5,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `salesInvoiceItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `salesInvoices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`invoiceNumber` varchar(100) NOT NULL,
	`invoiceDate` date NOT NULL,
	`customerName` varchar(255) NOT NULL,
	`customerTrn` varchar(100),
	`subtotal` int NOT NULL,
	`vatAmount` int NOT NULL,
	`total` int NOT NULL,
	`status` enum('draft','issued','paid','cancelled') NOT NULL DEFAULT 'draft',
	`notes` text,
	`journalEntryId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `salesInvoices_id` PRIMARY KEY(`id`),
	CONSTRAINT `si_invoice_number_idx` UNIQUE(`companyId`,`invoiceNumber`)
);
--> statement-breakpoint
CREATE INDEX `cp_company_idx` ON `cashPayments` (`companyId`);--> statement-breakpoint
CREATE INDEX `cr_company_idx` ON `cashReceipts` (`companyId`);--> statement-breakpoint
CREATE INDEX `sii_invoice_idx` ON `salesInvoiceItems` (`invoiceId`);--> statement-breakpoint
CREATE INDEX `si_company_idx` ON `salesInvoices` (`companyId`);