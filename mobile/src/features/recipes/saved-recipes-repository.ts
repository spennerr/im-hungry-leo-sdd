import { useCallback, useMemo, useState } from "react";
import { eq } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { useDatabase, type AppDatabase } from "@/db/client";
import { savedRecipes, type NewSavedRecipe } from "@/db/schema";
import { sortSavedRecipesNewestFirst } from "./saved-recipes";

/**
 * Live query against saved recipes. Screens update automatically when a row
 * is inserted or deleted.
 */
export function useSavedRecipes() {
  const db = useDatabase();
  const query = useLiveQuery(db.select().from(savedRecipes), [db]);

  const data = useMemo(
    () => sortSavedRecipesNewestFirst(query.data),
    [query.data],
  );

  return { ...query, data };
}

/** The unique dedupKey makes repeated saves a no-op instead of a duplicate. */
export async function saveRecipe(
  db: AppDatabase,
  recipe: NewSavedRecipe,
): Promise<void> {
  await db
    .insert(savedRecipes)
    .values(recipe)
    .onConflictDoNothing({ target: savedRecipes.dedupKey });
}

export async function deleteSavedRecipe(
  db: AppDatabase,
  id: number,
): Promise<void> {
  await db.delete(savedRecipes).where(eq(savedRecipes.id, id));
}

export async function deleteSavedRecipeByDedupKey(
  db: AppDatabase,
  dedupKey: string,
): Promise<void> {
  await db.delete(savedRecipes).where(eq(savedRecipes.dedupKey, dedupKey));
}

export function useToggleSaveRecipe() {
  const db = useDatabase();
  const [saving, setSaving] = useState(false);

  const toggle = useCallback(
    async (recipe: NewSavedRecipe | null, saved: boolean) => {
      if (!recipe) return;
      setSaving(true);
      try {
        if (saved) {
          await deleteSavedRecipeByDedupKey(db, recipe.dedupKey);
        } else {
          await saveRecipe(db, recipe);
        }
      } finally {
        setSaving(false);
      }
    },
    [db],
  );

  return { toggle, saving };
}
