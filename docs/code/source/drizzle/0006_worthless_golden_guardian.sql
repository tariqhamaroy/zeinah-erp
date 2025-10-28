CREATE TABLE `goodsReceiptNotes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`purchaseOrderId` int NOT NULL,
	`grnNumber` varchar(50) NOT NULL,
	`grnDate` date NOT NULL,
	`receivedBy` varchar(255),
	`notes` text,
	`status` enum('draft','confirmed') NOT NULL DEFAULT 'draft',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `goodsReceiptNotes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `purchaseInvoices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`supplierId` int NOT NULL,
	`purchaseOrderId` int,
	`invoiceNumber` varchar(50) NOT NULL,
	`invoiceDate` date NOT NULL,
	`dueDate` date,
	`subtotal` int NOT NULL,
	`vatAmount` int NOT NULL DEFAULT 0,
	`total` int NOT NULL,
	`paidAmount` int NOT NULL DEFAULT 0,
	`status` enum('draft','posted','paid','cancelled') NOT NULL DEFAULT 'draft',
	`notes` text,
	`journalEntryId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `purchaseInvoices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `purchaseOrderItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`purchaseOrderId` int NOT NULL,
	`itemDescription` varchar(500) NOT NULL,
	`quantity` int NOT NULL,
	`unitPrice` int NOT NULL,
	`total` int NOT NULL,
	`receivedQuantity` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `purchaseOrderItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `purchaseOrders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`supplierId` int NOT NULL,
	`poNumber` varchar(50) NOT NULL,
	`poDate` date NOT NULL,
	`expectedDeliveryDate` date,
	`subtotal` int NOT NULL,
	`vatAmount` int NOT NULL DEFAULT 0,
	`total` int NOT NULL,
	`status` enum('draft','sent','confirmed','received','cancelled') NOT NULL DEFAULT 'draft',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `purchaseOrders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `supplierPayments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`supplierId` int NOT NULL,
	`paymentNumber` varchar(50) NOT NULL,
	`paymentDate` date NOT NULL,
	`amount` int NOT NULL,
	`paymentMethod` enum('cash','bank_transfer','cheque','card') NOT NULL,
	`accountId` int NOT NULL,
	`reference` varchar(255),
	`notes` text,
	`journalEntryId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `supplierPayments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `suppliers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`supplierName` varchar(255) NOT NULL,
	`supplierCode` varchar(50),
	`contactPerson` varchar(255),
	`email` varchar(320),
	`phone` varchar(50),
	`address` text,
	`trn` varchar(50),
	`paymentTerms` int DEFAULT 30,
	`creditLimit` int DEFAULT 0,
	`status` enum('active','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `suppliers_id` PRIMARY KEY(`id`)
);
