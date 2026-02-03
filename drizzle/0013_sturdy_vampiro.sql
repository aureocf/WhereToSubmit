CREATE TABLE `submission_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`recommendationId` int NOT NULL,
	`status` enum('not_submitted','preparing','submitted','under_review','revision_requested','accepted','rejected','withdrawn') NOT NULL DEFAULT 'not_submitted',
	`submissionDate` date,
	`responseDate` date,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `submission_history_id` PRIMARY KEY(`id`)
);
