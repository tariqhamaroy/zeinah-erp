CREATE TABLE `employeeLoans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`employeeId` int NOT NULL,
	`loanNumber` varchar(50) NOT NULL,
	`loanAmount` int NOT NULL,
	`installmentAmount` int NOT NULL,
	`remainingBalance` int NOT NULL,
	`loanDate` date NOT NULL,
	`status` enum('active','paid','cancelled') NOT NULL DEFAULT 'active',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `employeeLoans_id` PRIMARY KEY(`id`)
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
	`department` varchar(100),
	`position` varchar(100),
	`hireDate` date NOT NULL,
	`terminationDate` date,
	`basicSalary` int NOT NULL,
	`housingAllowance` int NOT NULL DEFAULT 0,
	`transportAllowance` int NOT NULL DEFAULT 0,
	`otherAllowances` int NOT NULL DEFAULT 0,
	`status` enum('active','inactive','terminated') NOT NULL DEFAULT 'active',
	`bankName` varchar(100),
	`bankAccountNumber` varchar(50),
	`iban` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `employees_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payrollItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`payrollRunId` int NOT NULL,
	`employeeId` int NOT NULL,
	`basicSalary` int NOT NULL,
	`housingAllowance` int NOT NULL DEFAULT 0,
	`transportAllowance` int NOT NULL DEFAULT 0,
	`otherAllowances` int NOT NULL DEFAULT 0,
	`overtimePay` int NOT NULL DEFAULT 0,
	`grossSalary` int NOT NULL,
	`absenceDeduction` int NOT NULL DEFAULT 0,
	`lateDeduction` int NOT NULL DEFAULT 0,
	`loanDeduction` int NOT NULL DEFAULT 0,
	`otherDeductions` int NOT NULL DEFAULT 0,
	`totalDeductions` int NOT NULL,
	`netSalary` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `payrollItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payrollRuns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`payrollNumber` varchar(50) NOT NULL,
	`periodStart` date NOT NULL,
	`periodEnd` date NOT NULL,
	`paymentDate` date NOT NULL,
	`totalGrossSalary` int NOT NULL,
	`totalDeductions` int NOT NULL,
	`totalNetSalary` int NOT NULL,
	`status` enum('draft','processed','paid') NOT NULL DEFAULT 'draft',
	`journalEntryId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`processedAt` timestamp,
	CONSTRAINT `payrollRuns_id` PRIMARY KEY(`id`)
);
