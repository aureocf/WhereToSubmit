ALTER TABLE `articles` MODIFY COLUMN `fileName` text;--> statement-breakpoint
ALTER TABLE `articles` MODIFY COLUMN `fileKey` text;--> statement-breakpoint
ALTER TABLE `articles` MODIFY COLUMN `fileUrl` text;--> statement-breakpoint
ALTER TABLE `articles` MODIFY COLUMN `fileSize` int;--> statement-breakpoint
ALTER TABLE `articles` MODIFY COLUMN `mimeType` varchar(100);--> statement-breakpoint
ALTER TABLE `articles` ADD `submissionType` enum('file','text') DEFAULT 'file' NOT NULL;