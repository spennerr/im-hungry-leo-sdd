# I'm Hungry – Vidareutveckling med Spec-Driven Development (SDD)

**Namn:** Leo Spenner
**Repo/demo:** https://github.com/bnl-studios/im-hungry-leo-sdd

## Om projektet
Projektet är en vidareutveckling av mobilappen **I'm Hungry**, en Expo/React Native-applikation med en Supabase Edge Function som genererar recept utifrån användarens befintliga skafferi och preferenser. Arbetet genomförs i en utvecklingsmiljö uppbyggd kring **Spec-Driven Development (SDD)**, där låsta tekniska specifikationer, delade typkontrakt och automatiserade tester styr AI-agenter vid implementation av nya funktioner.

Lösningen adresserar problemet med matsvinn och beslutsångest i vardagen genom att låta hemmakockar utgå från råvaror de redan har hemma. Samtidigt löser det AI-drivna arbetssättet problemet med oförutsägbar kodgenerering genom att göra specifikationer och datakontrakt till projektets primära sanningskälla (*source of truth*).

### Nuvarande appstatus (2026-12-18)
- **Navigering:** Fyra flikar – `Home | Bob | Ingredients | Saved` (där `Bob` öppnar `/generate-recipe`).
- **Receptflöde:** Generering med receptpreferenser, valfria portioner (`servings`), `avoidTitles`, guidat matlagningsläge (`/cook`) och explicit lokal lagring till `saved_recipes`.
- **Lagring:** Lokal SQLite via Drizzle ORM med migrering `0002_slim_nico_minoru.sql` (`saved_recipes` med deduplicering och constraints). Lagerinventariet läses read-only vid receptgenerering – automatisk avräkning är inte implementerad ännu.
- **Verifiering:** 10 Vitest-testfiler / 82 passerade tester samt `npx expo lint` och `npx tsc --noEmit`.

## Avgränsning
### Krav för godkänd/klar lösning (Must Have)
- [x] Etablera en komplett SDD-arbetsmiljö i repot med en fast specifikationsmall (`docs/specs/TEMPLATE.md`) och uppdaterade styrinstruktioner i `AGENTS.md`.
- [x] Implementera sparade recept i lokal SQLite-databas utifrån en godkänd specifikation *(Spec 001)*.
- [ ] Implementera automatisk avräkning av ingredienser efter avslutat matlagningsläge utifrån en godkänd specifikation.
- [x] Samtliga nya funktioner följer projektets befintliga arkitektur (`shared/recipe-contract.ts`, Drizzle ORM/SQLite och Supabase Edge Functions).

### Bra att ha om tiden räcker (Should/Could Have)
- Flerspråksstöd i gränssnittet.
- Mörkt läge (*dark mode*).
- Inköpslista för saknade ingredienser eller utökad filtrering på allergener.
- Automatiserad CI-kontroll som validerar att specifikationer och kontrakt är synkroniserade.

### Utanför projektets ramar (Out of Scope)
- Molnsynkronisering och användarkonton/inloggning (appen förblir offline-first med lokal SQLite för användardata).
- Större visuell omdesign av befintligt designsystem och maskoten *Bob le Chef*.
- Stöd för streckkodsskanning eller bildigenkänning av kvitton/kylskåp.

### Testning och verifiering
- **Automatiserade enhets- och integrationstester:** Körs lokalt och i GitHub Actions CI via `vitest` för mobilappens affärslogik, kontrakt och databaslager (senast verifierat: **10 testfiler / 82 tester**) samt `deno test` för Edge-funktionen (`supabase/functions/generate-recipe/**`). Supabase-kontroller verifieras dessutom separat via Supabase Preview.
- **Statisk analys och typkontroll:** Verifieras löpande via `npx tsc --noEmit` och `npx expo lint` (ESLint).
- **Acceptanstester:** Varje specifikation i `docs/specs/` innehåller konkreta *Given/When/Then*-scenarier som verifieras genom automatiserade tester och manuell genomgång i Expo.

## Planering och arbetssätt
### Delmål och tidplan
- **Delmål 1 (Vecka [X]):** Rigga SDD-miljön (`docs/specs/TEMPLATE.md`, uppdatera `AGENTS.md`) samt färdigställa och godkänna projektplanen. *(Klart)*
- **Delmål 2 (Vecka [X]):** Skriva specifikation och implementera sparade recept och centrerad navigering (*Spec 001*) via SDD-loopen (Spec -> Kontrakt/Schema -> Affärslogik/Tester -> UI). *(Klart)*
- **Delmål 3 (Vecka [X]):** Skriva specifikation och implementera automatisk avräkning av ingredienser efter avslutat matlagningsläge via SDD-loopen. *(Kommande)*
- **Delmål 4 (Vecka [X]):** Sluttestning, uppdatering av `docs/beslutslogg.md`, färdigställande av dokumentation och reflektion. *(Kommande)*

### Arbetsmetod
Arbetet bedrivs iterativt enligt **Spec-Driven Development (SDD)** kombinerat med ett Kanban-flöde (*Draft -> Spec Approved -> In Progress -> Review -> Done*):
1. **Specifikation:** Varje ändring definieras först i en Markdown-specifikation under `docs/specs/` med mål, *Out of Scope*, datamodell, API-kontrakt och acceptanskriterier.
2. **Contract & Schema First:** Ändringar i datatyper och tabeller låses först i `shared/recipe-contract.ts` och `mobile/src/db/schema.ts`.
3. **Atomär implementation:** AI-agenten implementerar en avgränsad deluppgift (task) i taget.
4. **Verifiering och diff-granskning:** Efter varje steg körs automatiska tester och git-diffen granskas manuellt innan nästa steg påbörjas och committas.

Metoden passar projektet väl eftersom kodbasen redan har strikt TypeScript-typning, separerad affärslogik och delade kontrakt mellan klient och server.

### AI-verktyg och användningsområden
- **Kodassistent / AI-agent (OpenCode):** Används för att ta fram utkast till specifikationer, generera Drizzle-migreringar, skriva affärslogik, uppdatera React Native-vyer samt generera Vitest- och Deno-tester utifrån låsta specifikationer. Alla diffar granskas och committas manuellt.
- **LLM som språkstöd och bollplank:** Används för att granska specifikationer efter tvetydigheter och edge cases innan implementationen startar.

## Teknik och arkitektur
### Teknikstack
- **Frontend / Mobilapp:** React Native med Expo och Expo Router (TypeScript) för plattformsoberoende utveckling och tydlig filbaserad routing.
- **Lokal lagring:** Expo SQLite med Drizzle ORM för typsäker lokal lagring av skafferi (`inventory_items`) och sparade recept (`saved_recipes`) utan krav på nätverksuppkoppling.
- **Backend & AI-integration:** Supabase Edge Functions (Deno/TypeScript) som exponerar `generate-recipe` och hanterar anrop och validering mot extern LLM-leverantör.
- **Delade kontrakt & Test:** Gemensamt TypeScript-kontrakt i `shared/recipe-contract.ts`, `vitest` för mobilappen och `deno test` för backend.

### Systemöversikt
```text
+-----------------------------------+       HTTPS / JSON        +-----------------------------------+
|        Expo Mobile App            |  (shared/recipe-contract) |     Supabase Edge Function        |
|  - Home | Bob | Ingredients | Saved | ----------------------> |  - generate-recipe (Deno)         |
|  - /generate-recipe & /cook       | <------------------------ |  - Prompt & Response Validation   |
|  - SQLite (inventory / saved)     |                           +-----------------------------------+
+-----------------------------------+                                             |
                                                                                  v
                                                                +-----------------------------------+
                                                                |         External LLM API          |
                                                                +-----------------------------------+
```

### Utmaningar och lösningar
*(Fylls i under arbetets gång – dokumentera de svåraste tekniska delarna, t.ex. synkronisering av databasmigreringar eller begränsning av AI-agentens kontextfönster och tokenbudget, och hur du löste dem.)*

## Kom igång
### Förutsättningar
- Node.js (LTS) och npm
- Expo CLI / Expo Go (på fysisk enhet eller simulator)
- Deno 2 (för lokal körning och testning av Supabase Edge Functions)

### Installation och start
1. Klona repot och gå in i projektmappen:
   ```bash
   git clone [https://github.com/bnl-studios/im-hungry-leo-sdd.git](https://github.com/bnl-studios/im-hungry-leo-sdd.git)
   cd im-hungry-leo-sdd
   ```
2. Installera beroenden för mobilappen och konfigurera miljövariabler:
   ```bash
   cd mobile
   npm install
   cp .env.example .env
   ```
   *(På PowerShell: `Copy-Item .env.example .env`)*
3. Starta Expo-utvecklingsservern:
   ```bash
   npx expo start
   ```
4. Kör kontroller och tester för att verifiera miljön:
   ```bash
   # I mobile/
   npx expo lint
   npx tsc --noEmit
   npm test

   # Från projektets rot (kräver Deno 2)
   deno test --allow-env=RECIPE_LOCAL_DEMO,DENO_DEPLOYMENT_ID supabase/functions/generate-recipe
   ```

## Resultat
*(Fylls i vid projektets slut)*
- **Vad blev klart jämfört med avgränsningen:** ...
- **Vad blev inte klart och varför:** ...

## Reflektion
*(Fylls i vid projektets slut)*
- **Vad gick bra och vad gick mindre bra:** ...
- **Vad skulle du göra annorlunda nästa gång:** ...
- **Konkreta exempel (händelse, orsak, lärdom):** ...

## Källor
- Projektets dokumentation i `docs/` (`architecture.md`, `database-schema.md`, `database-schema.dbml`, `ai-integration.md`, `ui-ux-design.md`, `definition-of-done.md`, `git-workflow.md`, `beslutslogg.md`, `specs/`)
- Expo Documentation: https://docs.expo.dev/
- Drizzle ORM Documentation: https://orm.drizzle.team/
- Supabase Edge Functions Documentation: https://supabase.com/docs/guides/functions

## Logg
| Datum | Vad jag gjorde | Problem eller beslut |
| --- | --- | --- |
| 2026-12-14 | Skapade projektplan och lade upp struktur för SDD-baserad vidareutveckling. | Beslutade att styra all nyutveckling via `docs/specs/` och `shared/recipe-contract.ts`. |
| 2026-12-18 | Synkade dokumentationen med nuvarande appstatus (Spec 001 `saved_recipes`, 4-flikslayout, `/cook`, CI och 10 testfiler / 82 tester) samt tog fram underlag för avstämning mot GitHub Project-boarden. | Lägger till en separat rad med datum för när Spec 001 slutfördes vid behov; `docs/USER_STORIES.md` uppdateras först efter att GitHub-boarden justerats. |