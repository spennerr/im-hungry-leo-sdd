import { useMemo, useState } from "react";
import { router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { ActivityIndicator, Alert, FlatList, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDatabase } from "@/db/client";
import type { SavedRecipe } from "@/db/schema";
import type { RecipeResult } from "@/features/recipes/generate";
import { useRecipeContext } from "@/features/recipes/recipe-context";
import { toRecipeResult } from "@/features/recipes/saved-recipes";
import { deleteSavedRecipe, useSavedRecipes } from "@/features/recipes/saved-recipes-repository";
import { DisplayText } from "@/ui/DisplayText";
import { EmptyState } from "@/ui/EmptyState";
import { colors, spacing, touchTarget, typography } from "@/ui/theme";

type SavedEntry = { row: SavedRecipe; result: RecipeResult };

async function confirmRemove(title: string): Promise<boolean> {
  if (Platform.OS === "web") {
    return typeof window !== "undefined" && window.confirm(`Do you want to remove ${title}?`);
  }
  return new Promise((resolve) => {
    Alert.alert("Remove recipe", `Do you want to remove ${title}?`, [
      { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
      { text: "Remove", style: "destructive", onPress: () => resolve(true) },
    ], { cancelable: true, onDismiss: () => resolve(false) });
  });
}

/** Saved recipes, newest first, opened with `source: "saved"` and removable after confirmation. */
export default function SavedRecipesScreen() {
  const { data, error, updatedAt } = useSavedRecipes();
  const db = useDatabase();
  const { openSaved } = useRecipeContext();
  const [removing, setRemoving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const isLoading = updatedAt === undefined && !error;

  // Corrupt rows are skipped so one bad snapshot cannot break the list.
  const entries = useMemo<SavedEntry[]>(
    () => data.flatMap(row => {
      const result = toRecipeResult(row);
      return result ? [{ row, result }] : [];
    }),
    [data],
  );

  function open(entry: SavedEntry) {
    openSaved(entry.result);
    router.push("/recipe");
  }

  async function handleRemove(entry: SavedEntry) {
    if (removing || !(await confirmRemove(entry.result.recipe.title))) return;
    setActionError(null);
    setRemoving(true);
    try {
      await deleteSavedRecipe(db, entry.row.id);
    } catch {
      setActionError("Couldn't remove the recipe. Please try again.");
    } finally {
      setRemoving(false);
    }
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <View style={styles.header}>
        <DisplayText style={styles.heading}>Saved recipes</DisplayText>
      </View>

      {actionError && <Text accessibilityLiveRegion="polite" style={styles.error}>{actionError}</Text>}

      {error ? (
        <View style={styles.center}>
          <Text accessibilityLiveRegion="polite" style={styles.error}>Couldn’t load your saved recipes. Please try again.</Text>
        </View>
      ) : isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.brandForeground} />
          <Text accessibilityLiveRegion="polite" style={styles.muted}>Loading your saved recipes…</Text>
        </View>
      ) : entries.length === 0 ? (
        <EmptyState
          pose="saved"
          title="No saved recipes yet"
          description="Save a recipe you like and it will be waiting for you here, even offline."
          actionLabel="Generate recipe"
          onAction={() => router.push("/generate-recipe")}
        />
      ) : (
        <>
          <Text style={styles.count} accessibilityLiveRegion="polite">
            {entries.length} {entries.length === 1 ? "recipe" : "recipes"}
          </Text>
          <FlatList
            data={entries}
            keyExtractor={(entry) => String(entry.row.id)}
            contentContainerStyle={styles.list}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            renderItem={({ item }) => {
              const { recipe } = item.result;
              return (
                <View style={styles.row}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${recipe.title}, ${recipe.estimatedCookingTime} minutes`}
                    onPress={() => open(item)}
                    style={({ pressed }) => [styles.rowMain, pressed && styles.pressed]}
                  >
                    <Text style={styles.title}>{recipe.title}</Text>
                    <Text style={styles.meta}>⏱ {recipe.estimatedCookingTime} min</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${recipe.title}`}
                    accessibilityState={{ disabled: removing }}
                    disabled={removing}
                    onPress={() => void handleRemove(item)}
                    style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
                  >
                    <Ionicons name="trash-outline" size={20} color={colors.destructive} accessible={false} />
                  </Pressable>
                </View>
              );
            }}
          />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.xl, paddingTop: spacing.lg, gap: spacing.lg },
  header: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  heading: { flex: 1 },
  count: { color: colors.textMuted, fontSize: typography.metadata },
  list: { flexGrow: 1, paddingBottom: spacing.xl },
  row: { flexDirection: "row", alignItems: "center" },
  rowMain: { flex: 1, minHeight: 60, justifyContent: "center", gap: spacing.xs, paddingVertical: spacing.sm },
  title: { color: colors.text, fontSize: typography.body, fontWeight: "500" },
  meta: { color: colors.textMuted, fontSize: typography.metadata },
  iconButton: { minWidth: touchTarget, minHeight: touchTarget, justifyContent: "center", alignItems: "center", paddingHorizontal: spacing.xs },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: colors.divider },
  pressed: { opacity: 0.65 },
  center: { flexGrow: 1, alignItems: "center", justifyContent: "center", gap: spacing.md, paddingVertical: spacing.xxl },
  muted: { color: colors.textMuted, fontSize: typography.body, textAlign: "center" },
  error: { color: colors.destructive, fontSize: typography.body, textAlign: "center" },
});
