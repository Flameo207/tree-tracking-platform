CREATE TABLE `alerts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`plotId` int NOT NULL,
	`alertType` enum('heat_risk','water_stress','frost_warning','pest_risk','disease_risk') NOT NULL,
	`severity` enum('low','medium','high','critical') NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`isRead` boolean NOT NULL DEFAULT false,
	`validUntil` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `alerts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `plots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`latitude` decimal(10,7) NOT NULL,
	`longitude` decimal(10,7) NOT NULL,
	`landType` varchar(100) NOT NULL,
	`areaSize` decimal(10,2),
	`climateZone` varchar(100),
	`rainfall` decimal(6,2),
	`temperature` decimal(5,2),
	`soilType` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `plots_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `projects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`status` enum('planning','active','completed','paused') NOT NULL DEFAULT 'planning',
	`targetTreeCount` int NOT NULL DEFAULT 0,
	`totalCarbonImpact` decimal(10,2) DEFAULT '0.00',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `projects_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `recommendations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`plotId` int NOT NULL,
	`species` varchar(255) NOT NULL,
	`commonName` varchar(255),
	`survivalScore` decimal(5,2) NOT NULL,
	`reasoning` text,
	`carbonPotential` decimal(8,2),
	`growthRate` varchar(50),
	`waterRequirement` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `recommendations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `trees` (
	`id` int AUTO_INCREMENT NOT NULL,
	`plotId` int NOT NULL,
	`species` varchar(255) NOT NULL,
	`commonName` varchar(255),
	`plantedDate` timestamp NOT NULL,
	`status` enum('planted','surviving','dead','unknown') NOT NULL DEFAULT 'planted',
	`photoUrl` text,
	`photoKey` text,
	`survivalProbability` decimal(5,2),
	`carbonSequestration` decimal(8,2) DEFAULT '0.00',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `trees_id` PRIMARY KEY(`id`)
);
