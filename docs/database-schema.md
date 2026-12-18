# Database schema

> **Status (2026-12-18):** Implemented in `mobile/src/db/schema.ts` with three version-controlled Drizzle migrations in `mobile/drizzle/`. **SQLite is on the phone**, not in Supabase. The app stores the pantry in `inventory_items` and user-saved generated recipes in `saved_recipes`. Recipe generation reads the pantry through a snapshot and does not write to SQLite; saving or removing a recipe is a separate explicit local action on `saved_recipes`.

## Diagram

```mermaid
erDiagram
    inventory_items {
        integer id PK "AUTOINCREMENT"
        text name "NOT NULL"
        real quantity "NOT NULL, CHECK > 0"
        text unit "NOT NULL, CHECK in g/ml/qty"
    }
    saved_recipes {
        integer id PK "AUTOINCREMENT"
        text title "NOT NULL"
        integer estimated_cooking_time "NOT NULL, CHECK > 0"
        integer servings "CHECK null or > 0"
        text ingredients_json "NOT NULL, JSON array"
        text steps_json "NOT NULL, JSON array"
        text preferences_json "NOT NULL, JSON object"
        text dedup_key "NOT NULL, UNIQUE"
        integer created_at "NOT NULL, Unix milliseconds"
    }
```

## Tables

### `inventory_items`

Locally available ingredients with name, quantity, and unit.

| Field | SQLite type | Rule | Description |
|---|---|---|---|
| `id` | `INTEGER` | Primary key, `AUTOINCREMENT` | Unique ID per ingredient. |
| `name` | `TEXT` | `NOT NULL` | The ingredient's name. Length and trimming are validated in the app (max 80 characters). |
| `quantity` | `REAL` | `NOT NULL`, `CHECK (quantity > 0)` | Quantity, e.g. `500` or `1.5`. |
| `unit` | `TEXT` | `NOT NULL`, `CHECK (unit IN ('g','ml','qty'))` | `qty` is the internal token for "piece" and is shown as `st` in the UI. |

### `saved_recipes`

Locally saved generated recipes. A saved recipe keeps its own snapshot data so it remains readable if the pantry changes.

| Field | SQLite type | Rule | Description |
|---|---|---|---|
| `id` | `INTEGER` | Primary key, `AUTOINCREMENT` | Unique ID per saved recipe. |
| `title` | `TEXT` | `NOT NULL` | Recipe title. |
| `estimated_cooking_time` | `INTEGER` | `NOT NULL`, `CHECK (estimated_cooking_time > 0)` | Estimated total cooking time in minutes. |
| `servings` | `INTEGER` | Nullable, `CHECK (servings IS NULL OR servings > 0)` | Requested serving count, when present. |
| `ingredients_json` | `TEXT` | `NOT NULL` | JSON array of `{ id, name, quantity, unit }` snapshots; names are preserved so the saved recipe does not depend on current pantry rows. |
| `steps_json` | `TEXT` | `NOT NULL` | JSON array of step strings (at least one non-empty step). |
| `preferences_json` | `TEXT` | `NOT NULL` | JSON object matching `RecipePreferences`. |
| `dedup_key` | `TEXT` | `NOT NULL`, `UNIQUE` | Deterministic key built from the normalized title, time, servings, and sorted ingredients to prevent duplicate saves. |
| `created_at` | `INTEGER` | `NOT NULL` | Unix timestamp in milliseconds. The Saved list is sorted newest first. |

## Constraints

- `inventory_items_quantity_positive`: `quantity > 0`.
- `inventory_items_unit_allowed`: `unit in ('g', 'ml', 'qty')`.
- `saved_recipes_time_positive`: `estimated_cooking_time > 0`.
- `saved_recipes_servings_positive`: `servings is null or servings > 0`.
- Unique index `saved_recipes_dedup_key_unique` on `dedup_key`.

The app also validates the ingredient name (1–80 characters), a positive quantity, and a maximum quantity of `1,000,000` before attempting an insert. The database has no length limit on `name`; that check is in the app's validation. Saved recipe JSON is validated when it is written and when it is read back; rows with corrupt or invalid JSON are skipped by the Saved list and disable saving when the snapshot is invalid. Repeated saves use `onConflictDoNothing` on `dedup_key`.

## Migrations

| Migration | Contents |
|---|---|
| `0000_freezing_rick_jones.sql` | Creates `inventory_items` with `id`, `name`, `quantity`, and `unit`. |
| `0001_woozy_the_order.sql` | Rebuilds `inventory_items` with the `CHECK` constraints and copies existing rows before replacing the old table. |
| `0002_slim_nico_minoru.sql` | Creates `saved_recipes` with its `CHECK` constraints and the unique `dedup_key` index; existing `inventory_items` rows are left untouched. |

The migrations run at app startup via `DatabaseProvider` before database queries are executed, and the provider verifies that both tables exist after migration. `migrations.test.ts` runs the actual SQL files against a temporary SQLite database and verifies the inventory upgrade, valid and invalid rows, saved-recipe constraints, and duplicate `dedup_key` rejection.

## Validation and types

Drizzle provides TypeScript types (`InventoryItem`, `NewInventoryItem`, `SavedRecipe`, `NewSavedRecipe`) and generates SQL migrations. `quantity` is `REAL`; the choice is provisional and may be reconsidered if exact decimal handling is required. `qty` is the internal value for "piece" and is shown as `st` in the app. `inventory_items` has no timestamps, categories, or expiration dates; `saved_recipes` has `created_at` in milliseconds.

## Connection to the MVP

No `users` table is needed because each app installation has its own local pantry and saved recipes. Recipe generation uses a deployed **Supabase Edge Function**, but the function does not store the pantry or saved recipes. Automatic stock deduction after cooking is not implemented.

`mobile/src/db/schema.ts` and the version-controlled migrations in `mobile/drizzle/` are the technical source of truth. Update the diagram when the model changes.

**Last updated:** 2026-12-18 (`saved_recipes` and migration `0002_slim_nico_minoru.sql` documented).
