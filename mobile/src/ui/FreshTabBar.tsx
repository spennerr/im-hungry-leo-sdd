import { router, Tabs, type RelativePathString } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bob } from "./Bob";
import { colors, radii, spacing, touchTarget, typography } from "./theme";

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

/**
 * Custom visual shell; Expo Router still owns route state and navigation.
 * The raised circle occupies real layout space so its upper half remains tappable.
 * Balanced left/right zones keep Bob centered regardless of destination count.
 */
export function FreshTabBar({ state }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const routes = new Map(state.routes.map((route, index) => [route.name, { route, index }]));
  // Folder index routes are exposed to the navigator as "<folder>/index".
  const findRoute = (name: string) => routes.get(name) ?? routes.get(`${name}/index`);

  const renderDestination = (
    name: "index" | "ingredients" | "saved",
    label: string,
    icons: { focused: ComponentProps<typeof Ionicons>["name"]; unfocused: ComponentProps<typeof Ionicons>["name"] },
    path: RelativePathString,
  ) => {
    const entry = findRoute(name);
    if (!entry) return null;
    const { route, index } = entry;
    const focused = state.index === index;
    const color = focused ? colors.brandForeground : colors.textMuted;

    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={label}
        hitSlop={spacing.xs}
        onPress={() => {
          if (!focused) router.navigate(path);
        }}
        style={({ pressed }) => [styles.item, styles.destination, pressed && styles.pressed]}
      >
        <Ionicons name={focused ? icons.focused : icons.unfocused} size={22} color={color} accessible={false} />
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
          style={[styles.label, { color, fontWeight: focused ? "600" : "400" }]}
        >
          {label}
        </Text>
      </Pressable>
    );
  };

  const generate = findRoute("generate");

  return (
    <View style={[
      styles.safe,
      {
        paddingBottom: Math.max(insets.bottom, spacing.sm),
        paddingLeft: Math.max(insets.left, spacing.md),
        paddingRight: Math.max(insets.right, spacing.md),
      },
    ]}>
      <View style={styles.bar}>
        <View pointerEvents="none" style={styles.surface} />
        <View style={styles.zone}>
          {renderDestination("index", "Home", { focused: "home", unfocused: "home-outline" }, "/" as RelativePathString)}
          <View style={styles.spacer} />
        </View>
        <View style={styles.center}>
          {generate ? (
            <Pressable
              key={generate.route.key}
              accessibilityRole="button"
              accessibilityLabel="Bob, generate recipe"
              accessibilityHint="Opens recipe settings"
              onPress={() => router.push("/generate-recipe")}
              style={({ pressed }) => [styles.item, styles.bobItem, pressed && styles.pressed]}
            >
              <View style={styles.bobRing}>
                <View style={styles.bobCircle}>
                  <Bob pose="classic" size={62} />
                </View>
              </View>
              <Text style={styles.bobLabel}>Bob</Text>
            </Pressable>
          ) : null}
        </View>
        <View style={styles.zone}>
          {renderDestination("ingredients", "Ingredients", { focused: "basket", unfocused: "basket-outline" }, "/ingredients" as RelativePathString)}
          {renderDestination("saved", "Saved", { focused: "bookmark", unfocused: "bookmark-outline" }, "/saved" as RelativePathString)}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: colors.background, paddingTop: spacing.xs },
  bar: { flexDirection: "row", alignItems: "flex-end", paddingHorizontal: spacing.xs, paddingBottom: spacing.sm },
  surface: { position: "absolute", top: 38, left: 0, right: 0, bottom: 0, backgroundColor: colors.surface, borderRadius: radii.surface, borderWidth: 1, borderColor: colors.divider },
  zone: { flex: 1, flexDirection: "row", alignItems: "flex-end" },
  spacer: { flex: 1 },
  center: { alignItems: "center", justifyContent: "flex-end" },
  item: { alignItems: "center", justifyContent: "flex-end", gap: spacing.xs },
  destination: { flex: 1, minHeight: touchTarget, paddingTop: spacing.xs, paddingBottom: spacing.xs, paddingHorizontal: 0 },
  bobItem: { justifyContent: "flex-start", paddingHorizontal: spacing.xs },
  bobRing: { width: 84, height: 84, borderRadius: radii.pill, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" },
  bobCircle: { width: 72, height: 72, borderRadius: radii.pill, backgroundColor: colors.actionPrimary, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  label: { width: "100%", fontSize: typography.tab - 2, lineHeight: 14, textAlign: "center" },
  bobLabel: { fontSize: typography.metadata, fontWeight: "700", color: colors.brandForeground, textAlign: "center" },
  pressed: { opacity: 0.75 },
});
