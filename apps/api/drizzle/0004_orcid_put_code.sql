ALTER TABLE `publications` ADD `orcid_put_code` integer;--> statement-breakpoint
CREATE UNIQUE INDEX `publications_orcid_put_code_unique` ON `publications` (`orcid_put_code`);