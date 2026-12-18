import {
  parseIngredients,
  parsePreferences,
  type Ingredient,
  type Recipe,
  type Unit,
} from "../../../../shared/recipe-contract";
import type { NewSavedRecipe, SavedRecipe } from "@/db/schema";
import type { RecipeResult } from "./generate";

const MAX_INGREDIENT_NAME_LENGTH = 80;
const MAX_QUANTITY = 1_000_000;

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

function isUnit(value: unknown): value is Unit {
  return value === "g" || value === "ml" || value === "qty";
}

function isQuantity(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value > 0 &&
    value <= MAX_QUANTITY
  );
}

/**
 * Snapshot names are stored next to the quantities the recipe actually uses,
 * so an opened recipe keeps working even if the pantry changes.
 */
function toSavedIngredients(result: RecipeResult): Ingredient[] | null {
  const names = new Map(
    result.snapshot.map(item => [item.id, item.name.trim()]),
  );
  const seen = new Set<number>();
  const ingredients: Ingredient[] = [];

  for (const item of result.recipe.ingredients) {
    const name = names.get(item.id);
    if (
      !name ||
      name.length > MAX_INGREDIENT_NAME_LENGTH ||
      !Number.isSafeInteger(item.id) ||
      item.id <= 0 ||
      seen.has(item.id) ||
      !isQuantity(item.quantity) ||
      !isUnit(item.unit)
    ) {
      return null;
    }

    seen.add(item.id);
    ingredients.push({
      id: item.id,
      name,
      quantity: item.quantity,
      unit: item.unit,
    });
  }

  return ingredients.length ? ingredients : null;
}

/**
 * Deterministic key for duplicate detection. Unused snapshot ingredients,
 * ingredient order, casing and surrounding whitespace do not affect the key.
 */
export function buildDedupKey(result: RecipeResult): string {
  const names = new Map(
    result.snapshot.map(item => [item.id, normalizeText(item.name)]),
  );
  const ingredients = result.recipe.ingredients
    .map(item => `${names.get(item.id) ?? ""}|${item.quantity}|${item.unit}`)
    .sort();

  return [
    normalizeText(result.recipe.title),
    String(result.recipe.estimatedCookingTime),
    String(result.recipe.servings ?? 0),
    ingredients.join(","),
  ].join("|");
}

/** Returns null when the recipe is not safe to save (never throws). */
export function toNewSavedRecipe(
  result: RecipeResult,
  createdAt: number = Date.now(),
): NewSavedRecipe | null {
  try {
    const title = result.recipe.title.trim();
    if (!title) return null;

    const estimatedCookingTime = result.recipe.estimatedCookingTime;
    if (!Number.isSafeInteger(estimatedCookingTime) || estimatedCookingTime <= 0) {
      return null;
    }

    const servings = result.recipe.servings;
    if (
      servings !== undefined &&
      (!Number.isSafeInteger(servings) || servings <= 0)
    ) {
      return null;
    }

    const ingredients = toSavedIngredients(result);
    if (!ingredients) return null;

    const steps = result.recipe.steps.map(step => step.trim());
    if (!steps.length || steps.some(step => !step)) return null;

    const preferences = parsePreferences(result.preferences);

    return {
      title,
      estimatedCookingTime,
      servings: servings ?? null,
      ingredientsJson: JSON.stringify(ingredients),
      stepsJson: JSON.stringify(steps),
      preferencesJson: JSON.stringify(preferences),
      dedupKey: buildDedupKey(result),
      createdAt,
    };
  } catch {
    return null;
  }
}

/** Returns null for corrupt or invalid rows so one bad row cannot break a list. */
export function toRecipeResult(
  row: SavedRecipe | null | undefined,
): RecipeResult | null {
  if (!row) return null;

  try {
    const title = row.title.trim();
    if (!title) return null;

    if (
      !Number.isSafeInteger(row.estimatedCookingTime) ||
      row.estimatedCookingTime <= 0
    ) {
      return null;
    }

    if (
      row.servings !== null &&
      (!Number.isSafeInteger(row.servings) || row.servings <= 0)
    ) {
      return null;
    }

    const snapshot = parseIngredients({
      ingredients: JSON.parse(row.ingredientsJson),
    });

    const parsedSteps: unknown = JSON.parse(row.stepsJson);
    if (!Array.isArray(parsedSteps)) return null;
    const steps = parsedSteps.map(step =>
      typeof step === "string" ? step.trim() : "",
    );
    if (!steps.length || steps.some(step => !step)) return null;

    const preferences = parsePreferences(JSON.parse(row.preferencesJson));

    const recipe: Recipe = {
      title,
      ingredients: snapshot.map(({ id, quantity, unit }) => ({
        id,
        quantity,
        unit,
      })),
      steps,
      estimatedCookingTime: row.estimatedCookingTime,
      ...(row.servings === null ? {} : { servings: row.servings }),
    };

    return { recipe, snapshot, preferences };
  } catch {
    return null;
  }
}

/** Newest first, with the highest id as the tie-breaker. */
export function sortSavedRecipesNewestFirst(
  rows: readonly SavedRecipe[],
): SavedRecipe[] {
  return [...rows].sort(
    (a, b) => b.createdAt - a.createdAt || b.id - a.id,
  );
}
