CREATE TABLE `plotHealthAssessments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`plotId` int NOT NULL,
	`assessmentDate` timestamp NOT NULL,
	`overallHealth` text,
	`vegetationIndex` text,
	`moistureLevel` text,
	`stressIndicators` text,
	`satelliteImageryId` int,
	`recommendations` text,
	`alertsTriggered` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `plotHealthAssessments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `satelliteImagery` (
	`id` int AUTO_INCREMENT NOT NULL,
	`plotId` int NOT NULL,
	`captureDate` timestamp NOT NULL,
	`satellite` enum('sentinel-2','landsat-8','planet') NOT NULL,
	`imageUrl` text NOT NULL,
	`imageKey` text NOT NULL,
	`ndvi` text,
	`ndmi` text,
	`ndbi` text,
	`vegetationCoverage` text,
	`canopyCoverage` text,
	`healthStatus` enum('excellent','good','fair','poor','critical'),
	`cloudCoverage` text,
	`resolution` int,
	`processingStatus` enum('pending','processing','completed','failed') DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `satelliteImagery_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `treeSpecies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`commonName` varchar(255) NOT NULL,
	`scientificName` varchar(255) NOT NULL,
	`description` text,
	`climateZones` text,
	`growthRate` enum('slow','medium','fast') NOT NULL,
	`matureHeight` decimal(5,2),
	`waterRequirement` enum('low','medium','high') NOT NULL,
	`soilTypes` text,
	`survivalRate` decimal(5,2) NOT NULL,
	`carbonSequestration` decimal(8,2) NOT NULL,
	`nativeRegions` text,
	`benefits` text,
	`photoUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `treeSpecies_id` PRIMARY KEY(`id`),
	CONSTRAINT `treeSpecies_scientificName_unique` UNIQUE(`scientificName`)
);
