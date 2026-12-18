# Spec 001: Saved Recipes (Sparade recept)

- **Status:** Approved
- **Berörda områden:** `mobile/` (`shared/` och `supabase/` rörs inte)

## 1. Mål
Låta användaren spara genererade recept lokalt i SQLite, lista dem i en egen flik (även offline) och öppna dem igen i befintlig recept- och matlagningsvy. Det löser problemet att recept idag bara finns i minnet (`RecipeProvider`) och försvinner när appen stängs eller ett nytt recept genereras.

## 2. Scope
### In Scope
- Ny SQLite-tabell `saved_recipes` via Drizzle-schema och migrering (`npx drizzle-kit generate`) samt uppdaterad `docs/database-schema.dbml`.
- Domänlogik, repository och enhetstester i `mobile/src/features/recipes/saved-recipes*.ts`.
- Ny flagga `source: "generated" | "saved"` i `RecipeProvider` (`mobile/src/features/recipes/recipe-context.tsx`). Öppnat sparat recept sätts till `"saved"` och läggs **inte** till i `history`.
- **Save recipe / Saved**-knapp (toggle) i `mobile/src/screens/GeneratedRecipeScreen.tsx`.
- Knappen **Give me another suggestion** döljs **enbart** när `source === "saved"` (syns alltså fortfarande direkt efter att ett nygenererat recept sparats).
- 4-flikars bottenmeny i `mobile/src/app/(tabs)/_layout.tsx` och `mobile/src/ui/FreshTabBar.tsx` med ordningen: `Home | Bob | Ingredients | Saved`.
- Ny Expo Router-flik `mobile/src/app/(tabs)/saved.tsx` som renderar `mobile/src/screens/SavedRecipesScreen.tsx` (lista nyast först, tomt läge med Bob, öppna i `/recipe` och ta bort efter bekräftelse).
- Lägg till befintlig `mobile/assets/bob-le-chef/scenarios/saved.svg` som pose `"saved"` i `mobile/src/ui/Bob.tsx`.
- Alla UI-texter skrivs på engelska för att matcha resten av appen.

### Out of Scope (bygg INTE detta)
- Ändringar i `shared/recipe-contract.ts` eller `supabase/functions/generate-recipe/`.
- Ändringar i tabellen `inventory_items` eller avräkning av råvaror (tas i Spec 002).
- Separat kopplingstabell (`saved_recipe_ingredients`), sök, filtrering, taggar, betygsättning, redigering, dark mode eller molnsynk.

## 3. Datamodell & Kontrakt
- **API-kontrakt (`shared/recipe-contract.ts`):** Ingen ändring (återanvänd `Unit`, `Recipe`, `RecipePreferences`, `Ingredient`).
- **SQLite/Drizzle (`mobile/src/db/schema.ts` + migrering i `mobile/drizzle/` + `docs/database-schema.dbml`):**

```ts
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
      sql`${table.servings} is null or${table.servings} > 0`,
    ),
  ],
);
```

- **`ingredientsJson`:** JSON-array av `{ id: number, name: string, quantity: number, unit: 'g' | 'ml' | 'qty' }` (snapshot-namn bevaras vid sparning så receptet inte bryts om skafferiet ändras).
- **`stepsJson`:** JSON-array av `string` (minst 1 icke-tom sträng).
- **`preferencesJson`:** JSON-objekt av typen `RecipePreferences`.
- **`dedupKey`:** Deterministisk sträng utifrån normaliserad (trimmad, lowercase) `title`, `estimatedCookingTime`, `servings ?? 0` samt sorterade ingredienser (`name|quantity|unit`).
- **`createdAt`:** Unix-tidsstämpel i millisekunder (`Date.now()`).
- **`mobile/src/db/provider.tsx`:** Verifiera i `onInit` att både `inventory_items` och `saved_recipes` finns efter migrering.
- **Migrering:** Genereras enbart via `npx drizzle-kit generate` i `mobile/` – handredigera aldrig snapshot-filer eller `_journal.json`.

## 4. Edge cases & Felhantering
- **Dubbletter:** Unik constraint på `dedup_key`. Använd `onConflictDoNothing` vid insert så dubbeltryck aldrig skapar extra rader.
- **Korrupt/ogiltig JSON:** `toRecipeResult(row)` validerar JSON och fälttyper innan den returnerar `RecipeResult`. Ogiltig rad kraschar inte listan utan returnerar `null` och filtreras bort (eller visar diskret fel).
- **Ändrat eller tömt skafferi:** Öppnade sparade recept läser från den sparade ingrediens-snapshoten, inte från live-data i `inventory_items`.
- **Tom lista:** `/saved` visar `EmptyState` med Bob (`pose="saved"`), kort beskrivning och knapp till `/generate-recipe`.
- **Radering:** Bekräftelsedialog enligt mönstret i `IngredientsScreen.tsx` (`window.confirm` på webb, `Alert.alert` på mobil).
- **Give me another suggestion:** Döljs när `source === "saved"`, även om användaren sparar receptet direkt i `/recipe` (`source` förblir `"generated"` tills det öppnas från **Saved**).
- **Ogiltig snapshot:** Om `toRecipeView(result)` saknar giltiga ingredienser eller steg ska `Save recipe` vara inaktiverad utan att skriva till DB.

## 5. Acceptanskriterier & Verifiering
1. **Given** en ny eller befintlig SQLite-databas med rader i `inventory_items`, **When** migreringen körs, **Then** skapas `saved_recipes` och befintliga `inventory_items`-rader ligger kvar orörda.
2. **Given** ett nygenererat recept i `/recipe`, **When** användaren trycker `Save recipe`, **Then** sparas receptet (inkl. ingrediensnamn) i `saved_recipes`, knappen växlar till `Saved`, `Give me another suggestion` är fortfarande synlig och upprepat sparande skapar ingen dubblett.
3. **Given** minst ett sparat recept i SQLite (offline eller efter omstart), **When** användaren öppnar fliken **Saved** (`Home | Bob | Ingredients | Saved`), **Then** visas sparade recept nyast först med enbart titel och tillagningstid (portioner visas inte).
4. **Given** ett sparat recept i **Saved**, **When** användaren trycker på det, **Then** laddas det in i `RecipeProvider` med `source: "saved"`, öppnas i `/recipe` utan knappen `Give me another suggestion`, utan `summary`-rad (preferenser/maxtid/portioner) så att bara titel, tid, ingredienser och steg syns, och **Let's make this!** fungerar i `/cook`.
5. **Given** ett sparat recept i **Saved**, **When** användaren trycker ta bort och bekräftar, **Then** raderas raden ur SQLite och listan uppdateras direkt via `useLiveQuery`.
6. **Given** en tom `saved_recipes`-tabell, **When** användaren öppnar **Saved**, **Then** visas tomt läge med Bob och knapp för att generera recept.

Kommandon som ska passera (från `mobile/`):
- `npx expo lint`
- `npx tsc --noEmit`
- `npx vitest run`

## 6. Tasks (en i taget)
- [X] **Task 1: Schema, Drizzle-migrering & DB-tester**
  - Lägg till `savedRecipes` i `mobile/src/db/schema.ts`, generera migrering i `mobile/drizzle/` via `npx drizzle-kit generate`, verifiera tabellen i `mobile/src/db/provider.tsx` och uppdatera `docs/database-schema.dbml`.
  - Utöka `mobile/src/features/inventory/migrations.test.ts` (uppgradering bevarar `inventory_items`, giltig rad sparas, `time <= 0`, `servings <= 0` och dubblett av `dedup_key` avvisas).
  - *DoD:* `npx expo lint`, `npx tsc --noEmit` och `npx vitest run` passerar.
- [ ] **Task 2: Mappningslogik, repository & Vitest-tester**
  - Skapa `mobile/src/features/recipes/saved-recipes.ts` (`buildDedupKey`, serialisering `RecipeResult -> NewSavedRecipe`, validerande deserialisering `SavedRecipe -> RecipeResult | null`), `mobile/src/features/recipes/saved-recipes-repository.ts` (`useSavedRecipes`, `saveRecipe`, `deleteSavedRecipe`, `useToggleSaveRecipe` enligt mönstret i `inventory/repository.ts`) och `mobile/src/features/recipes/saved-recipes.test.ts`.
  - *DoD:* Tester täcker roundtrip, `dedupKey`-stabilitet, korrupt JSON och sortering nyast först; `lint`, `tsc` och `vitest` passerar.
- [ ] **Task 3: State, Bob-pose, 4-flikars nav & vyer**
  - Lägg till `"saved"` i `mobile/src/ui/Bob.tsx`.
  - Utöka `mobile/src/features/recipes/recipe-context.tsx` med `source: "generated" | "saved"` (sparat recept läggs inte i `history`).
  - Uppdatera `mobile/src/screens/GeneratedRecipeScreen.tsx` med `Save recipe` / `Saved`-toggle och dölj `Give me another suggestion` när `source === "saved"`.
  - Uppdatera `mobile/src/app/(tabs)/_layout.tsx` och `mobile/src/ui/FreshTabBar.tsx` till `Home | Bob | Ingredients | Saved`.
  - Skapa `mobile/src/screens/SavedRecipesScreen.tsx` och `mobile/src/app/(tabs)/saved.tsx` (hantera eventuella tillfälliga Expo Router-typfel enligt `AGENTS.md` tills dev-servern startats).
  - *DoD:* Alla vyer följer `ui/theme.ts`, `lint`, `tsc` och `vitest` passerar.