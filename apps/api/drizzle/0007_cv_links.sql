CREATE TABLE `cv_links` (
	`message_id` integer PRIMARY KEY NOT NULL,
	`token_hash` text NOT NULL,
	`access` text NOT NULL,
	`devices` text DEFAULT '[]' NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`message_id`) REFERENCES `contact_messages`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `cv_links_token_hash_unique` ON `cv_links` (`token_hash`);