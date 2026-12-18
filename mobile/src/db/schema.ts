import { sql } from 'drizzle-orm';
import { check, integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const inventoryItems = sqliteTable(
  'inventory_items',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    quantity: real('quantity').notNull(),
    unit: text('unit', { enum: ['g', 'ml', 'qty'] }).notNull(),
  },
  (table) => [
    check('inventory_items_quantity_positive', sql`${table.quantity} > 0`),
    check('inventory_items_unit_allowed', sql`${table.unit} in ('g', 'ml', 'qty')`),
  ],
);

export const savedRecipes = sqliteTable(
  'saved_recipes',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    title: text('title').notNull(),
    estimatedCookingTime: integer('estimated_cooking_time').notNull(),
    servings: integer('servings'),
    ingredientsJson: text('ingredients_json').notNull(),
    stepsJson: text('steps_json').notNull(),
    preferencesJson: text('preferences_json').notNull(),
    dedupKey: text('dedup_key').notNull().unique(),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [
    check('saved_recipes_time_positive', sql`${table.estimatedCookingTime} > 0`),
    check(
      'saved_recipes_servings_positive',
      sql`${table.servings} is null or ${table.servings} > 0`,
    ),
  ],
);

export type InventoryItem = typeof inventoryItems.$inferSelect;
export type NewInventoryItem = typeof inventoryItems.$inferInsert;
export type SavedRecipe = typeof savedRecipes.$inferSelect;
export type NewSavedRecipe = typeof savedRecipes.$inferInsert;
