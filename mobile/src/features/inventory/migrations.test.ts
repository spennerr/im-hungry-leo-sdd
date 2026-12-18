import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const migrationsDir = fileURLToPath(
  new URL("../../../drizzle/", import.meta.url),
);

function getMigrationFiles(): string[] {
  return readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort();
}

function applyMigrationFiles(db: DatabaseSync, files: string[]): void {
  for (const file of files) {
    const migration = readFileSync(join(migrationsDir, file), "utf8");

    for (const statement of migration.split("--> statement-breakpoint")) {
      if (statement.trim().length > 0) {
        db.exec(statement);
      }
    }
  }
}

function createMigratedDatabase(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  applyMigrationFiles(db, getMigrationFiles());
  return db;
}

function insertSavedRecipe(
  db: DatabaseSync,
  overrides: {
    estimatedCookingTime?: number;
    servings?: number | null;
    dedupKey?: string;
  } = {},
): void {
  db.prepare(
    `INSERT INTO saved_recipes (
      title,
      estimated_cooking_time,
      servings,
      ingredients_json,
      steps_json,
      preferences_json,
      dedup_key,
      created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    "Tomato Pasta",
    overrides.estimatedCookingTime ?? 20,
    overrides.servings === undefined ? 2 : overrides.servings,
    JSON.stringify([{ id: 1, name: "Tomato", quantity: 2, unit: "qty" }]),
    JSON.stringify(["Boil pasta", "Add sauce"]),
    JSON.stringify({}),
    overrides.dedupKey ?? "tomato-pasta|20|2|tomato|2|qty",
    Date.now(),
  );
}

describe("SQLite migrations", () => {
  it("creates inventory_items and saves a valid row", () => {
    const db = createMigratedDatabase();

    db.prepare(
      "INSERT INTO inventory_items (name, quantity, unit) VALUES (?, ?, ?)",
    ).run("Flour", 500, "g");

    const row = db
      .prepare("SELECT name, quantity, unit FROM inventory_items")
      .get();

    expect(row).toEqual({ name: "Flour", quantity: 500, unit: "g" });
    db.close();
  });

  const invalidRows: [string, number, string][] = [
    ["zero", 0, "g"],
    ["negative quantity", -1, "g"],
    ["unknown unit", 1, "kg"],
  ];

  for (const [label, quantity, unit] of invalidRows) {
    it(`rejects ${label}`, () => {
      const db = createMigratedDatabase();

      expect(() =>
        db
          .prepare(
            "INSERT INTO inventory_items (name, quantity, unit) VALUES (?, ?, ?)",
          )
          .run("Test", quantity, unit),
      ).toThrow();

      db.close();
    });
  }

  it("upgrades an existing database and preserves inventory_items rows", () => {
    const db = new DatabaseSync(":memory:");
    const files = getMigrationFiles();
    const existingMigrations = files.slice(0, 2);
    const newMigrations = files.slice(2);

    applyMigrationFiles(db, existingMigrations);
    db.prepare(
      "INSERT INTO inventory_items (name, quantity, unit) VALUES (?, ?, ?)",
    ).run("Flour", 500, "g");

    applyMigrationFiles(db, newMigrations);

    const table = db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'saved_recipes'",
      )
      .get();
    const rows = db
      .prepare("SELECT name, quantity, unit FROM inventory_items")
      .all();

    expect(table).toEqual({ name: "saved_recipes" });
    expect(rows).toEqual([{ name: "Flour", quantity: 500, unit: "g" }]);
    db.close();
  });

  it("saves a valid saved recipe with servings", () => {
    const db = createMigratedDatabase();

    insertSavedRecipe(db, { servings: 2 });

    const row = db
      .prepare(
        "SELECT title, estimated_cooking_time, servings, dedup_key FROM saved_recipes",
      )
      .get();

    expect(row).toEqual({
      title: "Tomato Pasta",
      estimated_cooking_time: 20,
      servings: 2,
      dedup_key: "tomato-pasta|20|2|tomato|2|qty",
    });
    db.close();
  });

  it("saves a valid saved recipe with null servings", () => {
    const db = createMigratedDatabase();

    insertSavedRecipe(db, { servings: null, dedupKey: "tomato-pasta|20|0|" });

    const row = db
      .prepare(
        "SELECT title, estimated_cooking_time, servings, dedup_key FROM saved_recipes",
      )
      .get();

    expect(row).toEqual({
      title: "Tomato Pasta",
      estimated_cooking_time: 20,
      servings: null,
      dedup_key: "tomato-pasta|20|0|",
    });
    db.close();
  });

  it("rejects non-positive estimated_cooking_time", () => {
    const db = createMigratedDatabase();

    expect(() =>
      insertSavedRecipe(db, { estimatedCookingTime: 0 }),
    ).toThrow();
    expect(() =>
      insertSavedRecipe(db, {
        estimatedCookingTime: -5,
        dedupKey: "negative-time",
      }),
    ).toThrow();

    db.close();
  });

  it("rejects non-positive servings", () => {
    const db = createMigratedDatabase();

    expect(() => insertSavedRecipe(db, { servings: 0 })).toThrow();
    expect(() =>
      insertSavedRecipe(db, { servings: -1, dedupKey: "negative-servings" }),
    ).toThrow();

    db.close();
  });

  it("rejects duplicate dedup_key", () => {
    const db = createMigratedDatabase();

    insertSavedRecipe(db, { dedupKey: "duplicate-key" });

    expect(() =>
      insertSavedRecipe(db, { dedupKey: "duplicate-key" }),
    ).toThrow();

    db.close();
  });
});
