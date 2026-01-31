CREATE TABLE `journal_recommendations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`articleId` int NOT NULL,
	`journalName` text NOT NULL,
	`issn` varchar(20),
	`publisher` text,
	`impactFactor` varchar(20),
	`scope` text,
	`submissionUrl` text,
	`matchScore` int,
	`reasoning` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `journal_recommendations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `articles` ADD `analyzed` timestamp;--> statement-breakpoint
ALTER TABLE `articles` ADD `title` text;--> statement-breakpoint
ALTER TABLE `articles` ADD `abstract` text;--> statement-breakpoint
ALTER TABLE `articles` ADD `keywords` text;--> statement-breakpoint
ALTER TABLE `articles` ADD `researchArea` text;--> statement-breakpoint
ALTER TABLE `articles` ADD `methodology` text;--> statement-breakpoint
ALTER TABLE `articles` ADD `academicLevel` enum('undergraduate','masters','doctorate','postdoctorate');