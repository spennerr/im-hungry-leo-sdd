# Reflektion – Spec 001: Saved Recipes (Sparade recept)

- **Datum:** 2026-12-17
- **Kopplad spec:** `docs/specs/001-saved-recipes.md`
- **Status:** Förarbete / spec-granskning (före implementation)
- **Berörda områden:** `mobile/` (`shared/` och `supabase/` lämnas orörda)

## 1. Varför just den här funktionen som Spec 001?
Idag lagras genererade recept bara temporärt i minnet via `RecipeProvider` (`mobile/src/features/recipes/recipe-context.tsx`). Så fort appen stängs eller ett nytt recept genereras försvinner det gamla.

Med `saved_recipes` får appen ett tydligt användarvärde direkt, samtidigt som risken mot befintliga data är låg eftersom vi bara lägger till en ny SQLite-tabell utan att ändra rader i `inventory_items`. Det gör den lämplig för att öva hela SDD-flödet (*Spec → Schema & migrering → Domänlogik & tester → UI*) innan vi tar oss an ingrediensavräkning i Spec 002.

### Användarflöde efter implementation
1. Användaren genererar ett recept i `/recipe` och trycker **Save recipe** (knappen växlar till **Saved**).
2. En ny flik **Saved** läggs till längst till höger i bottenmenyn: `Home | Ingredients | Bob | Saved`.
3. Under **Saved** listas sparade recept nyast först från lokal SQLite-databas (fungerar offline).
4. Öppnas ett sparat recept laddas det i befintliga `/recipe` så **Let's make this!** och matlagningsläget (`/cook`) fungerar utan duplicerad vy, men **Give me another suggestion** döljs.
5. Användaren kan radera ett sparat recept efter en bekräftelsedialog.

## 2. Så styr specens sektioner AI-agenten (SDD i praktiken)

| Sektion (`TEMPLATE.md`) | Vad vi låste i Spec 001 | Varför det är viktigt i SDD |
| --- | --- | --- |
| **1. Mål** | Spara recept lokalt i SQLite så de överlever omstart och fungerar offline. | Ger agenten rätt riktning utan att blanda in onödiga tekniska detaljer för tidigt. |
| **2. Scope (In / Out)** | *In:* ny tabell, spara/ta bort, ny vy, 4-flikars `FreshTabBar`, pose `"saved"` i `Bob.tsx`. *Out:* ingen ändring i `shared/` eller `supabase/`, ingen sök/taggar/redigering, ingen ingrediensavräkning, ingen dark mode. | **Out of Scope** är det främsta skyddet mot *scope creep* – det hindrar AI-agenten från att bygga extra funktioner ingen bad om. |
| **3. Datamodell & Kontrakt** | Tabell `saved_recipes` via Drizzle + `npx drizzle-kit generate`, uppdaterad `docs/database-schema.dbml`, sparade ingrediensnamn i JSON och unik `dedup_key`. | Gör datamodellen till en låst sanningskälla innan en enda rad applikationskod skrivs. |
| **4. Edge cases & Felhantering** | Dubbeltryck på spara, korrupt JSON, raderat/ändrat skafferi, tomt läge samt skillnaden mellan webb och mobil vid bekräftelsedialog. | Fångar felscenarier på ritbordet istället för att upptäcka krascher sent i manuell testning. |
| **5. Acceptanskriterier** | Konkreta `Given / When / Then`-scenarier + krav på grön `npx expo lint`, `npx tsc --noEmit` och `npx vitest run`. | Gör "klart" objektivt mätbart och direkt översättbart till automatiserade tester. |
| **6. Tasks (en i taget)** | Uppdelat i **Task 1** (schema + migrering + DB-test) → **Task 2** (mappning + repository + Vitest) → **Task 3** (UI, `RecipeProvider`-flagga & `FreshTabBar`). | Små, isolerade diffar gör det lätt att granska och stoppa fel tidigt innan nästa lager byggs. |

## 3. Viktiga arkitekturbeslut och motiveringar
- **Spara ingrediensnamn som snapshot i `ingredients_json`:** I dagens kodbas innehåller ett recept bara ingrediens-ID:n, medan namnen slås upp mot genereringens snapshot (`view-model.ts`). Om vi bara sparat ID:n hade sparade recept gått sönder så fort användaren ändrar eller tar bort råvaror i skafferiet.
- **Unik `dedup_key` för dubblettskydd:** En deterministisk nyckel utifrån normaliserad titel, tid, portioner och sorterade ingredienser gör sparning idempotent (t.ex. vid dubbeltryck) direkt i databasskiktet.
- **Navigation – Alt C (`Home | Ingredients | Bob | Saved`):** Istället för att gömma *Saved* bakom en länk på startsidan lades den till höger om Bob i `FreshTabBar.tsx`. Det gör fliken lättåtkomlig och förbereder navigeringen för kommande knappar i projektet.
- **Återanvändning av befintliga mönster:** Bekräftelse vid radering följer samma plattformshantering som `IngredientsScreen.tsx` (`window.confirm` på webb, `Alert.alert` på mobil), och befintlig illustration `mobile/assets/bob-le-chef/scenarios/saved.svg` återanvänds som pose `"saved"` i `Bob.tsx`.

## 4. Tvetydigheter och edge cases fångade före kod
- **Öppen fråga att låsa innan `Status: Approved`:** `RecipeProvider` behöver veta om visat recept är genererat eller sparat (t.ex. `source: "generated" | "saved"`). En viktig detalj att spika före kodning är om **Give me another suggestion** ska döljas *bara* när receptet öppnas från **Saved**-fliken, eller även direkt i samma sekund som användaren trycker **Save recipe**.
- **Korrupt JSON i SQLite:** Deserialisering måste validera JSON-strukturen innan receptet visas så att en ogiltig rad inte kraschar listan.
- **Schema- och namnkonflikt i befintlig dokumentation:** `AGENTS.md` och `docs/specs/TEMPLATE.md` refererar till `docs/databasschema.dbml`, medan filen i repot heter `docs/database-schema.dbml`. Bra att notera så agenten uppdaterar rätt fil.

## 5. Lärdomar från förarbetet
- Att skriva specen först tvingade fram konkreta beslut om **dataintegritet** (snapshot av ingrediensnamn) och **navigationsstruktur** (Alt C i `FreshTabBar.tsx`) som annars hade riskerat att AI-agenten gissat själv.
- Små gränssnittsdetaljer som *när* en knapp döljs märks tydligt först när man går igenom flödet steg för steg. I SDD är det en styrka att stanna upp och reda ut dem innan implementationen börjar.

## 6. Efter implementation *(fylls i när Task 1–3 är klara)*
- **Stämde specen med verkligheten, eller behövde något justeras?**
  - *[Fyll i efter Task 1–3]*
- **Fick AI-agenten några felantaganden trots specen? Vad hände och hur löstes det?**
  - *[Fyll i efter Task 1–3]*
- **Konkreta verifieringsresultat (tester/lint/typecheck/manuell test):**
  - *[Fyll i t.ex. antal Vitest-filer/tester efter PR]*