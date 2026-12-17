# Spec [NNN]: [Funktionsnamn]

- **Status:** Draft | Approved | In Progress | Done
- **Berörda områden:** `mobile/` | `shared/` | `supabase/`

## 1. Mål
2–3 meningar: vad ska byggas och vilket problem löser det?

## 2. Scope
### In Scope
- [Krav 1]

### Out of Scope (bygg INTE detta)
- [Det som uttryckligen lämnas utanför]

## 3. Datamodell & Kontrakt
- SQLite/Drizzle (`mobile/src/db/schema.ts` + migrering i `mobile/drizzle/` + `docs/databasschema.dbml`): [Tabell/fält eller "Ingen ändring"]
- API-kontrakt (`shared/recipe-contract.ts`): [Typer/fält eller "Ingen ändring"]

## 4. Edge cases & Felhantering
- [Tomt läge, ogiltig input, offline/fel osv.]

## 5. Acceptanskriterier & Verifiering
1. **Given** ... **When** ... **Then** ...

Kommandon som ska passera (från `mobile/`):
- `npx expo lint`
- `npx tsc --noEmit`
- `npx vitest run`
- *(Vid ändring i `shared/` eller `supabase/`, kör från roten:)* `deno test --allow-env=RECIPE_LOCAL_DEMO,DENO_DEPLOYMENT_ID supabase/functions/generate-recipe`

## 6. Tasks (en i taget)
- [ ] **Task 1:** [T.ex. schema + migrering + test] — *DoD:* [verifierbart krav]
- [ ] **Task 2:** [T.ex. affärslogik + Vitest-tester] — *DoD:* [verifierbart krav]
- [ ] **Task 3:** [T.ex. UI/screen + navigering] — *DoD:* [verifierbart krav]