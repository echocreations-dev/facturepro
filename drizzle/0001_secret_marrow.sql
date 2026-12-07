CREATE TABLE `proforma_workspace` (
	`id` int NOT NULL,
	`payload` longtext NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `proforma_workspace_id` PRIMARY KEY(`id`)
);
