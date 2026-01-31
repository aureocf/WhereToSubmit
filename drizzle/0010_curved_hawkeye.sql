ALTER TABLE `journal_recommendations` ADD `publicationTime` varchar(100);--> statement-breakpoint
ALTER TABLE `journal_recommendations` ADD `qualis` varchar(10);--> statement-breakpoint
ALTER TABLE `journal_recommendations` ADD `rejectionRate` int;--> statement-breakpoint
ALTER TABLE `journal_recommendations` ADD `publicationFeeUSD` varchar(20);--> statement-breakpoint
ALTER TABLE `journal_recommendations` ADD `publicationFeeBRL` varchar(20);