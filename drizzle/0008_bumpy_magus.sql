ALTER TABLE `users` ADD `orcidId` varchar(19);--> statement-breakpoint
ALTER TABLE `users` ADD `orcidAccessToken` text;--> statement-breakpoint
ALTER TABLE `users` ADD `orcidRefreshToken` text;--> statement-breakpoint
ALTER TABLE `users` ADD `orcidTokenExpiry` timestamp;