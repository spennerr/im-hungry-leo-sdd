# AGENTS

Expo SDK 58 / React Native app in `mobile/` (npm), shared contract in `shared/`, Supabase Edge Function in `supabase/`.

## SDD-regler (tvingande)
- Skriv **ingen applikationskod** utan en spec i `docs/specs/` med `Status: Approved`.
- Läs aktuell spec och **endast berörda** kontrakt/scheman (t.ex. `shared/recipe-contract.ts`, `mobile/src/db/schema.ts`, `docs/database-schema.dbml`) innan kodändring.
- Genomför **en atomär task i taget** strikt inom *In Scope* och stanna för granskning.
- Vid tvetydighet eller konflikt med befintlig kod: **stanna och fråga**, gissa inte.
- När en spec sätts till `Done`: följ exakt `examensarbete/specs-reflektion/spec-000-template.md` och skapa/uppdatera `examensarbete/specs-reflektion/spec-NNN.md` med samma tresiffriga nummer (`NNN`). Fyll i sektion 1–4 med fakta och lämna sektion 5 (`Personlig reflektion`) med `[Fyll i själv]`.

## Verifiering & kommandon
Kör från `mobile/` innan en task markeras klar:
- `npx expo lint`
- `npx tsc --noEmit`
- `npx vitest run`
- *(Endast vid ändring i `shared/` eller `supabase/`, kör från roten:)* `deno test --allow-env=RECIPE_LOCAL_DEMO,DENO_DEPLOYMENT_ID supabase/functions/generate-recipe`

Övrigt:
- Använd alltid `npx expo install <pkg>` för Expo-paket.
- Använd `npx drizzle-kit generate` för SQLite-migreringar — handredigera aldrig snapshots eller `_journal.json`.

## Expo & arkitektur
- **Expo ändras mellan SDK-versioner:** lita inte på minnet för Expo/RN-API:er. Kolla major-version i `mobile/package.json` och hämta `https://docs.expo.dev/versions/v<major>.0.0/` (eller `https://docs.expo.dev/llms.txt`).
- **Routing:** Expo Router i `mobile/src/app/` (tunna routes, `_layout.tsx`). Övrig kod (screens, hooks, logik, UI) utanför `src/app/`. Importera `Link`, `router`, `useLocalSearchParams` från `expo-router`.
- **CNG / native:** Redigera aldrig `ios/` eller `android/` för hand — konfigurera i `app.json`. Nya native-moduler kräver dev build, inte Expo Go.
- Nya routes kan ge tillfälliga typfel i `.expo/types/router.d.ts` tills dev-servern startats; använd `RelativePathString` vid behov istället för att gissa typer.

## Git (solo dev)
- Kör aldrig `git push` eller skapa PR automatiskt; utvecklaren granskar diff och pushar manuellt.
- Föreslå korta Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`).

## Tokensnålhet & svar
- Läs aldrig hela mappar, `node_modules/`, `build/` eller onödiga filer; använd riktad sökning och `offset`/`limit`.
- Återanvänd befintliga mönster/helpers och ändra endast berörda rader/funktioner.
- Parallellisera oberoende läsningar.
- Svara kort med ändrade filer och verifieringsresultat — ingen koddump och ingen PR-mall.