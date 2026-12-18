import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { RecipeResult } from "./generate";

export type RecipeSource = "generated" | "saved";

interface RecipeContextValue {
  result: RecipeResult | null;
  /** Whether the shown recipe was generated now or opened from Saved. */
  source: RecipeSource;
  /** Titles of shown suggestions, oldest first. Used to avoid repetitions. */
  history: string[];
  save: (result: RecipeResult) => void;
  /** Opens a saved recipe without adding it to the suggestion history. */
  openSaved: (result: RecipeResult) => void;
  clear: () => void;
}

const RecipeContext = createContext<RecipeContextValue | null>(null);

const MAX_HISTORY = 20;

/** Keeps the latest recipe in memory between the modal and the recipe screen. */
export function RecipeProvider({ children }: { children: ReactNode }) {
  const [result, setResult] = useState<RecipeResult | null>(null);
  const [source, setSource] = useState<RecipeSource>("generated");
  const [history, setHistory] = useState<string[]>([]);

  const value = useMemo<RecipeContextValue>(() => ({
    result,
    source,
    history,
    save: (next: RecipeResult) => {
      setResult(next);
      setSource("generated");
      setHistory(current =>
        current.includes(next.recipe.title)
          ? current
          : [...current, next.recipe.title].slice(-MAX_HISTORY)
      );
    },
    openSaved: (next: RecipeResult) => {
      setResult(next);
      setSource("saved");
    },
    clear: () => {
      setResult(null);
      setSource("generated");
      setHistory([]);
    },
  }), [result, source, history]);

  return <RecipeContext.Provider value={value}>{children}</RecipeContext.Provider>;
}

export function useRecipeContext(): RecipeContextValue {
  const value = useContext(RecipeContext);
  if (!value) throw new Error("RecipeProvider is missing from the root layout.");
  return value;
}
