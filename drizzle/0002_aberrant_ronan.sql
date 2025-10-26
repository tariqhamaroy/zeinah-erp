CREATE TABLE `cashPayments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`paymentNumber` varchar(50) NOT NULL,
	`paymentDate` date NOT NULL,
	`paidTo` varchar(255) NOT NULL,
	`amount` int NOT NULL,
	`paymentMethod` enum('cash','cheque','bank_transfer','card','other') NOT NULL,
	`referenceNumber` varchar(100),
	`cashAccountCode` varchar(20) NOT NULL,
	`expenseAccountCode` varchar(20) NOT NULL,
	`description` text,
	`notes` text,
	`journalEntryId` int,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cashPayments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cashReceipts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`receiptNumber` varchar(50) NOT NULL,
	`receiptDate` date NOT NULL,
	`receivedFrom` varchar(255) NOT NULL,
	`amount` int NOT NULL,
	`paymentMethod` enum('cash','cheque','bank_transfer','card','other') NOT NULL,
	`referenceNumber` varchar(100),
	`cashAccountCode` varchar(20) NOT NULL,
	`revenueAccountCode` varchar(20) NOT NULL,
	`invoiceId` int,
	`description` text,
	`notes` text,
	`journalEntryId` int,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cashReceipts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `salesInvoiceItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`invoiceId` int NOT NULL,
	`description` varchar(500) NOT NULL,
	`quantity` int NOT NULL,
	`unitPrice` int NOT NULL,
	`amount` int NOT NULL,
	`accountCode` varchar(20),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `salesInvoiceItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `salesInvoices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`invoiceNumber` varchar(50) NOT NULL,
	`invoiceDate` date NOT NULL,
	`dueDate` date,
	`customerName` varchar(255) NOT NULL,
	`customerEmail` varchar(255),
	`customerPhone` varchar(50),
	`customerAddress` text,
	`customerTaxNumber` varchar(100),
	`subtotal` int NOT NULL,
	`taxAmount` int NOT NULL DEFAULT 0,
	`taxRate` int NOT NULL DEFAULT 5,
	`discount` int NOT NULL DEFAULT 0,
	`total` int NOT NULL,
	`paidAmount` int NOT NULL DEFAULT 0,
	`status` enum('draft','sent','paid','partial','overdue','cancelled') NOT NULL DEFAULT 'draft',
	`notes` text,
	`terms` text,
	`journalEntryId` int,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `salesInvoices_id` PRIMARY KEY(`id`)
);
