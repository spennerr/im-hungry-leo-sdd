# AGENTS

Expo / React Native app in `mobile/` (npm), shared contract in `shared/`, Supabase Edge Function in `supabase/`.
Respond in Swedish; keep code, identifiers, and commit messages in English.

## SDD Workflow (Mandatory)
- **No app code** without a spec in `docs/specs/` whose `Status` is `Approved`. If no approved spec covers the work, or the requested change is outside its *In Scope*, stop and ask before implementing.
- The user/spec owner owns spec status. Status follows `Draft` → `Approved` → `In Progress` → `Done`; do not change `Status` or skip a transition without the user's explicit direction. The spec owner approves scope and acceptance criteria.
- Read only the active spec and directly affected contracts/schemas (e.g. `shared/recipe-contract.ts`, `mobile/src/db/schema.ts`, `docs/database-schema.dbml`).
- Execute **one atomic task at a time** strictly inside *In Scope*, then stop for review. If implementation reveals a need to change scope, stop and ask the spec owner to update and approve the spec first.
- On ambiguity or conflict with the spec or existing code: **stop and ask** — do not guess.
- Mark a spec `Done` only after its acceptance criteria and relevant tests/manual checks are complete, a reviewed PR is integrated into `main`, and the current required CI checks are green, in line with `docs/definition-of-done.md`. These requirements do not authorize creating, approving, or merging a PR; those actions require separate explicit user direction.
- Only after the user marks a spec `Done`, follow `docs/Examensarbete/specs-reflektion/spec-000-template.md` exactly to create/update `docs/Examensarbete/specs-reflektion/spec-NNN.md`: fill sections 1–4 with factual information and leave section 5 (`Personlig reflektion`) as `[Fyll i själv]`. Never overwrite existing user text.

## Verification & Commands
Run `git diff --check` before finishing.
- If app code changed, run from `mobile/`: `npx expo lint`, `npx tsc --noEmit`, `npx vitest run`.
- If `shared/` or `supabase/` changed, run from repo root: `deno test --allow-env=RECIPE_LOCAL_DEMO,DENO_DEPLOYMENT_ID supabase/functions/generate-recipe`
- Expo packages: always `npx expo install <pkg>`.
- SQLite migrations (from `mobile/`): `npx drizzle-kit generate` — never hand-edit snapshots or `_journal.json`.

## Expo & Architecture
- Do not rely on memory for Expo/RN APIs. Check the major version in `mobile/package.json` and fetch only the specific API page at `https://docs.expo.dev/versions/v<major>.0.0/` when needed (avoid loading full `llms.txt`).
- **Routing:** Expo Router in `mobile/src/app/` (thin routes, `_layout.tsx`). Keep screens, hooks, logic, and UI outside `src/app/`. Import `Link`, `router`, `useLocalSearchParams` from `expo-router`.
- **CNG / native:** Never edit `ios/` or `android/` manually; configure via `app.json`. New native modules require a dev build, not Expo Go.
- New routes can trigger stale type errors in `.expo/types/router.d.ts` until the dev server runs; use `RelativePathString` rather than guessing types.

## Spec Completion (Scoped Doc Sync)
When a spec is marked `Done`, do NOT scan or rewrite all docs. Update only files affected by the diff:
- Schema/migrations/Drizzle → `docs/database-schema.md`, `docs/database-schema.dbml`
- AI/Edge Functions/data flow → `docs/ai-integration.md`, `docs/architecture.md`
- Navigation/UI/assets → `docs/ui-ux-design.md` (+ relevant asset README)
- CI or test counts → `docs/definition-of-done.md`, `README.md`
- Key architectural/scope decisions → append a dated entry to `docs/beslutslogg.md`

Full docs audits run only at milestones or on explicit request.

## Safety & Protected Files
- Never read, print, or commit `.env*` files, secrets, or tokens.
- Never edit `docs/USER_STORIES.md` (GitHub Project mirror) or overwrite dated historical entries/proposals. Flag mismatches or orphaned files instead of guessing.
- Never commit, push, or open PRs; leave changes uncommitted for manual diff review.

## Token Discipline & Handoff
- Never read entire directories, `node_modules/`, `build/`, or unrelated files; use targeted search and `offset`/`limit`.
- Reuse existing helpers/patterns, make minimal edits, and parallelize independent reads.
- Keep replies concise (no code dumps, no PR templates): list changed files, verification results (with test count if run), open decisions, and one short Conventional Commit suggestion (`feat:`, `fix:`, `chore:`, `docs:`).