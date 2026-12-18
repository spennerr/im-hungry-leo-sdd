# Reflektion – Spec 001: Saved Recipes (Sparade recept)

- **Datum:** 2026-12-18
- **Kopplad spec:** `docs/specs/001-saved-recipes.md`
- **Status:** Done
- **Berörda områden:** `mobile/` (`shared/` och `supabase/` rörs inte)

## 1. Sammanfattning 
- **Vad byggdes:** Lokal lagring av genererade recept i SQLite-tabellen `saved_recipes` med tillhörande Drizzle-migrering, mappningslogik, repository och Vitest-tester. En ny **Saved**-flik (`Home | Bob | Ingredients | Saved`) listar sparade recept nyast först, öppnar dem i befintlig receptvy med `source: "saved"` och låter användaren ta bort dem efter bekräftelse. Bottennavigeringen har en centrerad 3-zonslayout med **Bob** i mitten och mindre sidoflikar, samt en fix för `Ingredients`-rutten (inklusive att folder-index-rutter hittas som `<folder>/index`).
- **Avgränsning (Out of Scope som hölls):** Inga ändringar i `shared/recipe-contract.ts` eller `supabase/functions/generate-recipe/`. Inga ändringar i `inventory_items` eller avräkning av råvaror, och ingen kopplingstabell, sök/filtrering, taggar, betyg, redigering, dark mode eller molnsynk.

## 2. Genomförda ändringar 
- **Nya filer:**
  - `mobile/drizzle/0002_slim_nico_minoru.sql`
  - `mobile/drizzle/meta/0002_snapshot.json`
  - `mobile/src/app/(tabs)/saved.tsx`
  - `mobile/src/features/recipes/saved-recipes.ts`
  - `mobile/src/features/recipes/saved-recipes-repository.ts`
  - `mobile/src/features/recipes/saved-recipes.test.ts`
  - `mobile/src/screens/SavedRecipesScreen.tsx`
- **Ändrade filer:**
  - `mobile/src/db/schema.ts` — lade till `savedRecipes` med CHECK-constraints och unik `dedupKey`.
  - `mobile/src/db/provider.tsx` — verifierar både `inventory_items` och `saved_recipes` efter migrering.
  - `mobile/drizzle/meta/_journal.json` och `mobile/drizzle/migrations.js` — registrerade migrering 0002 via `npx drizzle-kit generate`.
  - `docs/database-schema.dbml` — dokumenterade `saved_recipes`.
  - `mobile/src/features/inventory/migrations.test.ts` — DB-tester för uppgradering, constraints och dubbletter.
  - `mobile/src/features/recipes/recipe-context.tsx` — lade till `source: "generated" | "saved"` och `openSaved` (sparade recept läggs inte i `history`).
  - `mobile/src/screens/GeneratedRecipeScreen.tsx` — `Save recipe`/`Saved`-toggle, döljer `Give me another suggestion` och `summary` när `source === "saved"`.
  - `mobile/src/screens/SavedRecipesScreen.tsx` — lista med enbart titel och tillagningstid, tomt läge med Bob, öppning i `/recipe` och radering efter bekräftelse.
  - `mobile/src/app/(tabs)/_layout.tsx` — registrerade `saved`-fliken.
  - `mobile/src/ui/FreshTabBar.tsx` — 3-zonslayout med Bob centrerad (`Home | Bob | Ingredients | Saved`), mindre sidoflikar och `Ingredients`-fix via `findRoute`.
  - `mobile/src/ui/Bob.tsx` — lade till pose `"saved"`.
  - `docs/specs/001-saved-recipes.md`, `docs/USER_STORIES.md`, `docs/specs/TEMPLATE.md`, `AGENTS.md` — dokumentations- och specuppdateringar.
- **Tasks:**
  - Task 1: Klar
  - Task 2: Klar
  - Task 3: Klar

## 3. Beslut, edge cases & avvikelser 
- **Viktiga beslut:** `saved_recipes` skapades via Drizzle-schema och `npx drizzle-kit generate` (migrering 0002) med `ingredients_json` som snapshot av ingrediensnamn, `dedup_key` unik för dubblettskydd och `onConflictDoNothing` vid insert. `useLiveQuery` ger direkt uppdatering av listan. `RecipeProvider` skiljer på `source: "generated" | "saved"`; `openSaved` lägger inte till i `history`. Bottennavigeringen delades i tre zoner (vänster `Home`, mitten Bob, höger `Ingredients` och `Saved`) så Bob förblir centrerad med mindre sidoflikar. Den förenklade UI-visningen av sparade recept visar bara titel och tillagningstid i listan och döljer `summary` (preferenser/portioner/maxtid) i öppnat sparat recept så att bara titel, tid, ingredienser och steg syns; `servings` och `preferences_json` behölls i SQLite, så ingen ny migrering krävdes för detta.
- **Fångade edge cases:** Dubbletter avvisas via unik `dedup_key`/`onConflictDoNothing`; korrupt eller ogiltig JSON valideras i `toRecipeResult` och returnerar `null` så listan inte kraschar; ingredienser läses från snapshot så ändrat/tömt skafferi inte bryter receptet; tom lista visar `EmptyState` med Bob (`pose="saved"`); radering kräver bekräftelse (`window.confirm` på webb, `Alert.alert` på mobil); `Give me another suggestion` döljs enbart när `source === "saved"`; ogiltig snapshot gör `Save recipe` inaktiverad utan DB-skrivning.
- **Avvikelser eller frågor mot specen:** Inga

## 4. Verifiering 
- `npx expo lint`: pass
- `npx tsc --noEmit`: pass
- `npx vitest run`: 10 filer / 82 tester
- `deno test ...`: Ej berört
- **Manuell test i appen:** [ ] Ej verifierad

## 5. Personlig reflektion 
- **Vad gick bra och vad gick mindre bra?**
  [Fyll i själv]
- **Hur väl styrde specen AI-agenten (gissade eller fastnade den någonstans)?**
  [Fyll i själv]
- **Konkret exempel (vad hände, varför och vad ändrar du till nästa spec)?**
  [Fyll i själv]
