CREATE TABLE `inventoryItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`itemCode` varchar(50) NOT NULL,
	`itemName` varchar(255) NOT NULL,
	`description` text,
	`category` varchar(100),
	`unit` varchar(50) NOT NULL DEFAULT 'pcs',
	`costPrice` int NOT NULL DEFAULT 0,
	`sellingPrice` int NOT NULL DEFAULT 0,
	`reorderLevel` int NOT NULL DEFAULT 0,
	`currentStock` int NOT NULL DEFAULT 0,
	`inventoryAccountId` int,
	`cogsAccountId` int,
	`status` enum('active','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `inventoryItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stockAdjustmentItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`adjustmentId` int NOT NULL,
	`itemId` int NOT NULL,
	`quantity` int NOT NULL,
	`unitCost` int NOT NULL,
	`totalCost` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `stockAdjustmentItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stockAdjustments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`adjustmentNumber` varchar(50) NOT NULL,
	`adjustmentDate` date NOT NULL,
	`adjustmentType` enum('increase','decrease') NOT NULL,
	`reason` text,
	`status` enum('draft','posted') NOT NULL DEFAULT 'draft',
	`journalEntryId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `stockAdjustments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stockMovements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`itemId` int NOT NULL,
	`movementType` enum('purchase','sale','adjustment','transfer') NOT NULL,
	`quantity` int NOT NULL,
	`unitCost` int NOT NULL DEFAULT 0,
	`totalCost` int NOT NULL DEFAULT 0,
	`referenceType` varchar(50),
	`referenceId` int,
	`movementDate` date NOT NULL,
	`notes` text,
	`journalEntryId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `stockMovements_id` PRIMARY KEY(`id`)
);
