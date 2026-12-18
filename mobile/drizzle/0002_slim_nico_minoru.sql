CREATE TABLE `saved_recipes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`estimated_cooking_time` integer NOT NULL,
	`servings` integer,
	`ingredients_json` text NOT NULL,
	`steps_json` text NOT NULL,
	`preferences_json` text NOT NULL,
	`dedup_key` text NOT NULL,
	`created_at` integer NOT NULL,
	CONSTRAINT "saved_recipes_time_positive" CHECK("saved_recipes"."estimated_cooking_time" > 0),
	CONSTRAINT "saved_recipes_servings_positive" CHECK("saved_recipes"."servings" is null or "saved_recipes"."servings" > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `saved_recipes_dedup_key_unique` ON `saved_recipes` (`dedup_key`);