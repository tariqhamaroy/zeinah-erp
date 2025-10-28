ALTER TABLE `companies` ADD `subscriptionAmount` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `companies` ADD `amountPaid` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `companies` ADD `outstandingBalance` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `companies` ADD `paymentStatus` enum('paid','unpaid','overdue','partial') DEFAULT 'unpaid' NOT NULL;--> statement-breakpoint
ALTER TABLE `companies` ADD `lastPaymentDate` timestamp;