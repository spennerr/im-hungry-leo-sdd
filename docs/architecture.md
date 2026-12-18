# Architecture — local database and implemented AI gateway

**Status (2026-12-18):** The data layer, pantry UI, recipe flow, cooking mode, saved recipes, and the Fresh Kitchen/Fredoka UI foundation are implemented in the repository. Contract v1.2 (extended preferences, optional `servings`, and `avoidTitles`) is implemented; a new deployment and manual verification remain. #138 (authentication, rate limiting, monitoring) is still outstanding, and the improved prompt for #147 still needs manual AI evaluation.

## Overview

```
flowchart TD
  subgraph Phone[User's phone]
    UI[Expo / React Native]
    S[Screens: Home, Ingredients, Add/Edit, Generate modal, Recipe, Cooking mode, Saved]
    V[features/inventory + features/recipes]
    R[Repository hooks and useLiveQuery]
    DB[(SQLite on device: inventory_items + saved_recipes)]
    UI --> S
    S --> V
    S --> R
    V --> R
    R --> DB
    DB -->|"change event"| R
  end
  S -->|"HTTPS: ingredients + optional preferences + avoidTitles"| Edge[Supabase Edge Function - Deno/TypeScript]
  Edge -->|"GEMINI_API as server secret"| AI[Gemini - default gemini-3.5-flash-lite]
  AI -->|"structured recipe"| Edge
  Edge -->|"validated recipe"| Recipe[/recipe]
```

The contract v1.2 is implemented and covered by tests; deployment and manual verification of the hosted function remain. Model choice can be configured with `GEMINI_MODEL`; abuse protection (#138) remains outstanding.

**Two distinct responsibilities:** SQLite stores *data on the phone*. Supabase is used **only** to run an Edge Function that securely calls the AI; no Supabase PostgreSQL database is required for the MVP.

## 1. The pantry: fully local

Implemented in sprints 1–2, with saved recipes added by Spec 001:

- The inventory is stored per app installation with `expo-sqlite` in the database `imhungry.db`; saved recipes are stored in the same local database in `saved_recipes`.
- Drizzle ORM sits behind `features/inventory/repository.ts` and `features/recipes/saved-recipes-repository.ts`. The screens contain no SQL.
- `IngredientsScreen` reads via `useInventoryItems` (`useLiveQuery`). The list updates automatically when `inventory_items` changes and shows loading, empty state, and errors. The Home route uses `getHomeState` and the live ingredient count for its loading, empty, error, and ready states.
- `AddIngredientScreen` uses a numeric keyboard, a scale selector (`scales.ts`), and `parseIngredientInput`. Scales are converted with floating-point rounding to the base units g/ml/st before `useAddIngredient` saves. The form opens as a modal from the **Ingredients** tab.
- `EditIngredientScreen` opens as a modal via `/edit-ingredient?id=<id>`, validates with `parseQuantityInput`, and writes with `useUpdateIngredient`.
- `IngredientsScreen` removes ingredients via `useRemoveIngredient` after confirmation (`Alert.alert` on native, `window.confirm` on web).
- The app is locked to light mode (`userInterfaceStyle: "light"`) and uses Fresh Kitchen tokens in `mobile/src/ui/theme.ts` (cream, lime, forest, Fredoka) throughout the flow.
- SQLite constraints protect stored values even if TypeScript validation misses them: `quantity > 0`, `unit in ('g', 'ml', 'qty')`, `estimated_cooking_time > 0`, `servings is null or servings > 0`, and a unique `dedup_key`.
- Drizzle Kit creates reviewed, version-controlled migrations that run at app startup before database queries are executed.
- Three migrations exist: `0000_freezing_rick_jones.sql` creates `inventory_items`, `0001_woozy_the_order.sql` adds the inventory `CHECK` constraints and preserves existing rows, and `0002_slim_nico_minoru.sql` creates `saved_recipes` without changing `inventory_items`.
- The inventory works without internet. There is **no** automatic backup, account sync, or transfer between phones.

**Current status:** Recipe improvements #28 (new suggestion with preserved preferences), #135 (quantities in steps), #145 (avoid repeated suggestions), and saved recipes (Spec 001) are implemented in the repository. Abuse protection (#138) is not implemented. #147 has a sharpened prompt that still needs manual evaluation against real Gemini. Automatic stock deduction after cooking is not implemented: ending `/cook` only returns to the previous screen.

## 2. Recipe request: implemented; v1.2 deployment remains

**Decision 2026-11-19, extended 2026-12-02:** The model choice is unchanged. API v1.2 sends `ingredients`, optional fields in `preferences` for food mood, cuisine, maximum time, servings, meal type, and difficulty, and optional `avoidTitles`. The recipe response has four basic fields and, with the serving selection, `servings`. See [the AI integration design](ai-integration.md). The flow works as follows:

1. The user taps the middle **Bob** action, which opens the `/generate-recipe` modal with six recipe settings.
2. The mobile app fetches a **snapshot** from local SQLite. The ingredient list (ID, name, quantity, and base unit), validated preferences, and up to 20 previously shown recipe titles (`avoidTitles`) are sent over HTTPS.
3. The Supabase Edge Function (Deno/TypeScript) validates input, restricts allowed fields and reasonable size, and calls the AI provider with an API key from a server-stored secret.
4. The function validates the structure of the AI response and basic recipe constraints. It returns a JSON result or a clear error (e.g. timeout, service unavailable, quota reached).
5. The app validates that suggested ingredients refer to **existing inventory IDs with correct base units and available quantities per unique ID**, first against the snapshot and then against the current stock if anything has changed. Duplicate IDs are rejected. If the recipe is invalid, a clear error/alternative view is shown. Nothing is automatically deducted from the stock.

A recipe on `/recipe` can be explicitly saved to the local `saved_recipes` table with **Save recipe** / **Saved**, or removed from **Saved** after confirmation. Saving does not change the pantry. **Give me another suggestion** reuses the current preferences and history; it is hidden when a recipe was opened from **Saved**. **Let's make this!** opens `/cook`, which shows one step at a time with ingredient quantities and returns when **Done!** is pressed.

**Limitation:** the Edge Function has no direct visibility into SQLite and therefore **cannot independently verify the phone's actual balance**. It can validate against the submitted list. The app is responsible for checking against the stock on the device and any change since the request was made.

## 3. Security and abuse protection

- **Never:** put a private Gemini/OpenAI key in React Native code, Git, the app package, or `EXPO_PUBLIC_*`.
- **Server secrets:** store the AI key via Supabase's Edge Function secrets management.
- **No login in the MVP:** the function is currently deployed and callable without user authentication. A public/`verify_jwt = false` configuration is **not** abuse protection; #138 (auth, rate limiting, monitoring) is open. Limit exposure until the protections are in place. A public/anon key in the app is not a secret.
- **Input validation:** no fixed limit on the number of ingredients. Limit the total request size to 256 KiB, validate names, quantities, units, and all preferences. Reject unknown fields and free text.
- **Response:** validate against [contract v1.2](ai-integration.md). Check ID, unit, quantity, maximum time, and requested serving count; the AI is responsible for reasonable portion sizes.
- **Data minimization:** do not send identity, device ID, or other personal data for the recipe request when it is not needed.
- **Offline errors:** show clearly when the AI function cannot be reached. The pantry must continue to work.

## 4. Folder structure

```text
mobile/
  src/
    app/                       # Expo Router: routes only
      _layout.tsx              # Root stack + DesignFonts + DatabaseProvider + RecipeProvider
      add-ingredient.tsx       # Modal route
      cook.tsx                 # Cooking mode route
      edit-ingredient.tsx      # Modal route
      generate-recipe.tsx      # Thin modal route
      recipe.tsx               # Thin recipe route
      (tabs)/
        _layout.tsx            # Tabs: Home | Bob | Ingredients | Saved
        index.tsx              # Home screen
        generate.tsx           # Web fallback redirecting to /generate-recipe
        ingredients/index.tsx  # Thin route
        saved.tsx              # Thin Saved route
    screens/                   # Screen components
      IngredientsScreen.tsx
      AddIngredientScreen.tsx
      EditIngredientScreen.tsx
      GenerateRecipeModalScreen.tsx
      RecipePreferencesForm.tsx
      GeneratedRecipeScreen.tsx
      SavedRecipesScreen.tsx
      CookingModeScreen.tsx
    features/
      inventory/               # Units, scales, validation, home state, presentation, repository, 6 test files
      recipes/                 # generate, preferences, context, view-model, cooking, saved recipes, 4 test files
    db/
      client.ts                # Memoized Drizzle instance (useDatabase)
      provider.tsx             # SQLiteProvider + migrations at startup (checks both tables)
      schema.ts                # Drizzle schema: inventory_items + saved_recipes
    ui/                        # Tokens, Bob poses, shared components, FreshTabBar
  drizzle/                     # Three generated SQL migrations and metadata
shared/recipe-contract.ts      # API contract v1.2, shared with the server
supabase/functions/
  generate-recipe/             # Deployed Deno function: index.ts, handler.ts, core.ts, local-demo.ts, tests
```

Routes in `src/app/` are kept thin: they import screens from `src/screens/` and domain logic from `src/features/`. `db/` contains everything related to the database, so screens and features avoid SQL. `features/inventory/` holds the shared data layer for the pantry, `features/recipes/` holds the recipe calls, preferences, context, cooking view, saved recipes, and display logic, `src/ui/` holds the design tokens, Bob, and shared components, and `shared/` holds the contract used by both the mobile app and the Edge Function. The middle **Bob** tab opens `/generate-recipe` as an action rather than a separate destination.

## 5. Technical verification

**Implemented:**

- List, empty state, and error view are implemented against local SQLite; the Home screen reflects loading, empty, error, and ready inventory states.
- Adding, changing quantity, and confirmed removal are implemented with shared validation and repository hooks.
- Scales are converted and rounded to base units.
- The recipe modal offers food mood/cravings, cuisines, maximum time, servings, meal type, and complexity, with loading/errors, a snapshot, and a re-check against the stock; `/recipe` shows the recipe and choices, including the confirmed serving count.
- **Save recipe / Saved** is implemented with duplicate prevention and live updates; the **Saved** tab lists recipes newest first, opens them with `source: "saved"`, hides the summary and **Give me another suggestion**, and removes them after confirmation.
- `/cook` shows one step at a time with ingredient amounts; it does not deduct inventory.

**Automatically verified:**

- Invalid quantity/unit is stopped by validation and SQLite `CHECK` constraints; scales and floating-point rounding are covered by dedicated tests.
- Migration from an empty installation and from the previous database version preserves existing data; `migrations.test.ts` also covers `saved_recipes` constraints and duplicate `dedup_key` rejection.
- The recipe contract, preference validation, maximum time, serving count, duplicate rejection, stock checks, `avoidTitles` fallback, display filtering, cooking view, and saved recipe roundtrip/sorting/deduplication are covered by `generate.test.ts`, `view-model.test.ts`, `cooking.test.ts`, `saved-recipes.test.ts`, and Edge Function tests.
- Ten Vitest test files / 82 tests. CI runs lint, type checking, Vitest, and `deno test`.

**Manually verified in the session:**

- Recipe generation with a real Gemini key has been tested with v1.1; a deployment and manual verification of v1.2 are still needed.

**To check during PR review:**

- That the ingredient list updates immediately after adding/editing/removing and persists after an app restart.
- That saved recipes survive a restart, repeated saves do not duplicate, and the empty state, opening, hidden summary/new-suggestion action, and confirmed removal work in the **Saved** tab.
- That the flow works on both native and web, including modal dismissal, `/cook`, and keyboard behavior.
- That GitHub Actions is green on the updated branch and that no secrets appear in built code or Git.
- That the flow works with network errors and changed balances.

## Decisions and external references

- The decision record, decisions 03, 06–07 · [AI integration design and API contract](ai-integration.md) (#125).
- [Database schema](database-schema.md) · [DBML source](database-schema.dbml).
- [Expo SQLite](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/) · [Drizzle / Expo SQLite](https://orm.drizzle.team/docs/sqlite/connect-expo-sqlite) · [Supabase Edge Functions](https://supabase.com/docs/guides/functions).

**Last updated:** 2026-12-18 (saved recipes, cooking mode, current tabs and test counts documented; v1.2 deployment remains pending).
