ALTER TABLE `users` ADD `emailVerified` timestamp;--> statement-breakpoint
ALTER TABLE `users` ADD `verificationToken` varchar(64);--> statement-breakpoint
ALTER TABLE `users` ADD `verificationTokenExpiry` timestamp;