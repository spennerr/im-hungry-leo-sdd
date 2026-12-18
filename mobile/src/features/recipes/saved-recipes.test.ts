import { describe, expect, it } from "vitest";
import type { SavedRecipe } from "@/db/schema";
import type { RecipeResult } from "./generate";
import {
  buildDedupKey,
  sortSavedRecipesNewestFirst,
  toNewSavedRecipe,
  toRecipeResult,
} from "./saved-recipes";
import { toRecipeView } from "./view-model";

const CREATED_AT = 1_700_000_000_000;

const result: RecipeResult = {
  snapshot: [
    { id: 1, name: "Boiled rice", quantity: 500, unit: "g" },
    { id: 2, name: "Egg", quantity: 4, unit: "qty" },
    { id: 3, name: "Butter", quantity: 100, unit: "g" },
  ],
  recipe: {
    title: "Fried boiled rice with egg",
    ingredients: [
      { id: 1, quantity: 200, unit: "g" },
      { id: 2, quantity: 2, unit: "qty" },
    ],
    steps: ["Fry the rice.", "Mix in the egg."],
    estimatedCookingTime: 15,
    servings: 2,
  },
  preferences: {
    cuisines: ["italian"],
    maxCookingTime: 30,
    servings: 2,
  },
};

function makeRow(overrides: Partial<SavedRecipe> = {}): SavedRecipe {
  const saved = toNewSavedRecipe(result, CREATED_AT);
  if (!saved) throw new Error("Test fixture must be saveable");

  return {
    id: 1,
    title: saved.title,
    estimatedCookingTime: saved.estimatedCookingTime,
    servings: saved.servings ?? null,
    ingredientsJson: saved.ingredientsJson,
    stepsJson: saved.stepsJson,
    preferencesJson: saved.preferencesJson,
    dedupKey: saved.dedupKey,
    createdAt: saved.createdAt,
    ...overrides,
  };
}

describe("saved recipes roundtrip", () => {
  it("restores the recipe and renders the same view after saving", () => {
    const saved = toNewSavedRecipe(result, CREATED_AT);
    expect(saved).not.toBeNull();
    if (!saved) return;

    const restored = toRecipeResult({
      id: 1,
      title: saved.title,
      estimatedCookingTime: saved.estimatedCookingTime,
      servings: saved.servings ?? null,
      ingredientsJson: saved.ingredientsJson,
      stepsJson: saved.stepsJson,
      preferencesJson: saved.preferencesJson,
      dedupKey: saved.dedupKey,
      createdAt: saved.createdAt,
    });

    expect(restored).not.toBeNull();
    expect(restored?.recipe).toEqual(result.recipe);
    expect(restored?.preferences).toEqual(result.preferences);
    expect(toRecipeView(restored)).toEqual(toRecipeView(result));
  });

  it("stores snapshot ingredient names alongside the used quantities", () => {
    const saved = toNewSavedRecipe(result, CREATED_AT);
    if (!saved) throw new Error("Expected the fixture to be saveable");

    expect(JSON.parse(saved.ingredientsJson)).toEqual([
      { id: 1, name: "Boiled rice", quantity: 200, unit: "g" },
      { id: 2, name: "Egg", quantity: 2, unit: "qty" },
    ]);
    expect(JSON.parse(saved.stepsJson)).toEqual([
      "Fry the rice.",
      "Mix in the egg.",
    ]);
    expect(saved.servings).toBe(2);
    expect(saved.createdAt).toBe(CREATED_AT);
  });

  it("keeps null servings when the recipe has no serving count", () => {
    const withoutServings: RecipeResult = {
      ...result,
      recipe: { ...result.recipe, servings: undefined },
    };

    const saved = toNewSavedRecipe(withoutServings, CREATED_AT);
    expect(saved?.servings).toBeNull();
    if (!saved) throw new Error("Expected the fixture to be saveable");

    const restored = toRecipeResult({
      id: 1,
      title: saved.title,
      estimatedCookingTime: saved.estimatedCookingTime,
      servings: saved.servings ?? null,
      ingredientsJson: saved.ingredientsJson,
      stepsJson: saved.stepsJson,
      preferencesJson: saved.preferencesJson,
      dedupKey: saved.dedupKey,
      createdAt: saved.createdAt,
    });
    expect(restored?.recipe.servings).toBeUndefined();
    expect(toRecipeView(restored)?.summary).toBe("Italian · max 30 min");
  });
});

describe("buildDedupKey", () => {
  it("is stable regardless of ingredient order, casing and whitespace", () => {
    const reordered: RecipeResult = {
      snapshot: [
        { id: 3, name: "Butter", quantity: 100, unit: "g" },
        { id: 2, name: "  EGG ", quantity: 99, unit: "qty" },
        { id: 1, name: " boiled RICE ", quantity: 500, unit: "g" },
      ],
      recipe: {
        ...result.recipe,
        title: "  fried BOILED rice with egg  ",
        ingredients: [
          { id: 2, quantity: 2, unit: "qty" },
          { id: 1, quantity: 200, unit: "g" },
        ],
      },
      preferences: result.preferences,
    };

    expect(buildDedupKey(reordered)).toBe(buildDedupKey(result));
    expect(buildDedupKey(result)).toBe(
      "fried boiled rice with egg|15|2|boiled rice|200|g,egg|2|qty",
    );
  });

  it("treats a missing serving count as zero and ignores unused snapshot items", () => {
    const withoutServings: RecipeResult = {
      ...result,
      snapshot: result.snapshot.filter(item => item.id !== 3),
      recipe: { ...result.recipe, servings: undefined },
    };

    expect(buildDedupKey(withoutServings)).toBe(
      "fried boiled rice with egg|15|0|boiled rice|200|g,egg|2|qty",
    );
  });

  it("changes when title, time, servings or ingredient quantities change", () => {
    const base = buildDedupKey(result);
    const variants: RecipeResult[] = [
      { ...result, recipe: { ...result.recipe, title: "Rice bowl" } },
      { ...result, recipe: { ...result.recipe, estimatedCookingTime: 30 } },
      { ...result, recipe: { ...result.recipe, servings: 4 } },
      {
        ...result,
        recipe: {
          ...result.recipe,
          ingredients: [
            { id: 1, quantity: 300, unit: "g" },
            { id: 2, quantity: 2, unit: "qty" },
          ],
        },
      },
      {
        ...result,
        recipe: {
          ...result.recipe,
          ingredients: [
            { id: 1, quantity: 200, unit: "g" },
            { id: 2, quantity: 2, unit: "ml" },
          ],
        },
      },
    ];

    for (const variant of variants) {
      expect(buildDedupKey(variant)).not.toBe(base);
    }
  });
});

describe("toNewSavedRecipe", () => {
  it("rejects recipes without usable steps", () => {
    expect(
      toNewSavedRecipe({
        ...result,
        recipe: { ...result.recipe, steps: [] },
      }),
    ).toBeNull();
    expect(
      toNewSavedRecipe({
        ...result,
        recipe: { ...result.recipe, steps: ["Fry the rice.", "   "] },
      }),
    ).toBeNull();
  });

  it("rejects recipes without valid ingredients in the snapshot", () => {
    expect(
      toNewSavedRecipe({ ...result, snapshot: [], recipe: result.recipe }),
    ).toBeNull();
    expect(
      toNewSavedRecipe({
        ...result,
        recipe: {
          ...result.recipe,
          ingredients: [
            { id: 1, quantity: 200, unit: "g" },
            { id: 99, quantity: 2, unit: "qty" },
          ],
        },
      }),
    ).toBeNull();
    expect(
      toNewSavedRecipe({
        ...result,
        recipe: {
          ...result.recipe,
          ingredients: [{ id: 1, quantity: 0, unit: "g" }],
        },
      }),
    ).toBeNull();
    expect(
      toNewSavedRecipe({
        ...result,
        recipe: { ...result.recipe, ingredients: [] },
      }),
    ).toBeNull();
  });

  it("rejects recipes with invalid title, time, servings or preferences", () => {
    expect(
      toNewSavedRecipe({
        ...result,
        recipe: { ...result.recipe, title: "   " },
      }),
    ).toBeNull();
    expect(
      toNewSavedRecipe({
        ...result,
        recipe: { ...result.recipe, estimatedCookingTime: 0 },
      }),
    ).toBeNull();
    expect(
      toNewSavedRecipe({
        ...result,
        recipe: { ...result.recipe, servings: 0 },
      }),
    ).toBeNull();
    expect(
      toNewSavedRecipe({
        ...result,
        preferences: { maxCookingTime: -5 },
      }),
    ).toBeNull();
  });
});

describe("toRecipeResult", () => {
  it("returns null when there is no row", () => {
    expect(toRecipeResult(null)).toBeNull();
    expect(toRecipeResult(undefined)).toBeNull();
  });

  it("returns null instead of throwing for corrupt JSON", () => {
    const badRows: Partial<SavedRecipe>[] = [
      { ingredientsJson: "not json" },
      { stepsJson: "{broken" },
      { preferencesJson: "nope" },
      { ingredientsJson: "null" },
      { stepsJson: "[]" },
      { stepsJson: '["Fry the rice.", ""]' },
      { stepsJson: '["Fry the rice.", 2]' },
      { stepsJson: '{"0":"Fry the rice."}' },
      { preferencesJson: "[]" },
    ];

    for (const overrides of badRows) {
      expect(toRecipeResult(makeRow(overrides))).toBeNull();
    }
  });

  it("returns null for structurally invalid values inside the JSON", () => {
    const badRows: Partial<SavedRecipe>[] = [
      {
        ingredientsJson: JSON.stringify([
          { id: 1, name: "Rice", quantity: 1, unit: "kg" },
        ]),
      },
      {
        ingredientsJson: JSON.stringify([
          { id: 1, name: "", quantity: 1, unit: "g" },
        ]),
      },
      {
        ingredientsJson: JSON.stringify([
          { id: 1, name: "Rice", quantity: 0, unit: "g" },
        ]),
      },
      { preferencesJson: JSON.stringify({ servings: 0 }) },
      { preferencesJson: JSON.stringify({ unknown: true }) },
      { preferencesJson: JSON.stringify({ mealType: "second breakfast" }) },
    ];

    for (const overrides of badRows) {
      expect(toRecipeResult(makeRow(overrides))).toBeNull();
    }
  });

  it("returns null for invalid row metadata", () => {
    expect(toRecipeResult(makeRow({ title: "  " }))).toBeNull();
    expect(toRecipeResult(makeRow({ estimatedCookingTime: 0 }))).toBeNull();
    expect(toRecipeResult(makeRow({ servings: 0 }))).toBeNull();
    expect(toRecipeResult(makeRow({ servings: -2 }))).toBeNull();
  });
});

describe("sortSavedRecipesNewestFirst", () => {
  it("orders newest first and breaks ties by highest id", () => {
    const rows = [
      makeRow({ id: 1, createdAt: 100 }),
      makeRow({ id: 2, createdAt: 300 }),
      makeRow({ id: 3, createdAt: 200 }),
      makeRow({ id: 4, createdAt: 300 }),
    ];

    expect(
      sortSavedRecipesNewestFirst(rows).map(row => row.id),
    ).toEqual([4, 2, 3, 1]);
  });

  it("does not mutate the input list", () => {
    const rows = [
      makeRow({ id: 1, createdAt: 100 }),
      makeRow({ id: 2, createdAt: 200 }),
    ];
    const snapshot = [...rows];

    sortSavedRecipesNewestFirst(rows);

    expect(rows).toEqual(snapshot);
  });
});
