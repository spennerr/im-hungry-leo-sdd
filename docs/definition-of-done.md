# Definition of Done

A story is complete when:

1. **Acceptance criteria** are met and tested, including relevant error and empty states.
2. The change is integrated into **`main` through a reviewed PR** with at least one approval. The author does not merge their own PR.
3. The Expo mobile app works on the intended platform and the current **CI checks** pass. Existing tests are green and new logic has appropriate tests.
4. Local **SQLite data** survives a restart. Storage changes are tested against both an empty database and an existing database.
5. New database fields/tables are delivered as a **Drizzle schema and versioned SQL migrations** that do not delete existing ingredients during an upgrade.
6. Requests and responses between the mobile app and the **Supabase Edge Function** are validated whenever the recipe flow is affected. The request contains `ingredients`, optional validated `preferences` and optional `avoidTitles`; a successful response contains `title`, `ingredients`, `steps` and `estimatedCookingTime`, plus `servings` when requested. Duplicate ingredient IDs are rejected, the time must not exceed the chosen maximum, a requested serving count must match, and errors such as `NO_RECIPE`, `INVALID_REQUEST`, `REQUEST_TOO_LARGE`, `INVALID_RECIPE`, `RATE_LIMITED`, `TIMEOUT`, `MODEL_ERROR`, offline failures and invalid AI results are handled clearly.
7. No secret AI keys, sensitive data, temporary debugging code or accidental files are present in Git or in the distributed app code.
8. Documentation is updated when behaviour or architecture changes, and the GitHub issue can be moved to **Done**.

## Current checks

Run from `mobile/`:

```bash
npx tsc --noEmit       # typecheck
npm test               # Vitest: 10 test files / 82 tests (inventory validation, scales, units, home state, presentation, migrations, recipe client, view model, cooking mode and saved recipes)
npm run lint           # ESLint via expo lint (locally and in CI)
```

The CI workflow [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) runs on Node 22 with `npm ci`, Expo configuration validation, `npm run lint`, `npx tsc --noEmit` and `npm test` on pull requests and pushes to `main`. CI also has an Edge Function job running `deno test` for `supabase/functions/generate-recipe/`.

Local typecheck (`npx tsc --noEmit`), lint and Vitest are green. GitHub Actions CI for the updated branch must be checked by the reviewer.

Manual pantry check: open the **Ingredients** tab, add an ingredient with valid and invalid input (including scales), change its quantity, remove it and confirm the dialog. Verify that the list updates immediately and that data survives a restart. Test both native and web.

Manual recipe check: open the app and check the tabs **Home / Bob / Ingredients / Saved**; the home screen shows Bob and entry points, and the middle **Bob** action opens the `/generate-recipe` modal (it is not a separate destination). In `/generate-recipe`, choose food mood/cravings, cuisines, maximum time, servings, meal type and complexity; request a recipe and verify that a successful generation navigates to `/recipe`, that the choices are summarised and that the recipe contains `title`, `ingredients`, `steps`, `estimatedCookingTime` and `servings` when requested, without exceeding the chosen limit. Verify that duplicate ingredient IDs are rejected, that amounts do not exceed stock, that salt/oil/water may be pantry staples without IDs, and that invalid ingredients are filtered out of the recipe view. Test **Give me another suggestion** (which reuses the current preferences and sends `avoidTitles`), the **Save recipe / Saved** toggle (persists across restart and does not duplicate), and the **Saved** tab (newest first, empty state with Bob, opening a recipe hides the summary and **Give me another suggestion**, and removal asks for confirmation). Tap **Let's make this!** and verify `/cook` shows the steps and ingredient amounts; automatic stock deduction is not implemented yet.

## Version history

| Version | Date | Change | Why |
|---|---|---|---|
| 1 | 2026-10-27 | First version | Initial shared quality standard. |
| 2 | 2026-11-02 | Adapted to Expo, local SQLite/Drizzle and AI via Edge Function | New architecture decisions 06–07. |
| 3 | 2026-11-13 | Current test and CI checks documented; manual pantry check added | Documentation should reflect the implemented code. |
| 4 | 2026-11-25 | Recipe-flow checks, Edge Function job and manual recipe flow documented | Documentation should describe the current branch. |
| 5 | 2026-11-30 | Contract v1.1, preference checks and deployed Edge Function documented | Documentation should reflect the deployed flow without claiming PR review is complete. |
| 6 | 2026-12-14 | English translation and test counts updated to 9 files / 61 tests | Repository standardization and current test suite. |
| 7 | 2026-12-18 | Documentation synced with saved recipes, four-tab navigation, `/cook`, contract `servings` and test counts (10 files / 82 tests) | Documentation should match the implemented app and tests. |
