# I'm Hungry! — Prioritised Product Backlog

> **Product goal:** Help home cooks answer *“What can I make with what I already have?”* quickly and reliably.
> **Source:** [ImHungry GitHub Project](https://github.com/orgs/BnL-Studios/projects/1)
> **Synced:** 2026-12-18

This file mirrors the GitHub Project backlog and includes status, priority, size and acceptance criteria.

## Board summary

| GitHub Project status | All items |
|:--|--:|
| Done | 54 |
| Product Backlog | 98 |

| Product Backlog composition | Items |
|:--|--:|
| User stories | 82 |
| Engineering, discovery and release work items | 16 |
| **Total Product Backlog** | **98** |

This document includes all 98 Product Backlog items: 82 user stories and 16 non-story work items. It also includes 16 completed user stories for context.

| User story status | Stories |
|:--|--:|
| Done | 16 |
| Product Backlog | 82 |

---

## Other Product Backlog work items (16)

These engineering, discovery and release tasks are separate from the user stories. Their descriptions and acceptance criteria are copied from the linked GitHub issues.

### Backlog order 07 · Require authenticated access to recipe generation

**Must · M · Product Backlog · [Issue #138](https://github.com/BnL-Studios/im-hungry/issues/138)**

## Task

Protect the public MVP `generate-recipe` endpoint so unauthorised callers cannot consume the AI provider quota or access account-specific functionality.

## Acceptance criteria

- [ ] The server validates the caller's session/token before calling Gemini and rejects missing, expired or invalid credentials.
- [ ] The mobile app sends the current user's authenticated session; the endpoint does not trust a client-supplied user ID.
- [ ] Unauthorised requests return a useful error and never reach the provider; expired sessions are handled clearly in the app.
- [ ] Automated tests cover accepted and rejected requests, including attempts to impersonate another user.
- [ ] Deployment configuration and documentation describe the authenticated endpoint; existing user data remains isolated.

## Notes

Engineering · Security and reliability.
Depends on #32, #33 and #34. Rate limiting is split into #175; both are required before public release. Related to #128.

MoSCoW: Must · Size: M · Order: 07 (proposed; Projects sync pending).

---

### Backlog order 08 · Add server-side rate limits to recipe generation

**Must · M · Product Backlog · [Issue #175](https://github.com/BnL-Studios/im-hungry/issues/175)**

## Task

Protect the AI provider quota and service availability by enforcing server-side per-user and global generation limits.

## Acceptance criteria

- [ ] Authenticated users are subject to configured per-user limits and an overall service limit; counters work across concurrent requests/instances.
- [ ] Excess requests return HTTP 429 before calling the provider, with a useful retry indication where possible.
- [ ] The mobile app handles 429 without automatically retrying in a loop; inventory remains unchanged.
- [ ] Tests cover threshold boundaries, concurrent requests and provider calls being skipped for rejected requests.
- [ ] Limits and operational monitoring are documented; no secrets are exposed.

## Notes

Engineering · Security and reliability.
Split from #138; depends on authenticated request identity in #138.

MoSCoW: Must · Size: M · Order: 08 (proposed; Projects sync pending).

---

### Backlog order 55 · Build a reusable cooking illustration catalogue

**Could · L · Product Backlog · [Issue #176](https://github.com/BnL-Studios/im-hungry/issues/176)**

## Task

Prepare the reusable visual assets required by #157, following the established app design direction.

## Acceptance criteria

- [ ] A catalogue covers common cooking actions, techniques, equipment and utensils, including chopping, whisking, folding, frying and draining.
- [ ] Every illustration has a unique stable ID, a short unambiguous description and a local asset reference.
- [ ] The machine-readable catalogue exposes IDs and descriptions without sending image files to the AI.
- [ ] Assets are appropriately licensed for commercial use and have consistent visual style; IDs and file references are validated.
- [ ] The catalogue can grow without breaking existing recipes that reference older IDs.

## Notes

Engineering / design · Cooking and stock deduction.
Supports #157; build the catalogue before integrating AI selection. Start with a manageable set of common actions and extend iteratively.

MoSCoW: Could · Size: L · Order: 55 (proposed; Projects sync pending).

---

### Backlog order 63 · Define how Bob should personalise recipe responses

**Could · S · Product Backlog · [Issue #134](https://github.com/BnL-Studios/im-hungry/issues/134)**

## Discovery task

The original issue was titled ‘Personal AI response’ without further detail. Clarify what personalisation should mean before implementing it or allocating a user-story ID.

## Acceptance criteria

- [ ] Agree whether personalisation refers to Bob's tone, recipe recommendations, saved preferences, conversation context, or a combination.
- [ ] Identify what is already covered by ingredient exclusions (#46), dietary patterns (#72), dish exclusions (#70), ratings (#76), custom cravings (#71) and language (#148).
- [ ] Decide what user data is needed, how it is controlled, and whether it is optional.
- [ ] Create or refine specific, testable user stories only for agreed outcomes not already covered by existing issues.

## Notes

Product discovery · Food preferences. No new behaviour or chat feature is assumed.

MoSCoW: Could · Size: S · Order: 63 (proposed; Projects sync pending).

---

### Backlog order 72 · Run CI checks conditionally based on changed files

**Could · M · Product Backlog · [Issue #102](https://github.com/BnL-Studios/im-hungry/issues/102)**

## Task

Reduce redundant CI work without allowing affected code or required checks to go untested.

## Acceptance criteria

- [ ] The workflow determines which mobile, Edge Function, shared-contract or CI configuration files changed.
- [ ] Relevant lint, typecheck, test and Edge Function checks run; shared dependencies and workflow changes trigger all affected checks.
- [ ] Required branch-protection checks report a valid result even when a job is intentionally skipped; changes cannot bypass checks through incomplete path matching.
- [ ] PRs and pushes to main are verified with representative frontend-only, backend-only, shared and documentation-only changes.

## Notes

Engineering · CI and quality. Existing mobile checks are already configured in `.github/workflows/ci.yml` (#103).

MoSCoW: Could · Size: M · Order: 72 (proposed; Projects sync pending).

---

### Backlog order 85 · Freeze the backend API contract and independent development fixtures

**Must · M · Product Backlog · [Issue #178](https://github.com/BnL-Studios/im-hungry/issues/178)**

## Task

Before 15 January: backend/AI track. Coordinate once with Leo, then let both tracks work independently.

## Acceptance criteria

- [ ] Document versioned recipe, account/session and inventory/saved-recipe interfaces, errors and compatibility with `shared/recipe-contract.ts`.
- [ ] Provide mock responses and contract tests including no-feasible-recipe, timeout and auth failures.
- [ ] Agree which data lives locally, which is server-owned and how IDs and migrations work; avoid breaking existing clients.

## Notes

First public release planning · Backend / AI.

MoSCoW: Must · Size: M · Order: 85 (roadmap addition).

---

### Backlog order 86 · Select Bob's base model and prepare a commercially usable evaluation dataset

**Must · M · Product Backlog · [Issue #179](https://github.com/BnL-Studios/im-hungry/issues/179)**

## Task

Before 15 January: AI research and data preparation. Supports #147 and #146.

## Acceptance criteria

- [ ] Record model and dataset provenance, commercial-use terms and restrictions; exclude unverified or personal training data.
- [ ] Establish a reproducible Gemini/current-model baseline and a separate held-out evaluation set covering realistic meals, sparse stock, preferences, language and food-safety failures.
- [ ] Estimate hardware, inference cost and latency; document selection criteria and a small training dataset.

## Notes

First public release planning · Backend / AI.

MoSCoW: Must · Size: M · Order: 86 (roadmap addition).

---

### Backlog order 87 · Train and evaluate the first specialised Bob model candidate

**Must · L · Product Backlog · [Issue #180](https://github.com/BnL-Studios/im-hungry/issues/180)**

## Task

Before 15 January: bounded proof of concept, not a production-ready model. Depends on model/data selection.

## Acceptance criteria

- [ ] Run a reproducible fine-tuning experiment on a commercially suitable base model, using approved data and recorded parameters.
- [ ] Save versioned weights/adapters, training/evaluation results and a model card; compare with the baseline on held-out examples.
- [ ] Demonstrate structured recipe generation and report failure modes, cost and next experiments; no claim of release readiness unless independently validated.

## Notes

First public release planning · Backend / AI.

MoSCoW: Must · Size: L · Order: 87 (roadmap addition).

---

### Backlog order 88 · Build the independent backend foundation and staging deployment

**Must · M · Product Backlog · [Issue #181](https://github.com/BnL-Studios/im-hungry/issues/181)**

## Task

Before 15 January: a minimal deployable skeleton only; production auth, database migrations, inference hosting and data migration are joint-phase work.

## Acceptance criteria

- [ ] Establish backend service structure, configuration, CI, staging deployment and health checks with secrets kept server-side.
- [ ] Document database/auth integration and migration approach; configure isolated development test data, not production migrations. Retain SQLite and the existing gateway until migration is validated.
- [ ] Expose contract-compatible mock/stub routes so frontend integration can begin; document local setup, architecture and deployment.

## Notes

First public release planning · Backend / AI.

MoSCoW: Must · Size: M · Order: 88 (roadmap addition).

---

### Backlog order 89 · Prepare frontend account and saved-recipe flows against the shared contract

**Must · M · Product Backlog · [Issue #182](https://github.com/BnL-Studios/im-hungry/issues/182)**

## Task

Before 15 January: frontend-only work with mock data; integrated user stories #32–#35 and #40–#42 remain open.

## Acceptance criteria

- [ ] Build or prepare reusable registration/sign-in/session and saved-recipe UI states using a mock service adapter and the agreed contract.
- [ ] Cover loading, empty, validation and error states; avoid real credentials or production dependencies in mocks.
- [ ] Verify on a supported device and hand over integration points, known gaps and tests on 15 January.

## Notes

First public release planning · Frontend.

MoSCoW: Must · Size: M · Order: 89 (roadmap addition).

---

### Backlog order 90 · Integrate Bob inference into the backend with model versioning and rollback

**Must · L · Product Backlog · [Issue #183](https://github.com/BnL-Studios/im-hungry/issues/183)**

## Task

Joint phase after 15 January; depends on the model candidate and backend foundation.

## Acceptance criteria

- [ ] Serve the candidate behind the backend provider interface, validate structured output and enforce timeouts and bounded requests.
- [ ] Measure inference latency, throughput, memory and per-request cost on representative hardware; support model version selection and rollback.
- [ ] Preserve the recipe API and keep any fallback separately approved, licensed and observable; do not silently substitute models.

## Notes

First public release planning · Joint development.

MoSCoW: Must · Size: L · Order: 90 (roadmap addition).

---

### Backlog order 91 · Validate Bob for production recipe quality, safety and operating cost

**Must · L · Product Backlog · [Issue #184](https://github.com/BnL-Studios/im-hungry/issues/184)**

## Task

Joint release gate; complements #146 and #147, not a replacement for their user-facing criteria.

## Acceptance criteria

- [ ] Run the held-out evaluation against the current baseline and candidate; agree measurable acceptance thresholds before reviewing final results.
- [ ] Require deterministic output validation, inventory constraints, food-safety checks, refusal/error handling and language regression tests.
- [ ] Load-test representative concurrency, document hosting costs, model/data licence review and limitations; approve or reject candidate deployment explicitly.

## Notes

First public release planning · Joint development.

MoSCoW: Must · Size: L · Order: 91 (roadmap addition).

---

### Backlog order 92 · Integrate mobile and backend data safely with migration and rollback

**Must · L · Product Backlog · [Issue #185](https://github.com/BnL-Studios/im-hungry/issues/185)**

## Task

Joint phase; supports #32–#35, #53 and recipe integration. Do not remove the working local inventory until migration is tested.

## Acceptance criteria

- [ ] Verify end-to-end account isolation, API contracts, local-to-server migration and conflict/error handling without silent data loss.
- [ ] Test upgrade from existing SQLite installations, offline behaviour and rollback; keep backups or a recoverable migration strategy.
- [ ] Verify supported device builds against staging and record the integration handover.

## Notes

First public release planning · Joint development.

MoSCoW: Must · Size: L · Order: 92 (roadmap addition).

---

### Backlog order 93 · Prepare production security, privacy, monitoring and recovery

**Must · L · Product Backlog · [Issue #186](https://github.com/BnL-Studios/im-hungry/issues/186)**

## Task

Joint release gate; complements #138, #175 and #52.

## Acceptance criteria

- [ ] Configure production secrets, least privilege, secure transport, database isolation and dependency/security checks.
- [ ] Establish monitoring for errors, cost, rate limits and uptime; test backups, restoration, alerts and rollback.
- [ ] Document data retention/deletion, privacy disclosures, consent where needed, support contact and incident response; verify third-party/model terms.

## Notes

First public release planning · Joint development.

MoSCoW: Must · Size: L · Order: 93 (roadmap addition).

---

### Backlog order 94 · Run closed beta and resolve release-blocking defects

**Must · L · Product Backlog · [Issue #187](https://github.com/BnL-Studios/im-hungry/issues/187)**

## Task

Joint phase. TestFlight and/or Android internal/closed testing as appropriate to the chosen launch platforms.

## Acceptance criteria

- [ ] Build a signed staging/release candidate; test inventory, Bob, accounts and cooking flows; test saved recipes only if enabled in the launch scope on supported devices.
- [ ] Recruit a small representative tester group; record feedback, crash/error rates and reproducible defects.
- [ ] Fix release blockers, rerun regression/security checks and record a go/no-go decision. Defer nonessential scope rather than skipping quality gates.

## Notes

First public release planning · Joint development.

MoSCoW: Must · Size: L · Order: 94 (roadmap addition).

---

### Backlog order 95 · Prepare store submission and publish the first public version

**Must · M · Product Backlog · [Issue #188](https://github.com/BnL-Studios/im-hungry/issues/188)**

## Task

Joint phase. Target 29 March–11 April 2027, aiming for a late-March public release if ready, conditional on the release gates and store review.

## Acceptance criteria

- [ ] Prepare app metadata, screenshots, support and privacy URLs, disclosures, age/content rating and signing/release configuration for chosen platform(s).
- [ ] Confirm model/data commercial-use terms, account deletion, production monitoring, support and rollback readiness; complete any required store testing/review steps.
- [ ] Submit the approved build; publish only after approval and release gates, then monitor and triage launch feedback. Do not promise a fixed approval date.

## Notes

First public release planning · Joint development.

MoSCoW: Must · Size: M · Order: 95 (roadmap addition).

---

## Must Have — MVP


<a id="us-02"></a>

### 01 · US-02 — Add an ingredient

**Must · M · Done · [Issue #20](https://github.com/BnL-Studios/im-hungry/issues/20)**

## Story

**As** a home cook  
**I want** to record an ingredient with the quantity I have  
**so that** it can be considered for recipes.

## Acceptance criteria

- [ ] I can enter an ingredient name, a quantity greater than zero, and a supported unit (g, ml or pcs).
- [ ] Saving a valid ingredient makes its name, quantity and unit appear in my inventory without reopening the app.
- [ ] If the name is blank or the quantity is zero, negative or not a number, I see a helpful error and nothing is added.
- [ ] After closing and reopening the app, the ingredient still has the quantity and unit I saved.

## Notes

Source: `docs/USER_STORIES.md` · US-02 · Inventory.
MoSCoW, size and backlog order are maintained on GitHub Projects.

---

<a id="us-79"></a>

### 01 · US-79 — Get an honest response when my ingredients cannot make a meal

**Must · M · Product Backlog · [Issue #146](https://github.com/BnL-Studios/im-hungry/issues/146)**

## Story

**As** a home cook  
**I want** to be told when no realistic recipe can be made from my available ingredients  
**so that** I am not given a forced or impractical suggestion.

## Acceptance criteria

- [ ] Sparse, incompatible or insufficient inventory produces a structured no-feasible-recipe outcome rather than a fabricated dish.
- [ ] The app distinguishes no feasible recipe from provider failure and offers a useful next action.
- [ ] Strict inventory mode never invents stock; flexible mode is an explicit opt-in (#63) and discloses missing ingredients.
- [ ] Regression tests cover empty, insufficient and impractical inventories; no request changes stock.

## Notes

US-79 · Recipe discovery.

Regression of completed MVP stories #22 and #24; retain their history. Related to #147.

MoSCoW: Must · Size: M · Order: 01 (proposed; Projects sync pending).

---

<a id="us-01"></a>

### 02 · US-01 — View my inventory

**Must · M · Done · [Issue #21](https://github.com/BnL-Studios/im-hungry/issues/21)**

## Story

**As** a home cook  
**I want** to see the ingredients and amounts I have at home  
**so that** I can understand what the app can cook with.

## Acceptance criteria

- [ ] When I open inventory, I can see each saved ingredient's name, quantity and unit.
- [ ] When no ingredients exist, I see a clear empty-state message and a way to add my first item.
- [ ] After I add or change an ingredient, the list reflects the saved value.
- [ ] Closing and reopening the app shows the same saved inventory.

## Notes

Source: `docs/USER_STORIES.md` · US-01 · Inventory.
MoSCoW, size and backlog order are maintained on GitHub Projects.

---

<a id="us-78"></a>

### 02 · US-78 — Get realistic recipes from Bob

**Must · L · Product Backlog · [Issue #147](https://github.com/BnL-Studios/im-hungry/issues/147)**

## Story

**As** a home cook  
**I want** to receive practical recipes that reflect real cooking knowledge  
**so that** I can trust that a suggested dish is worth cooking.

## Acceptance criteria

- [ ] Recipes use sensible ingredient combinations, proportions, cooking methods, equipment and coherent steps.
- [ ] A representative evaluation set covers everyday, sparse and unusual inventories and preference combinations; reviewers record failures and compare changes with the current baseline.
- [ ] Recipe quality improvements preserve stock, serving and time constraints; use appropriately licensed culinary references if external material is introduced.
- [ ] Unrealistic suggestions are rejected or revised rather than presented as suitable.

## Notes

US-78 · Recipe discovery.

Quality regression after #22/#23. Keep infeasible-input handling in #146; do not assume a particular model or retrieval architecture.

MoSCoW: Must · Size: L · Order: 02 (proposed; Projects sync pending).

---

<a id="us-17"></a>

### 03 · US-17 — Create my own account

**Must · L · Product Backlog · [Issue #32](https://github.com/BnL-Studios/im-hungry/issues/32)**

## Story

**As** a new home cook  
**I want** to register a personal account  
**so that** my data is kept separately from other people’s.

## Acceptance criteria

- [ ] As a new cook, I can create an account by providing the required registration details.
- [ ] Missing or invalid registration details show useful feedback before the account is created.
- [ ] After successful registration, I can access a personal inventory that is separate from other users' data.
- [ ] Trying to register with credentials already in use produces a safe, actionable response.

## Notes

Source: `docs/USER_STORIES.md` · US-17 · Accounts and dashboard.

MoSCoW: Must · Size: L · Order: 03 (proposed; Projects sync pending).

---

<a id="us-05"></a>

### 03 · US-05 — Get a basic AI recipe from my inventory

**Must · L · Done · [Issue #22](https://github.com/BnL-Studios/im-hungry/issues/22)**

## Story

**As** a home cook  
**I want** a real AI-generated meal idea based on my recorded ingredients  
**so that** I can find something feasible to cook without buying more food.

## Acceptance criteria

- [ ] When I have supported ingredients in inventory, I can request one AI-generated meal idea without retyping my stock.
- [ ] The result is generated from my recorded ingredients and includes a recipe title and ingredient amounts.
- [ ] A recipe that requires an ingredient I do not have, or more than I have, is not presented as cookable from my inventory.
- [ ] Requesting a recipe does not add, remove or consume any inventory items.
- [ ] If the app cannot produce a recipe within my available amounts, I am told rather than shown an invented feasible result.

## Notes

Source: `docs/USER_STORIES.md` · US-05 · Recipe discovery.
MoSCoW, size and backlog order are maintained on GitHub Projects.

---

<a id="us-68"></a>

### 04 · US-68 — Read a complete recipe in the app

**Must · S · Done · [Issue #23](https://github.com/BnL-Studios/im-hungry/issues/23)**

## Story

**As** a home cook  
**I want** to read a recipe’s quantities, estimated time and ordered cooking steps  
**so that** I can prepare the suggested meal.

## Acceptance criteria

- [ ] A suggested recipe shows a title and a readable list of the ingredient quantities required.
- [ ] I can follow clearly ordered cooking instructions within the mobile app.
- [ ] An estimated cooking time is displayed when one is available; an unknown value is not made up.
- [ ] A recipe missing essential cooking information is not presented as a complete, ready-to-cook recipe.

## Notes

Source: `docs/USER_STORIES.md` · US-68 · Recipe discovery.
MoSCoW, size and backlog order are maintained on GitHub Projects.

---

<a id="us-18"></a>

### 04 · US-18 — Sign in

**Must · L · Product Backlog · [Issue #33](https://github.com/BnL-Studios/im-hungry/issues/33)**

## Story

**As** a registered home cook  
**I want** to sign in to my account  
**so that** I can access my own inventory and recipes.

## Acceptance criteria

- [ ] With valid account credentials, I can sign in and access my own inventory.
- [ ] Incorrect credentials do not sign me in and give a helpful error that does not disclose private account details.
- [ ] Signing in as one account never reveals ingredients or recipes belonging to another.
- [ ] After signing in, I can access the same saved items on a supported device.

## Notes

Source: `docs/USER_STORIES.md` · US-18 · Accounts and dashboard.

MoSCoW: Must · Size: L · Order: 04 (proposed; Projects sync pending).

---

<a id="us-19"></a>

### 05 · US-19 — Stay signed in on my phone

**Must · M · Product Backlog · [Issue #34](https://github.com/BnL-Studios/im-hungry/issues/34)**

## Story

**As** a registered home cook  
**I want** to remain signed in between app launches  
**so that** I can open my kitchen quickly.

## Acceptance criteria

- [ ] My valid authenticated session persists across app restarts.
- [ ] Expired or revoked sessions require authentication again.
- [ ] Signing out or revoking my session means the previously saved session does not silently sign me back in.

## Notes

Source: `docs/USER_STORIES.md` · US-19 · Accounts and dashboard.

MoSCoW: Must · Size: M · Order: 05 (proposed; Projects sync pending).

---

<a id="us-67"></a>

### 05 · US-67 — Understand when no valid recipe can be offered

**Must · M · Done · [Issue #24](https://github.com/BnL-Studios/im-hungry/issues/24)**

## Story

**As** a home cook  
**I want** a clear explanation when the app cannot generate a feasible recipe  
**so that** I do not mistakenly trust an unavailable ingredient or a failed request.

## Acceptance criteria

- [ ] If I request a recipe with an empty inventory, I see a message explaining that I need to add ingredients first.
- [ ] If the recipe service fails or takes too long, I see an understandable error and an option to try again.
- [ ] If no recipe meets the recorded ingredients and amounts, the app explains that no feasible suggestion was found.
- [ ] A rejected or failed recipe is not misleadingly labelled as cookable.
- [ ] After any failed request, my saved inventory remains unchanged.

## Notes

Source: `docs/USER_STORIES.md` · US-67 · Recipe discovery.
MoSCoW, size and backlog order are maintained on GitHub Projects.

---

<a id="us-20"></a>

### 06 · US-20 — Sign out

**Must · S · Product Backlog · [Issue #35](https://github.com/BnL-Studios/im-hungry/issues/35)**

## Story

**As** a registered home cook  
**I want** to sign out of my account  
**so that** another person using my device cannot access my profile.

## Acceptance criteria

- [ ] A sign-out action ends the local session and returns me to the signed-out view.
- [ ] Previously cached personal information is no longer accessible through the signed-out interface.
- [ ] Opening the app after signing out does not restore access to protected account data without signing in.

## Notes

Source: `docs/USER_STORIES.md` · US-20 · Accounts and dashboard.

MoSCoW: Must · Size: S · Order: 06 (proposed; Projects sync pending).

---

<a id="us-03"></a>

### 07 · US-03 — Correct an ingredient amount

**Must · M · Done · [Issue #26](https://github.com/BnL-Studios/im-hungry/issues/26)**

## Story

**As** a home cook  
**I want** to change an ingredient quantity  
**so that** recipes use the amount I actually have.

## Acceptance criteria

- [ ] I can open an existing inventory item and enter a replacement quantity greater than zero.
- [ ] The updated quantity appears in inventory after saving.
- [ ] An invalid or blank amount shows a useful error and keeps the previous saved amount.
- [ ] The corrected quantity remains after reopening the app and is considered for the next recipe request.

## Notes

Source: `docs/USER_STORIES.md` · US-03 · Inventory.
MoSCoW, size and backlog order are maintained on GitHub Projects.

---

<a id="us-04"></a>

### 08 · US-04 — Remove an ingredient

**Must · S · Done · [Issue #27](https://github.com/BnL-Studios/im-hungry/issues/27)**

## Story

**As** a home cook  
**I want** to remove an ingredient that I no longer have  
**so that** it is not used in new recipe suggestions.

## Acceptance criteria

- [ ] I can remove a selected ingredient from my inventory.
- [ ] The removed ingredient no longer appears in my inventory list.
- [ ] The removal remains in effect after I close and reopen the app.
- [ ] Subsequent recipe requests do not treat the deleted ingredient as available.

## Notes

Source: `docs/USER_STORIES.md` · US-04 · Inventory.
MoSCoW, size and backlog order are maintained on GitHub Projects.

---

<a id="us-21"></a>

### 09 · US-21 — Reset a forgotten password

**Must · L · Product Backlog · [Issue #49](https://github.com/BnL-Studios/im-hungry/issues/49)**

## Story

**As** a registered home cook  
**I want** to recover access when I forget my password  
**so that** I can use my account again.

## Acceptance criteria

- [ ] I can request a secure recovery flow for my account.
- [ ] Resetting a password invalidates the reset token and does not reveal whether an email exists.
- [ ] An expired, previously used or invalid recovery link cannot change the account password.

## Notes

Source: `docs/USER_STORIES.md` · US-21 · Accounts and dashboard.

MoSCoW: Must · Size: L · Order: 09 (proposed; Projects sync pending).

---

<a id="us-29"></a>

### 10 · US-29 — Delete my account and personal data

**Must · L · Product Backlog · [Issue #52](https://github.com/BnL-Studios/im-hungry/issues/52)**

## Story

**As** a registered home cook  
**I want** to delete my account  
**so that** I can stop using the service without leaving my private kitchen data behind.

## Acceptance criteria

- [ ] The app provides a deliberate, confirmed account-deletion flow.
- [ ] After processing, the account can no longer sign in and its stored personal data is handled according to the published retention/deletion policy.
- [ ] If I cancel deletion, my account and inventory remain available.

## Notes

Source: `docs/USER_STORIES.md` · US-29 · Accounts and dashboard.

MoSCoW: Must · Size: L · Order: 10 (proposed; Projects sync pending).

---

## Should Have — Next (34 stories)

<a id="us-07"></a>

### 09 · US-07 — Try another suggestion

**Should · S · Done · [Issue #28](https://github.com/BnL-Studios/im-hungry/issues/28)**

## Story

**As** a home cook  
**I want** to ask for a different recipe without re-entering everything  
**so that** I can find an option I prefer.

## Acceptance criteria

- [ ] While viewing a suggested recipe, I can request a different suggestion.
- [ ] My current inventory and selected recipe preferences are reused automatically.
- [ ] Trying again does not deduct or alter my inventory.
- [ ] If no further feasible recipe is available, I see an honest explanation rather than an invalid alternative.

## Notes

Source: `docs/USER_STORIES.md` · US-07 · Recipe discovery.
MoSCoW, size and backlog order are maintained on GitHub Projects.

---

<a id="us-26"></a>

### 10 · US-26 — Choose a cuisine or food style

**Should · S · Done · [Issue #29](https://github.com/BnL-Studios/im-hungry/issues/29)**

## Story

**As** a home cook  
**I want** to choose a cuisine or style of food  
**so that** recipes better match my cravings.

## Acceptance criteria

- [ ] I can select a cuisine or food style from a short, clearly labelled list.
- [ ] The selected style is visible before I request a recipe.
- [ ] The next recommendation follows that style when a suitable recipe exists.
- [ ] If the style cannot be matched using my stock, the app does not invent missing ingredients.

## Notes

Source: `docs/USER_STORIES.md` · US-26 · Recipe discovery.
MoSCoW, size and backlog order are maintained on GitHub Projects.


Implementation: merged in #151 (manual acceptance testing recorded in the PR); expanded in #160. Closed as completed based on the merged implementation and recorded verification.

---

<a id="us-06"></a>

### 11 · US-06 — Choose a cooking mood

**Should · S · Done · [Issue #25](https://github.com/BnL-Studios/im-hungry/issues/25)**

## Story

**As** a home cook  
**I want** to choose the kind of food I feel like  
**so that** the suggestion better suits my appetite.

## Acceptance criteria

- [ ] I can choose between Comfort food, Quick & easy and Surprise me before generating a recipe.
- [ ] Surprise me is selected by default, and I can clearly see my current selection.
- [ ] My selected mood is taken into account for the requested recipe when feasible.
- [ ] Choosing a mood never permits a recipe to exceed the ingredients and amounts recorded in my inventory.

## Notes

Source: `docs/USER_STORIES.md` · US-06 · Recipe discovery.

Implementation merged in #160; marked Done based on the merged implementation and recorded verification.

MoSCoW: Should · Size: S · Order: 11 (proposed; Projects sync pending).

---

<a id="us-27"></a>

### 11 · US-27 — Set a maximum cooking time

**Should · M · Done · [Issue #30](https://github.com/BnL-Studios/im-hungry/issues/30)**

## Story

**As** a busy home cook  
**I want** to specify how much time I have  
**so that** suggested meals fit my schedule.

## Acceptance criteria

- [ ] I can choose a maximum cooking time before asking for a recipe.
- [ ] Recipes presented as meeting my time limit show an estimated preparation/cooking time within it.
- [ ] A recipe with a longer or unknown time is not falsely labelled as matching the selected limit.
- [ ] Changing my time limit does not modify inventory.

## Notes

Source: `docs/USER_STORIES.md` · US-27 · Recipe discovery.
MoSCoW, size and backlog order are maintained on GitHub Projects.


Implementation: merged in #151 (manual acceptance testing recorded in the PR); expanded in #160. Closed as completed based on the merged implementation and recorded verification.

---

<a id="us-30"></a>

### 12 · US-30 — Access my inventory on another device

**Should · M · Product Backlog · [Issue #53](https://github.com/BnL-Studios/im-hungry/issues/53)**

## Story

**As** a registered home cook  
**I want** to see the same inventory after signing in elsewhere  
**so that** I am not tied to one phone.

## Acceptance criteria

- [ ] Signing in on a second supported device loads the same account inventory.
- [ ] Updates are attributed to the correct account and are not mixed with another user's data.
- [ ] When I reopen inventory on one device after a successful change on another, I see the updated saved quantities.

## Notes

Source: `docs/USER_STORIES.md` · US-30 · Accounts and dashboard.

MoSCoW: Should · Size: M · Order: 12 (proposed; Projects sync pending).

---

<a id="us-28"></a>

### 12 · US-28 — Choose the number of servings

**Should · M · Done · [Issue #31](https://github.com/BnL-Studios/im-hungry/issues/31)**

## Story

**As** a home cook  
**I want** to specify how many portions I want  
**so that** recipe amounts better match my meal.

## Acceptance criteria

- [ ] I can select a supported number of servings before generating a recipe.
- [ ] The recipe shows ingredients and amounts for the selected number of servings.
- [ ] Only recipes with enough available inventory for that serving count are presented as feasible.
- [ ] If the desired serving count is not possible, I see a clear explanation.

## Notes

Source: `docs/USER_STORIES.md` · US-28 · Recipe discovery.
MoSCoW, size and backlog order are maintained on GitHub Projects.


Implementation: merged in #151 (manual acceptance testing recorded in the PR); expanded in #160. Closed as completed based on the merged implementation and recorded verification.

---

<a id="us-24"></a>

### 13 · US-24 — See a kitchen dashboard

**Should · S · Product Backlog · [Issue #48](https://github.com/BnL-Studios/im-hungry/issues/48)**

## Story

**As** a signed-in home cook  
**I want** to see my food inventory summary and recipe starting point together  
**so that** I can begin cooking with minimal navigation.

## Acceptance criteria

- [ ] A home view shows the essentials from my account and a clear recipe action.
- [ ] It handles an empty inventory without showing misleading counts.
- [ ] From the home view, I can reach my inventory and the recipe-generation flow without searching through unrelated pages.

## Notes

Source: `docs/USER_STORIES.md` · US-24 · Accounts and dashboard.

Account dashboard must display only the current account’s inventory.

MoSCoW: Should · Size: S · Order: 13 (proposed; Projects sync pending).

---

<a id="us-25"></a>

### 14 · US-25 — Search my inventory

**Should · S · Done · [Issue #47](https://github.com/BnL-Studios/im-hungry/issues/47)**

## Story

**As** a home cook with many ingredients  
**I want** to find an ingredient by name  
**so that** I can update my stock quickly.

## Acceptance criteria

- [ ] Typing part of an ingredient name narrows the list.
- [ ] Clearing the search restores the full list.
- [ ] A search that finds nothing displays an empty result state without deleting the underlying items.

## Notes

Source: `docs/USER_STORIES.md` · US-25 · Inventory.

Inventory search is present in merged #167; marked Done based on the merged implementation and recorded verification.

MoSCoW: Should · Size: S · Order: 14 (proposed; Projects sync pending).

---

<a id="us-36"></a>

### 15 · US-36 — Convert between a few compatible inventory units

**Should · L · Product Backlog · [Issue #58](https://github.com/BnL-Studios/im-hungry/issues/58)**

## Story

**As** a home cook  
**I want** common compatible quantities to be compared reliably  
**so that** recipes can use food recorded in different units.

## Acceptance criteria

- [ ] The app consistently converts only g ↔ kg and ml ↔ l; individual pieces (pcs) are not guessed to be a mass or volume.
- [ ] Unknown, ingredient-dependent or incompatible conversions are rejected rather than guessed.
- [ ] If a conversion is unsupported, I see that quantities cannot be safely compared instead of an invented equivalent.

## Notes

Source: `docs/USER_STORIES.md` · US-36 · Inventory.

Use compatible units only and never infer mass-to-volume or pieces conversions without a validated ingredient-specific rule. Related to #62 and #174.

MoSCoW: Should · Size: L · Order: 15 (proposed; Projects sync pending).

---

<a id="us-40"></a>

### 16 · US-40 — See ingredient availability in a suggested recipe

**Should · M · Product Backlog · [Issue #62](https://github.com/BnL-Studios/im-hungry/issues/62)**

## Story

**As** a home cook  
**I want** to see which recipe ingredients I have and which are missing  
**so that** I know whether a meal is practical.

## Acceptance criteria

- [ ] Each ingredient is visibly marked available, insufficient, or missing.
- [ ] Statuses are calculated from stored quantities rather than assumed from AI output.
- [ ] If the app cannot reliably assess an ingredient amount, it is marked unknown rather than available.

## Notes

Source: `docs/USER_STORIES.md` · US-40 · Recipe discovery.

Shared availability rules also apply to saved recipes (#154), scaling (#174), and the deduction preview (#37). Unknown amounts never count as available.

MoSCoW: Should · Size: M · Order: 16 (proposed; Projects sync pending).

---

<a id="us-69"></a>

### 17 · US-69 — Preview the ingredients I would use

**Should · M · Product Backlog · [Issue #37](https://github.com/BnL-Studios/im-hungry/issues/37)**

## Story

**As** a home cook  
**I want** to review the ingredients and quantities that cooking a recipe would consume  
**so that** I can check them before changing my food inventory.

## Acceptance criteria

- [ ] Before confirming completion, I can see which ingredients and amounts would be deducted.
- [ ] Opening or dismissing the preview never changes stored stock.
- [ ] If a required amount is unavailable or cannot be compared, the preview warns me rather than claiming that enough is in stock.

## Notes

Source: `docs/USER_STORIES.md` · US-69 · Cooking and stock deduction.

Depends on #62 and compatible-unit handling (#58). Actual usage adjustment (#39) precedes final confirmation (#38).

MoSCoW: Should · Size: M · Order: 17 (proposed; Projects sync pending).

---

<a id="us-15"></a>

### 17 · US-15 — Start cooking a selected recipe

**Should · M · Done · [Issue #36](https://github.com/BnL-Studios/im-hungry/issues/36)**

## Story

**As** a home cook  
**I want** to enter a cooking session for a recipe  
**so that** I can follow the recipe before confirming what I used.

## Acceptance criteria

- [ ] I can start a recipe and view its ingredients and steps during cooking.
- [ ] Starting or abandoning a session does not deduct inventory.
- [ ] I can leave the cooking view without marking the dish cooked or changing my saved food quantities.

## Notes

Source: `docs/USER_STORIES.md` · US-15 · Cooking and stock deduction.
MoSCoW, size and backlog order are maintained on GitHub Projects.

---

<a id="us-11"></a>

### 18 · US-11 — Adjust ingredients actually used

**Should · M · Product Backlog · [Issue #39](https://github.com/BnL-Studios/im-hungry/issues/39)**

## Story

**As** a home cook  
**I want** to change the quantities I used before finishing a recipe  
**so that** the inventory reflects what really happened.

## Acceptance criteria

- [ ] I can change or clear a proposed deduction before confirming.
- [ ] Only validated tracked quantities are deducted; attempts to deduct more than recorded stock are blocked or require correction. In flexible mode, untracked purchases can be recorded as used without deducting nonexistent stock.
- [ ] Cancelling the edit leaves both the proposed deduction and my recorded inventory unchanged.

## Notes

Source: `docs/USER_STORIES.md` · US-11 · Cooking and stock deduction.

Depends on #37. Changes apply only to the pending cooking session; final stock update is #38.

MoSCoW: Should · Size: M · Order: 18 (proposed; Projects sync pending).

---

<a id="us-10"></a>

### 19 · US-10 — Confirm cooking and deduct recorded quantities

**Should · L · Product Backlog · [Issue #38](https://github.com/BnL-Studios/im-hungry/issues/38)**

## Story

**As** a home cook  
**I want** to confirm that I have used the displayed recipe amounts  
**so that** my stored food quantities reflect what remains.

## Acceptance criteria

- [ ] After seeing the deduction preview, I can confirm or cancel a cooking completion.
- [ ] When I confirm cooking, all confirmed quantities tracked in inventory are reduced together; if any tracked deduction cannot be applied, none of my stock quantities change.
- [ ] Cancellation or a failed transaction leaves inventory unchanged.
- [ ] If a tracked amount is unavailable at confirmation time, I see which ingredient needs attention and no ingredient amounts are changed. In explicit flexible mode, untracked purchased ingredients are disclosed and excluded from stock deductions.

## Notes

Source: `docs/USER_STORIES.md` · US-10 · Cooking and stock deduction.

Depends on #37 and #39. Deduct confirmed actual use atomically and prevent duplicate deductions on retry. For flexible recipes (#63), explicitly exclude items not tracked in inventory; never deduct nonexistent stock.

MoSCoW: Should · Size: L · Order: 19 (proposed; Projects sync pending).

---

<a id="us-08"></a>

### 20 · US-08 — Save a recipe

**Should · M · Product Backlog · [Issue #40](https://github.com/BnL-Studios/im-hungry/issues/40)**

## Story

**As** a home cook  
**I want** to save a recipe I like  
**so that** I can return to it later.

## Acceptance criteria

- [ ] I can explicitly save a displayed recipe.
- [ ] Its recipe content remains available after restarting the app.
- [ ] Saving the same recipe again does not create an unwanted duplicate in my saved collection.

## Notes

Source: `docs/USER_STORIES.md` · US-08 · Saved recipes and history.

Account isolation and persistence must follow #32–#35. Existing user data must not be overwritten.

MoSCoW: Should · Size: M · Order: 20 (proposed; Projects sync pending).

---

<a id="us-09"></a>

### 21 · US-09 — Browse saved recipes

**Should · M · Product Backlog · [Issue #41](https://github.com/BnL-Studios/im-hungry/issues/41)**

## Story

**As** a returning home cook  
**I want** to view and reopen my saved recipes  
**so that** I do not have to generate a favourite again.

## Acceptance criteria

- [ ] I see a saved-recipe list linked to my profile or current test data.
- [ ] Opening an entry shows its full saved ingredients and instructions.
- [ ] When there are no saved recipes, I see a clear empty state rather than a broken list.

## Notes

Source: `docs/USER_STORIES.md` · US-09 · Saved recipes and history.

Depends on #40.

MoSCoW: Should · Size: M · Order: 21 (proposed; Projects sync pending).

---

<a id="us-16"></a>

### 22 · US-16 — Remove a saved recipe

**Should · S · Product Backlog · [Issue #42](https://github.com/BnL-Studios/im-hungry/issues/42)**

## Story

**As** a home cook  
**I want** to remove a recipe from my saved collection  
**so that** my favourites stay relevant.

## Acceptance criteria

- [ ] I can unsave a recipe.
- [ ] It disappears from the saved collection while my inventory stays unchanged.
- [ ] Removing a recipe from favourites does not delete any ingredient or change previously cooked meals.

## Notes

Source: `docs/USER_STORIES.md` · US-16 · Saved recipes and history.

Depends on #40 and #41. Preserve cooking history (#44).

MoSCoW: Should · Size: S · Order: 22 (proposed; Projects sync pending).

---

<a id="us-82"></a>

### 23 · US-82 — Start cooking a saved recipe

**Should · M · Product Backlog · [Issue #154](https://github.com/BnL-Studios/im-hungry/issues/154)**

## Story

**As** a returning home cook  
**I want** to start a cooking session from a saved recipe  
**so that** I can make a favourite without generating it again.

## Acceptance criteria

- [ ] I can open a saved recipe and start the existing cooking flow (#36).
- [ ] The current ingredient availability is checked; missing, insufficient or unknown quantities are clearly shown.
- [ ] Starting or cancelling does not change inventory or the saved recipe; deductions occur only on confirmation (#38).

## Notes

US-82 · Cooking and stock deduction.

Depends on #40, #41 and #62. Scaling a saved recipe is tracked separately in #174.

MoSCoW: Should · Size: M · Order: 23 (proposed; Projects sync pending).

---

<a id="us-92"></a>

### 24 · US-92 — Adjust servings when cooking a saved recipe

**Should · M · Product Backlog · [Issue #174](https://github.com/BnL-Studios/im-hungry/issues/174)**

## Story

**As** a home cook  
**I want** to adjust the number of servings for a saved recipe before cooking  
**so that** I can prepare the right amount of food without editing the original.

## Acceptance criteria

- [ ] I can select a supported serving count when starting a saved recipe (#154); the recipe's original serving count remains available.
- [ ] Ingredient quantities are scaled consistently, with sensible handling of units, rounding and quantities that cannot be scaled reliably.
- [ ] Amounts in instructions and the stock-availability preview agree with the scaled recipe; cooking times are not blindly multiplied.
- [ ] Missing or insufficient ingredients are shown before cooking and nothing is deducted until confirmation (#38).
- [ ] The saved recipe stays unchanged unless I explicitly edit it through #152.

## Notes

US-92 · Cooking and stock deduction.

Split from #154; depends on #154, #58 and #62. Related to generation servings #31.

MoSCoW: Should · Size: M · Order: 24 (proposed; Projects sync pending).

---

<a id="us-47"></a>

### 25 · US-47 — Follow one cooking step at a time

**Should · M · Done · [Issue #73](https://github.com/BnL-Studios/im-hungry/issues/73)**

## Story

**As** a home cook  
**I want** to follow recipe steps in a distraction-free cooking view  
**so that** I can stay focused while preparing food.

## Acceptance criteria

- [ ] I can navigate between individual steps and see my place.
- [ ] Leaving the cooking view does not deduct ingredients.
- [ ] Going forward and backward between steps does not skip or modify the recipe's instructions.

## Notes

Source: `docs/USER_STORIES.md` · US-47 · Cooking and stock deduction.

Step navigation is present in merged #167; marked Done based on the merged implementation and recorded verification.

MoSCoW: Should · Size: M · Order: 25 (proposed; Projects sync pending).

---

<a id="us-48"></a>

### 26 · US-48 — Use cooking timers

**Should · L · Product Backlog · [Issue #74](https://github.com/BnL-Studios/im-hungry/issues/74)**

## Story

**As** a home cook  
**I want** to start a timer for a recipe step  
**so that** I can manage cooking without losing track of time.

## Acceptance criteria

- [ ] A recipe step with a time displays timer UI with the relevant duration and controls to start or stop it.
- [ ] Each step has its own independent countdown timer; more than one step timer can run at the same time.
- [ ] Moving to the next or previous step does not interrupt, reset or restart any running timer. Returning to a step shows its current remaining time.
- [ ] Timer state is clearly shown, and the user is notified when a timer finishes even if they are viewing another step; lack of notification permissions is handled gracefully.
- [ ] If a step has no duration, the app does not start a guessed timer automatically.
- [ ] Finishing or abandoning the cooking session cleans up its timers appropriately.

## Notes

Source: `docs/USER_STORIES.md` · US-48 · Cooking and stock deduction.

These are per-step countdown timers, not the overall elapsed cooking time.

Depends on #73; countdown timers remain independent from overall elapsed time (#170). Estimate raised to L because of concurrent timers and notification/lifecycle handling.

MoSCoW: Should · Size: L · Order: 26 (proposed; Projects sync pending).

---

<a id="us-31"></a>

### 27 · US-31 — View dishes I have cooked

**Should · M · Product Backlog · [Issue #44](https://github.com/BnL-Studios/im-hungry/issues/44)**

## Story

**As** a returning home cook  
**I want** to see recipes I previously marked as cooked  
**so that** I can remember what meals I made.

## Acceptance criteria

- [ ] A cooked-recipes history distinguishes finished meals from merely viewed suggestions.
- [ ] Each entry can be opened for its recipe information.
- [ ] A recipe that I only viewed but never completed does not appear as a cooked dish.

## Notes

Source: `docs/USER_STORIES.md` · US-31 · Saved recipes and history.

Depends on #38; history records the recipe version and serving count actually cooked.

MoSCoW: Should · Size: M · Order: 27 (proposed; Projects sync pending).

---

<a id="us-14"></a>

### 28 · US-14 — See recently suggested recipes

**Should · M · Product Backlog · [Issue #43](https://github.com/BnL-Studios/im-hungry/issues/43)**

## Story

**As** a returning home cook  
**I want** to see recipes suggested to me recently  
**so that** I can revisit an idea I did not save.

## Acceptance criteria

- [ ] A recent-recipes list shows past suggestions in newest-first order.
- [ ] I can reopen a historical recipe without generating it again.
- [ ] If no suggestions have been stored, the recent-recipes screen explains that the list is empty.

## Notes

Source: `docs/USER_STORIES.md` · US-14 · Saved recipes and history.

Distinguish suggestions from explicitly saved (#40) and cooked (#44) recipes.

MoSCoW: Should · Size: M · Order: 28 (proposed; Projects sync pending).

---

<a id="us-76"></a>

### 29 · US-76 — Choose my app language

**Should · M · Product Backlog · [Issue #173](https://github.com/BnL-Studios/im-hungry/issues/173)**

## Story

**As** a home cook  
**I want** to choose the language of the app interface  
**so that** I can use the app in the language I prefer.

## Acceptance criteria

- [ ] English and Swedish are selectable in settings; supported UI labels, menus, errors and buttons update without restarting.
- [ ] The choice persists across launches; an unavailable or invalid preference falls back to the documented default without crashing.
- [ ] Existing user-entered names and saved recipes are not silently translated.

## Notes

US-76 · Accounts and dashboard.

Related to #148. Existing AI responses and translations are separate.

MoSCoW: Should · Size: M · Order: 29 (proposed; Projects sync pending).

---

<a id="us-77"></a>

### 30 · US-77 — Choose Bob’s response language

**Should · M · Product Backlog · [Issue #148](https://github.com/BnL-Studios/im-hungry/issues/148)**

## Story

**As** a home cook  
**I want** to choose a recipe response language independently of the app language  
**so that** Bob gives me recipes in the language I prefer.

## Acceptance criteria

- [ ] By default Bob follows the app language (#173); I can override it or return to the default.
- [ ] The override persists and the effective language is explicitly passed to each generation request; mixed-language ingredients and internal prompts do not override it.
- [ ] Generated titles, instructions and tips consistently use the selected language; existing saved recipes and conversation history remain unchanged.
- [ ] An invalid setting falls back to the app language; any future chat uses the same default unless deliberately overridden.

## Notes

US-77 · Recipe discovery.

Depends on #173. Saved recipe translation: #171 and #172.

MoSCoW: Should · Size: M · Order: 30 (proposed; Projects sync pending).

---

<a id="us-13"></a>

### 31 · US-13 — Exclude ingredients I dislike

**Should · M · Product Backlog · [Issue #46](https://github.com/BnL-Studios/im-hungry/issues/46)**

## Story

**As** a home cook  
**I want** to record ingredients I do not want in meals  
**so that** recipes avoid foods I dislike.

## Acceptance criteria

- [ ] I can add and remove ingredients from an exclusion list.
- [ ] Recipe suggestions are checked against saved exclusions; this is not an allergy-safety guarantee.
- [ ] If every feasible recipe contains an excluded ingredient, I am told that no matching meal can be offered.

## Notes

Source: `docs/USER_STORIES.md` · US-13 · Food preferences.

MoSCoW: Should · Size: M · Order: 31 (proposed; Projects sync pending).

---

<a id="us-35"></a>

### 32 · US-35 — Avoid accidental duplicate entries

**Should · M · Product Backlog · [Issue #55](https://github.com/BnL-Studios/im-hungry/issues/55)**

## Story

**As** a home cook  
**I want** to be warned when I add something already listed  
**so that** my quantities do not become confusing.

## Acceptance criteria

- [ ] Potential matching entries are shown before saving.
- [ ] I can choose to increase an existing amount or keep a separate item where appropriate.
- [ ] Dismissal of the duplicate warning leaves the existing item and quantity unchanged.

## Notes

Source: `docs/USER_STORIES.md` · US-35 · Inventory.

MoSCoW: Should · Size: M · Order: 32 (proposed; Projects sync pending).

---

<a id="us-12"></a>

### 33 · US-12 — Get suggestions for common and previously used ingredients

**Should · M · Product Backlog · [Issue #45](https://github.com/BnL-Studios/im-hungry/issues/45)**

## Story

**As** a returning home cook  
**I want** suggestions for common and previously used ingredients as I type  
**so that** I can add familiar food quickly without repeatedly entering the same name and unit.

## Acceptance criteria

- [ ] Matching common and previously used ingredient names are suggested in the add flow; prior entries can also suggest their unit.
- [ ] I can select, ignore or edit a suggestion and enter a completely new name manually.
- [ ] I must confirm a valid new quantity; suggestions never automatically add or change stock.
- [ ] Duplicate entries are handled through #55; when there are no matches, manual entry remains available.

## Notes

Source: `docs/USER_STORIES.md` · US-12 · Inventory.
Consolidates US-34 (#56); stable US-12 retained.

MoSCoW: Should · Size: M · Order: 33 (proposed; Projects sync pending).

---

<a id="us-33"></a>

### 34 · US-33 — Group inventory by category

**Should · M · Product Backlog · [Issue #57](https://github.com/BnL-Studios/im-hungry/issues/57)**

## Story

**As** a home cook  
**I want** to group ingredients by food category  
**so that** my food collection is easier to navigate.

## Acceptance criteria

- [ ] Items can have a category such as dairy, vegetables, or pantry.
- [ ] The inventory can display meaningful groupings without hiding uncategorised items.
- [ ] Items without a category are still accessible in an uncategorised section.

## Notes

Source: `docs/USER_STORIES.md` · US-33 · Inventory.

MoSCoW: Should · Size: M · Order: 34 (proposed; Projects sync pending).

---

<a id="us-23"></a>

### 35 · US-23 — Edit my personal details

**Should · M · Product Backlog · [Issue #51](https://github.com/BnL-Studios/im-hungry/issues/51)**

## Story

**As** a signed-in home cook  
**I want** to update my profile information  
**so that** my account details stay accurate.

## Acceptance criteria

- [ ] I can view and change the supported profile fields.
- [ ] Updated details persist and belong only to my account.
- [ ] If an entered profile value is invalid, I can correct it without losing the previously saved information.

## Notes

Source: `docs/USER_STORIES.md` · US-23 · Accounts and dashboard.

MoSCoW: Should · Size: M · Order: 35 (proposed; Projects sync pending).

---

<a id="us-22"></a>

### 36 · US-22 — Change my password

**Should · M · Product Backlog · [Issue #50](https://github.com/BnL-Studios/im-hungry/issues/50)**

## Story

**As** a signed-in home cook  
**I want** to change my account password  
**so that** I can maintain control of my account.

## Acceptance criteria

- [ ] I can update my password using the required verification.
- [ ] My old password is no longer accepted after a successful change.
- [ ] An invalid current password or unacceptable new password is rejected with useful feedback.

## Notes

Source: `docs/USER_STORIES.md` · US-22 · Accounts and dashboard.

MoSCoW: Should · Size: M · Order: 36 (proposed; Projects sync pending).

---

<a id="us-80"></a>

### 37 · US-80 — Edit a saved recipe

**Should · L · Product Backlog · [Issue #152](https://github.com/BnL-Studios/im-hungry/issues/152)**

## Story

**As** a home cook  
**I want** to edit the contents of a saved recipe  
**so that** I can adapt it to my own cooking.

## Acceptance criteria

- [ ] I can change its name, ingredient amounts and units, add/remove ingredients and edit or reorder steps.
- [ ] Changes are validated and saved to the existing recipe; cancelling preserves the original and inventory is unchanged.
- [ ] Past cooking history retains the version actually cooked; saved translations are marked stale when relevant content changes (#172).

## Notes

US-80 · Saved recipes and history.

Depends on #40 and #41.

MoSCoW: Should · Size: L · Order: 37 (proposed; Projects sync pending).

---

<a id="us-93"></a>

### 96 · US-93 — Keep the screen awake while cooking

**Should · S · Product Backlog · Issue TBD**

## Story

**As** a home cook  
**I want** the screen to stay awake while I follow a recipe  
**so that** I do not have to unlock my phone with messy hands.

## Acceptance criteria

- [ ] While I am in the cooking view (`/cook`), the screen stays awake for as long as the cooking session is active.
- [ ] The screen-awake behaviour is released as soon as I leave or finish the session; it does not remain active elsewhere in the app.
- [ ] If the platform or device does not support keeping the screen awake, cooking still works and no blocking error is shown.

## Notes

US-93 · Cooking and stock deduction.

Related to #36 and #73. Session-local behaviour only; it never changes inventory or saved recipes.

MoSCoW: Should · Size: S · Order: 96 (proposed; Projects sync pending).

---

<a id="us-94"></a>

### 97 · US-94 — Check off ingredients and steps while cooking

**Should · S · Product Backlog · Issue TBD**

## Story

**As** a home cook  
**I want** to check off ingredients and steps as I complete them  
**so that** I can keep my place without losing track while cooking.

## Acceptance criteria

- [ ] I can tap an ingredient or a step in the cooking view to strike it through as done.
- [ ] Check-offs are kept in local session state, and moving between steps keeps the items I have already checked off.
- [ ] Check-offs do not change saved recipes or pantry quantities, and they are discarded when the session ends.

## Notes

US-94 · Cooking and stock deduction.

Depends on #73. Session-only UI state; stock deduction remains a separate confirmed action (#38).

MoSCoW: Should · Size: S · Order: 97 (proposed; Projects sync pending).

---

## Could Have — Later (36 stories)

<a id="us-34"></a>

### 37 · US-34 — Get common-item suggestions (merged into US-12)

**Could · M · Done · [Issue #56](https://github.com/BnL-Studios/im-hungry/issues/56)**

## Story

**As** a home cook  
**I want** to see useful suggestions while entering a new ingredient  
**so that** frequent items take less effort to add.

## Acceptance criteria

- [ ] The add flow suggests common or previously used names matching my input.
- [ ] Suggestions never add quantities automatically.
- [ ] If no useful suggestion matches, I can continue entering the name manually.

## Notes

Source: `docs/USER_STORIES.md` · US-34 · Inventory.
MoSCoW, size and backlog order are maintained on GitHub Projects.

Consolidated into #45 (US-12), which now covers common names and previously used ingredients and units. Retained for traceability.

---

<a id="us-32"></a>

### 38 · US-32 — Sort inventory items

**Could · S · Product Backlog · [Issue #54](https://github.com/BnL-Studios/im-hungry/issues/54)**

## Story

**As** a home cook  
**I want** to sort food by name or amount  
**so that** I can scan my inventory more easily.

## Acceptance criteria

- [ ] I can select a supported sorting order.
- [ ] Sorting changes presentation, not stored stock.
- [ ] Choosing a different sort order does not remove or alter any ingredient.

## Notes

Source: `docs/USER_STORIES.md` · US-32 · Inventory.

MoSCoW: Could · Size: S · Order: 38 (proposed; Projects sync pending).

---

<a id="us-87"></a>

### 39 · US-87 — Automatically categorise my ingredients

**Could · M · Product Backlog · [Issue #159](https://github.com/BnL-Studios/im-hungry/issues/159)**

## Story

**As** a home cook  
**I want** to have new ingredients assigned to existing food categories  
**so that** my inventory stays organised with less effort.

## Acceptance criteria

- [ ] New ingredients are matched to the categories in #57, without creating arbitrary categories.
- [ ] I can correct the category; uncertain or failed classifications remain uncategorised.
- [ ] Categorisation does not alter quantities or block saving an ingredient.

## Notes

US-87 · Inventory.

Depends on #57.

MoSCoW: Could · Size: M · Order: 39 (proposed; Projects sync pending).

---

<a id="us-86"></a>

### 40 · US-86 — See recognisable ingredient icons

**Could · M · Product Backlog · [Issue #158](https://github.com/BnL-Studios/im-hungry/issues/158)**

## Story

**As** a home cook  
**I want** to have a suitable icon selected for each ingredient  
**so that** I can scan my inventory more quickly.

## Acceptance criteria

- [ ] Icons are chosen from the available set and are consistent for equivalent ingredient names.
- [ ] Unknown ingredients receive a generic fallback; I can correct an icon without changing stock.
- [ ] AI failure or invalid icon IDs do not prevent adding an ingredient.

## Notes

US-86 · Inventory.

Related to #159 but independent of food category; reuse existing assets.

MoSCoW: Could · Size: M · Order: 40 (proposed; Projects sync pending).

---

<a id="us-84"></a>

### 41 · US-84 — Add ingredients using natural language

**Could · L · Product Backlog · [Issue #156](https://github.com/BnL-Studios/im-hungry/issues/156)**

## Story

**As** a home cook  
**I want** to enter one or more ingredients in a single text field  
**so that** I can record groceries with less typing.

## Acceptance criteria

- [ ] Free text such as ‘500 g chicken, 2 onions and a litre of milk’ produces a reviewable list of names, quantities and units.
- [ ] Missing or uncertain values are flagged for correction; duplicates follow #55.
- [ ] Only validated, explicitly confirmed entries update inventory; cancelling or an AI error leaves stock unchanged.

## Notes

US-84 · Inventory.

Related to #55, #58 and #93. Use a protected AI endpoint.

MoSCoW: Could · Size: L · Order: 41 (proposed; Projects sync pending).

---

<a id="us-65"></a>

### 42 · US-65 — Suggest ingredients from a single photo

**Could · L · Product Backlog · [Issue #93](https://github.com/BnL-Studios/im-hungry/issues/93)**

## Story

**As** a home cook  
**I want** ingredient suggestions from a photo of food or product packaging  
**so that** I can add groceries without typing every item.

## Acceptance criteria

- [ ] I can capture or select one photo of food or product packaging; recognition returns a reviewable list of probable ingredient names and any legible amounts or units.
- [ ] Uncertain names and quantities are flagged; a package's printed net weight is not assumed to be the remaining stock.
- [ ] I can correct, exclude or confirm each item and amount before saving; duplicate detection follows #55.
- [ ] Only validated, explicitly confirmed items change inventory; cancellation, unclear images and AI failure leave existing stock unchanged.
- [ ] Camera or photo access uses native functionality where possible and permission refusal is handled gracefully.

## Notes

Source: `docs/USER_STORIES.md` · US-65 · Inventory.
Includes product-photo recognition from #136. Barcode scanning (#79) and natural-language entry (#156) remain separate input methods.

MoSCoW: Could · Size: L · Order: 42 (proposed; Projects sync pending).

---

<a id="us-37"></a>

### 43 · US-37 — Record expiry dates

**Could · M · Product Backlog · [Issue #59](https://github.com/BnL-Studios/im-hungry/issues/59)**

## Story

**As** a home cook  
**I want** to add an expiry or use-by date to food  
**so that** I know which items need attention.

## Acceptance criteria

- [ ] An optional date can be saved or edited per relevant inventory item.
- [ ] Items without dates remain valid entries.
- [ ] An incorrectly formatted or invalid date is not saved as a valid expiry date.

## Notes

Source: `docs/USER_STORIES.md` · US-37 · Inventory.

Expiry dates are optional; missing dates must not imply freshness or an expiry date.

MoSCoW: Could · Size: M · Order: 43 (proposed; Projects sync pending).

---

<a id="us-39"></a>

### 44 · US-39 — See food nearing expiry

**Could · S · Product Backlog · [Issue #60](https://github.com/BnL-Studios/im-hungry/issues/60)**

## Story

**As** a home cook  
**I want** to see which foods may expire soon  
**so that** I can decide what to use first.

## Acceptance criteria

- [ ] Dated items are marked based on a clear configurable or documented threshold.
- [ ] Undated items are not inaccurately presented as expired.
- [ ] I can still find all ingredients even when no item is near its expiry date.

## Notes

Source: `docs/USER_STORIES.md` · US-39 · Inventory.

Depends on #59.

MoSCoW: Could · Size: S · Order: 44 (proposed; Projects sync pending).

---

<a id="us-38"></a>

### 45 · US-38 — Prioritise food expiring soon

**Could · M · Product Backlog · [Issue #61](https://github.com/BnL-Studios/im-hungry/issues/61)**

## Story

**As** a home cook  
**I want** to request recipes using ingredients near expiry  
**so that** I can reduce food waste.

## Acceptance criteria

- [ ] A user can choose to prioritise soon-expiring ingredients.
- [ ] Expiry preference never overrides actual ingredient availability and amounts.
- [ ] When there are no dated items near expiry, I get a normal feasible recommendation rather than a made-up urgent item.

## Notes

Source: `docs/USER_STORIES.md` · US-38 · Recipe discovery.

Depends on #59 and #60. Expiry priority does not override stock or suitability checks.

MoSCoW: Could · Size: M · Order: 45 (proposed; Projects sync pending).

---

<a id="us-54"></a>

### 46 · US-54 — Mark pantry staples

**Could · M · Product Backlog · [Issue #69](https://github.com/BnL-Studios/im-hungry/issues/69)**

## Story

**As** a home cook  
**I want** to specify pantry basics I usually have  
**so that** recipe suggestions can reflect my actual kitchen.

## Acceptance criteria

- [ ] I can explicitly opt in to individual staple ingredients and quantities.
- [ ] No staple is assumed present unless I have configured it or listed it.
- [ ] Removing a configured staple stops it from being counted as available in future recipe requests.

## Notes

Source: `docs/USER_STORIES.md` · US-54 · Inventory.

Configured staples are explicitly recorded quantities, not unlimited or assumed stock; include them in the same validation used by #62.

UX direction: prefer a quick checkbox grid of common staples over heavy manual gram entry, while every selected staple still requires an explicitly confirmed amount as described in #62.

MoSCoW: Could · Size: M · Order: 46 (proposed; Projects sync pending).

---

<a id="us-41"></a>

### 47 · US-41 — Allow recipes with a few missing ingredients

**Could · M · Product Backlog · [Issue #63](https://github.com/BnL-Studios/im-hungry/issues/63)**

## Story

**As** a home cook  
**I want** to choose whether recipes may require a small purchase  
**so that** I can explore more meal options when my pantry is limited.

## Acceptance criteria

- [ ] I can switch between strict inventory-only and an explicit flexible mode.
- [ ] Every missing ingredient and amount is clearly disclosed before cooking.
- [ ] Turning flexible mode off returns recommendations to strictly inventory-only recipes.

## Notes

Source: `docs/USER_STORIES.md` · US-41 · Recipe discovery.

Strict inventory-only mode remains the default; flexible mode is explicitly selected, clearly identifies missing ingredients (#62), and cannot override dietary or safety constraints. Depends on #62 and #146. Do not treat flexible results as immediately cookable.

MoSCoW: Could · Size: M · Order: 47 (proposed; Projects sync pending).

---

<a id="us-43"></a>

### 48 · US-43 — Add an item to my shopping list

**Could · M · Product Backlog · [Issue #64](https://github.com/BnL-Studios/im-hungry/issues/64)**

## Story

**As** a home cook  
**I want** to add something to a shopping list  
**so that** I remember what to buy.

## Acceptance criteria

- [ ] I can add an item name and optional quantity to a persistent shopping list.
- [ ] A newly added item appears in the list without silently changing my kitchen inventory.
- [ ] An empty item name cannot be added, and I see an explanation of what to correct.

## Notes

Source: `docs/USER_STORIES.md` · US-43 · Shopping and planning.

Shopping-list items do not change inventory automatically.

MoSCoW: Could · Size: M · Order: 48 (proposed; Projects sync pending).

---

<a id="us-70"></a>

### 49 · US-70 — Edit a shopping-list item

**Could · S · Product Backlog · [Issue #65](https://github.com/BnL-Studios/im-hungry/issues/65)**

## Story

**As** a home cook  
**I want** to correct a shopping-list item  
**so that** my list stays accurate before I go shopping.

## Acceptance criteria

- [ ] I can change the name or amount of an existing shopping-list item.
- [ ] Changes persist without changing kitchen inventory.
- [ ] Invalid or blank updates are rejected without replacing the previously saved item.

## Notes

Source: `docs/USER_STORIES.md` · US-70 · Shopping and planning.

Depends on #64.

MoSCoW: Could · Size: S · Order: 49 (proposed; Projects sync pending).

---

<a id="us-71"></a>

### 50 · US-71 — Remove a shopping-list item

**Could · S · Product Backlog · [Issue #66](https://github.com/BnL-Studios/im-hungry/issues/66)**

## Story

**As** a home cook  
**I want** to remove an item I no longer need to buy  
**so that** my list only contains relevant purchases.

## Acceptance criteria

- [ ] I can delete a selected shopping item.
- [ ] The removed item no longer appears on the list, and stored inventory is unchanged.
- [ ] Removing one list item does not remove any other shopping-list entries.

## Notes

Source: `docs/USER_STORIES.md` · US-71 · Shopping and planning.

Depends on #64.

MoSCoW: Could · Size: S · Order: 50 (proposed; Projects sync pending).

---

<a id="us-72"></a>

### 51 · US-72 — Mark a shopping-list item as purchased

**Could · S · Product Backlog · [Issue #67](https://github.com/BnL-Studios/im-hungry/issues/67)**

## Story

**As** a home cook  
**I want** to mark something as purchased  
**so that** I can see what remains to buy.

## Acceptance criteria

- [ ] I can mark an item bought and distinguish it from unpurchased items.
- [ ] Buying an item does not change inventory until an explicit stock-add action.
- [ ] I can clearly distinguish purchased items from remaining items after reopening the list.

## Notes

Source: `docs/USER_STORIES.md` · US-72 · Shopping and planning.

Depends on #64. Purchasing and inventory import are separate explicit actions.

MoSCoW: Could · Size: S · Order: 51 (proposed; Projects sync pending).

---

<a id="us-42"></a>

### 52 · US-42 — Add missing ingredients to a shopping list

**Could · M · Product Backlog · [Issue #68](https://github.com/BnL-Studios/im-hungry/issues/68)**

## Story

**As** a home cook  
**I want** to transfer missing recipe ingredients to a shopping list  
**so that** I know what to buy.

## Acceptance criteria

- [ ] I can explicitly add missing ingredients from a recipe.
- [ ] Items appear with useful amounts where known.
- [ ] If all ingredients are already available, the app does not create unnecessary shopping-list entries.

## Notes

Source: `docs/USER_STORIES.md` · US-42 · Shopping and planning.

Depends on #63 and shopping-list creation (#64). Marking a shopping item purchased (#67) does not silently increase stock.

MoSCoW: Could · Size: M · Order: 52 (proposed; Projects sync pending).

---

<a id="us-89"></a>

### 53 · US-89 — See how long I have been cooking

**Could · S · Product Backlog · [Issue #170](https://github.com/BnL-Studios/im-hungry/issues/170)**

## Story

**As** a home cook  
**I want** to see the elapsed time since I started cooking  
**so that** I can keep track of the total time spent on a meal.

## Acceptance criteria

- [ ] The stopwatch starts at zero on starting a cooking session and remains visible while navigating steps.
- [ ] Elapsed time remains accurate when the app is briefly backgrounded.
- [ ] Finishing or abandoning a session stops the counter; a new session starts at zero.
- [ ] The stopwatch is independent of per-step countdown timers (#74).

## Notes

US-89 · Cooking and stock deduction.

Depends on #36 and #73.

MoSCoW: Could · Size: S · Order: 53 (proposed; Projects sync pending).

---

<a id="us-88"></a>

### 54 · US-88 — See useful tips for individual cooking steps

**Could · M · Product Backlog · [Issue #169](https://github.com/BnL-Studios/im-hungry/issues/169)**

## Story

**As** a home cook  
**I want** to receive an optional practical tip alongside a cooking step  
**so that** I can avoid common mistakes and recognise when food is ready.

## Acceptance criteria

- [ ] Bob can return an optional tip covering technique, timing, texture or doneness where genuinely useful.
- [ ] Tips appear separately from instructions in cooking mode and do not duplicate or contradict them.
- [ ] Steps without tips and older recipes still display normally; tips never replace required safety or cooking instructions.

## Notes

US-88 · Cooking and stock deduction.

Depends on #73; related to #23.

MoSCoW: Could · Size: M · Order: 54 (proposed; Projects sync pending).

---

<a id="us-85"></a>

### 56 · US-85 — See helpful illustrations for cooking steps

**Could · L · Product Backlog · [Issue #157](https://github.com/BnL-Studios/im-hungry/issues/157)**

## Story

**As** a home cook  
**I want** to see an appropriate illustration alongside a cooking instruction  
**so that** I can understand unfamiliar actions more easily.

## Acceptance criteria

- [ ] Cooking mode displays an illustration for a step when a suitable reusable asset exists.
- [ ] The recipe generation request includes the full available catalogue of stable IDs and short descriptions (not image files); Bob selects a stable illustration ID for each relevant step; unknown or inappropriate IDs are rejected and the text remains usable.
- [ ] Assets cover common actions, techniques, equipment and utensils, and are not generated afresh for every recipe.
- [ ] Existing recipes without illustration IDs continue to work.

## Notes

US-85 · Cooking and stock deduction.

Depends on #73; catalogue preparation tracked in #176.

MoSCoW: Could · Size: L · Order: 56 (proposed; Projects sync pending).

---

<a id="us-50"></a>

### 57 · US-50 — Search saved recipes

**Could · S · Product Backlog · [Issue #75](https://github.com/BnL-Studios/im-hungry/issues/75)**

## Story

**As** a home cook with many saved recipes  
**I want** to find a saved dish by name  
**so that** I can reuse it quickly.

## Acceptance criteria

- [ ] Saved recipes can be searched by name.
- [ ] Search results only contain recipes from my collection.
- [ ] A search with no results leaves the saved collection intact and shows a clear empty-result message.

## Notes

Source: `docs/USER_STORIES.md` · US-50 · Saved recipes and history.

Depends on #41.

MoSCoW: Could · Size: S · Order: 57 (proposed; Projects sync pending).

---

<a id="us-49"></a>

### 58 · US-49 — Rate a recipe

**Could · M · Product Backlog · [Issue #76](https://github.com/BnL-Studios/im-hungry/issues/76)**

## Story

**As** a returning home cook  
**I want** to give feedback on a recipe I tried  
**so that** future suggestions can better suit my taste.

## Acceptance criteria

- [ ] I can record simple positive or negative feedback against a recipe.
- [ ] The app does not claim the model has learned preferences unless those ratings are actually used.
- [ ] I can change or remove feedback that I previously gave to a recipe.

## Notes

Source: `docs/USER_STORIES.md` · US-49 · Food preferences.

Related to cooked history #44 and personalisation discovery #134.

MoSCoW: Could · Size: M · Order: 58 (proposed; Projects sync pending).

---

<a id="us-81"></a>

### 59 · US-81 — Share a saved recipe

**Could · S · Product Backlog · [Issue #153](https://github.com/BnL-Studios/im-hungry/issues/153)**

## Story

**As** a home cook  
**I want** to share a saved recipe with someone else  
**so that** they can make the same meal.

## Acceptance criteria

- [ ] A saved recipe can be shared with its name, ingredient amounts and ordered steps.
- [ ] The native share sheet is used where supported; cancelling or failing does not change the recipe.
- [ ] Private account, inventory and gallery data are excluded unless explicitly selected in a separate feature.

## Notes

US-81 · Saved recipes and history.

Depends on #40 and #41.

MoSCoW: Could · Size: S · Order: 59 (proposed; Projects sync pending).

---

<a id="us-83"></a>

### 60 · US-83 — Keep a photo diary for a saved recipe

**Could · L · Product Backlog · [Issue #155](https://github.com/BnL-Studios/im-hungry/issues/155)**

## Story

**As** a home cook  
**I want** to save photos and notes from cooking attempts  
**so that** I can revisit how my meals turned out.

## Acceptance criteria

- [ ] I can capture or select photos for separate attempts at a saved recipe and add a short note.
- [ ] Attempts can be revisited and photos removed without changing recipe content or inventory.
- [ ] Photo access and upload/storage failures are handled without losing existing diary entries; photos are private by default.

## Notes

US-83 · Saved recipes and history.

Depends on #40, #41 and #44.

MoSCoW: Could · Size: L · Order: 60 (proposed; Projects sync pending).

---

<a id="us-90"></a>

### 61 · US-90 — Temporarily translate a saved recipe

**Could · L · Product Backlog · [Issue #171](https://github.com/BnL-Studios/im-hungry/issues/171)**

## Story

**As** a home cook  
**I want** to translate a saved recipe into another supported language  
**so that** I can read it in the language I need without changing the original.

## Acceptance criteria

- [ ] I can select a language and request a translation of the name, ingredient names, instructions and tips.
- [ ] Quantities, units, step order, timer durations and illustration references are preserved and validated.
- [ ] The original remains unchanged and accessible; temporary translations are discarded on returning to the original unless explicitly saved through #172.
- [ ] A failure leaves the original accessible and shows a useful error.

## Notes

US-90 · Saved recipes and history.

Depends on #40, #41, #173 and #148.

MoSCoW: Could · Size: L · Order: 61 (proposed; Projects sync pending).

---

<a id="us-91"></a>

### 62 · US-91 — Save and switch between recipe translations

**Could · M · Product Backlog · [Issue #172](https://github.com/BnL-Studios/im-hungry/issues/172)**

## Story

**As** a home cook  
**I want** to save multiple translations alongside a saved recipe  
**so that** I can reopen them without another AI request.

## Acceptance criteria

- [ ] I can explicitly save a translation by language, reopen it and switch back to the original without another AI request.
- [ ] The last selected version is remembered; temporary translations are never saved automatically.
- [ ] I can remove a saved translation without deleting the original; changes to the original mark affected translations stale until refreshed.
- [ ] Language variants preserve recipe structure and inventory references.

## Notes

US-91 · Saved recipes and history.

Depends on #171; related to #152.

MoSCoW: Could · Size: M · Order: 62 (proposed; Projects sync pending).

---

<a id="us-45"></a>

### 64 · US-45 — Exclude dishes I dislike

**Could · M · Product Backlog · [Issue #70](https://github.com/BnL-Studios/im-hungry/issues/70)**

## Story

**As** a home cook  
**I want** to name specific dishes I never want suggested  
**so that** recommendations avoid meals I already know I dislike.

## Acceptance criteria

- [ ] I can maintain a list of excluded dishes or dish types.
- [ ] Suggestions matching those exclusions are filtered or clearly rejected.
- [ ] Removing an excluded dish makes it eligible for future suggestions again.

## Notes

Source: `docs/USER_STORIES.md` · US-45 · Food preferences.

MoSCoW: Could · Size: M · Order: 64 (proposed; Projects sync pending).

---

<a id="us-44"></a>

### 65 · US-44 — Choose a dietary pattern

**Could · L · Product Backlog · [Issue #72](https://github.com/BnL-Studios/im-hungry/issues/72)**

## Story

**As** a home cook with dietary preferences  
**I want** to set the eating pattern I follow  
**so that** recipes better reflect my needs.

## Acceptance criteria

- [ ] Supported patterns can be selected and removed.
- [ ] Generated ingredients are checked against the selected pattern where rules are verifiable; no medical guarantee is implied.
- [ ] If no suitable meal satisfies my selected pattern, the app explains the limitation instead of silently ignoring it.

## Notes

Source: `docs/USER_STORIES.md` · US-44 · Food preferences.

Dietary preferences are not a medical or allergy-safety guarantee; never imply validated allergen avoidance.

MoSCoW: Could · Size: L · Order: 65 (proposed; Projects sync pending).

---

<a id="us-46"></a>

### 66 · US-46 — Describe a custom craving

**Could · S · Product Backlog · [Issue #71](https://github.com/BnL-Studios/im-hungry/issues/71)**

## Story

**As** a home cook  
**I want** to describe my desired meal in my own words  
**so that** I can request something more specific than presets.

## Acceptance criteria

- [ ] I can enter an optional free-text preference.
- [ ] A custom request cannot bypass inventory constraints or required safety checks.
- [ ] Leaving the custom craving blank still lets me request a recipe normally.

## Notes

Source: `docs/USER_STORIES.md` · US-46 · Food preferences.

Deferred free-text preference; must not bypass stock, dietary or safety constraints.

MoSCoW: Could · Size: S · Order: 66 (proposed; Projects sync pending).

---

<a id="us-55"></a>

### 67 · US-55 — Compare a shortlist of meals

**Could · M · Product Backlog · [Issue #77](https://github.com/BnL-Studios/im-hungry/issues/77)**

## Story

**As** a home cook  
**I want** to compare several feasible meal ideas at once  
**so that** I can choose without repeatedly regenerating.

## Acceptance criteria

- [ ] A small list displays distinct recipe summaries with cooking time.
- [ ] Opening a recipe reveals full details, and each option respects inventory rules.
- [ ] If too few feasible recipes exist, the app shows only those it can validate and makes the limitation clear.

## Notes

Source: `docs/USER_STORIES.md` · US-55 · Recipe discovery.

MoSCoW: Could · Size: M · Order: 67 (proposed; Projects sync pending).

---

<a id="us-56"></a>

### 68 · US-56 — Get ingredient substitution ideas

**Could · L · Product Backlog · [Issue #78](https://github.com/BnL-Studios/im-hungry/issues/78)**

## Story

**As** a home cook  
**I want** to see safe, practical substitutes from my inventory  
**so that** I can adapt a recipe when I lack one ingredient.

## Acceptance criteria

- [ ] Suggestions distinguish verified substitutions from uncertain ones.
- [ ] The revised recipe and quantities must be checked again against available stock.
- [ ] If no trustworthy substitution is available, I am told rather than shown an invented alternative.

## Notes

Source: `docs/USER_STORIES.md` · US-56 · Recipe discovery.

Depends on #62; substitutions must be revalidated against quantities and preferences.

MoSCoW: Could · Size: L · Order: 68 (proposed; Projects sync pending).

---

<a id="us-52"></a>

### 69 · US-52 — Scan a barcode to add food

**Could · L · Product Backlog · [Issue #79](https://github.com/BnL-Studios/im-hungry/issues/79)**

## Story

**As** a home cook  
**I want** to scan a product barcode when entering food  
**so that** I can avoid repetitive typing.

## Acceptance criteria

- [ ] A recognised code can prefill available product information for my confirmation.
- [ ] Unrecognised codes allow manual entry; inventory is never changed without my confirmation.
- [ ] Cancelling the scan or confirmation leaves the inventory unchanged.

## Notes

Source: `docs/USER_STORIES.md` · US-52 · Inventory.

MoSCoW: Could · Size: L · Order: 69 (proposed; Projects sync pending).

---

<a id="us-53"></a>

### 70 · US-53 — See optional nutrition estimates

**Could · L · Product Backlog · [Issue #80](https://github.com/BnL-Studios/im-hungry/issues/80)**

## Story

**As** a home cook  
**I want** to see approximate nutrition for a recipe  
**so that** I can make a more informed food choice.

## Acceptance criteria

- [ ] Nutritional values, when available, are clearly labelled estimates and show a basis or source.
- [ ] Missing or unreliable nutritional data is shown as unavailable rather than invented as exact.
- [ ] Nutrition values do not appear as exact figures when the required underlying ingredient data is unavailable.

## Notes

Source: `docs/USER_STORIES.md` · US-53 · Recipe discovery.

MoSCoW: Could · Size: L · Order: 70 (proposed; Projects sync pending).

---

<a id="us-51"></a>

### 71 · US-51 — Put a saved recipe on a weekly meal plan

**Could · L · Product Backlog · [Issue #81](https://github.com/BnL-Studios/im-hungry/issues/81)**

## Story

**As** a home cook  
**I want** to place a saved recipe on a day of the coming week  
**so that** I can plan upcoming meals.

## Acceptance criteria

- [ ] I can assign or remove one saved recipe for a selected day in a simple seven-day view.
- [ ] Planned meals persist without deducting any ingredients until cooking is explicitly confirmed.
- [ ] Removing a planned meal from a day does not delete the saved recipe itself.

## Notes

Source: `docs/USER_STORIES.md` · US-51 · Shopping and planning.

Depends on #40 and #41; shopping-list integration remains separate.

MoSCoW: Could · Size: L · Order: 71 (proposed; Projects sync pending).

---

<a id="us-95"></a>

### 98 · US-95 — Organise inventory by storage zone

**Could · S · Product Backlog · Issue TBD**

## Story

**As** a home cook  
**I want** to assign each item a storage zone  
**so that** I can find food in the fridge, freezer or pantry without scanning the whole list.

## Acceptance criteria

- [ ] Each ingredient can optionally be assigned one storage zone: Fridge, Freezer or Pantry.
- [ ] The inventory can be filtered or grouped by storage zone, and items without a zone remain visible in an unclassified group.
- [ ] Setting or changing a zone never changes stored quantities or availability.

## Notes

US-95 · Inventory.

Complements #57 (food categories). Storage zones are optional and do not replace categories or alter stock.

MoSCoW: Could · Size: S · Order: 98 (proposed; Projects sync pending).

---

<a id="us-96"></a>

### 99 · US-96 — Add ingredients by voice / hands-free

**Could · M · Product Backlog · Issue TBD**

## Story

**As** a home cook with busy or wet hands  
**I want** to dictate ingredients instead of typing them  
**so that** I can record groceries hands-free.

## Acceptance criteria

- [ ] I can dictate one or more ingredients and the recognised speech appears as editable text before it is sent to the review list from #156.
- [ ] The dictated input produces the same reviewable list of names, quantities and units; nothing is saved to inventory without my explicit confirmation.
- [ ] If microphone permission is denied or dictation is unavailable, I see a clear message and can still enter ingredients by typing.

## Notes

US-96 · Inventory.

Builds on #156; reuse its review and confirmation flow and #55 for duplicates.

MoSCoW: Could · Size: M · Order: 99 (proposed; Projects sync pending).

---

<a id="us-97"></a>

### 100 · US-97 — Scan a receipt to bulk-add ingredients

**Could · L · Product Backlog · Issue TBD**

## Story

**As** a home cook  
**I want** to photograph or select a shopping receipt and get its items as ingredient suggestions  
**so that** I can restock my kitchen without entering every purchase by hand.

## Acceptance criteria

- [ ] I can photograph or select one receipt image and receive a reviewable list of probable ingredients with any legible amounts.
- [ ] Uncertain or unreadable entries are clearly flagged for correction, and duplicates follow #55.
- [ ] Only validated, explicitly confirmed entries update inventory; cancelling, an unreadable receipt or an AI failure leaves the pantry unchanged.

## Notes

US-97 · Inventory.

Post-MVP. Reuses the review flow from #93 and #156; receipt images are used only for recognition and never change stock without confirmation.

MoSCoW: Could · Size: L · Order: 100 (proposed; Projects sync pending).

---

## Won't Have — Future vision (13 stories)

<a id="us-57"></a>

### 73 · US-57 — Open a protected administrator area

**Won't · L · Product Backlog · [Issue #82](https://github.com/BnL-Studios/im-hungry/issues/82)**

## Story

**As** a service administrator  
**I want** to access administration separately from the cooking app  
**so that** I can manage the service without exposing private data.

## Acceptance criteria

- [ ] Only authorised administrator accounts can open administration views.
- [ ] When I am signed in as a regular user, administrator information is unavailable to me.
- [ ] An unauthorised visitor sees no administrator-only information.

## Notes

Source: `docs/USER_STORIES.md` · US-57 · Administration and reporting.

MoSCoW: Won't · Size: L · Order: 73 (proposed; Projects sync pending).

---

<a id="us-58"></a>

### 74 · US-58 — View registered users

**Won't · M · Product Backlog · [Issue #83](https://github.com/BnL-Studios/im-hungry/issues/83)**

## Story

**As** a service administrator  
**I want** to see a list and total count of registered accounts  
**so that** I can understand the service's user base.

## Acceptance criteria

- [ ] The list and count reflect registered accounts and support basic filtering.
- [ ] Only essential account metadata is exposed to admins with a legitimate need.
- [ ] A non-administrator cannot browse registered-account information.

## Notes

Source: `docs/USER_STORIES.md` · US-58 · Administration and reporting.

Depends on #82. Show only necessary account information to authorised admins.

MoSCoW: Won't · Size: M · Order: 74 (proposed; Projects sync pending).

---

<a id="us-59"></a>

### 75 · US-59 — See recent account activity

**Won't · M · Product Backlog · [Issue #84](https://github.com/BnL-Studios/im-hungry/issues/84)**

## Story

**As** a service administrator  
**I want** to see when accounts were last active  
**so that** I can assess usage and spot dormant accounts.

## Acceptance criteria

- [ ] Recent activity or last-login indicators are available only to authorised staff.
- [ ] Tracking, retention, and access follow the service's published privacy rules.
- [ ] If an account has never signed in, it is shown as having no recorded login rather than a fabricated date.

## Notes

Source: `docs/USER_STORIES.md` · US-59 · Administration and reporting.

Depends on #82 and #83.

MoSCoW: Won't · Size: M · Order: 75 (proposed; Projects sync pending).

---

<a id="us-60"></a>

### 76 · US-60 — Measure active usage

**Won't · M · Product Backlog · [Issue #85](https://github.com/BnL-Studios/im-hungry/issues/85)**

## Story

**As** a service administrator  
**I want** to see daily or monthly active users  
**so that** I can evaluate whether people return to the app.

## Acceptance criteria

- [ ] The report defines exactly what qualifies as an active user.
- [ ] Metrics can be viewed for a selected time range without exposing ingredient lists or recipe text.
- [ ] When there is no usage data for a period, the report makes that clear rather than implying measured activity.

## Notes

Source: `docs/USER_STORIES.md` · US-60 · Administration and reporting.

Depends on #82.

MoSCoW: Won't · Size: M · Order: 76 (proposed; Projects sync pending).

---

<a id="us-61"></a>

### 77 · US-61 — Measure recipe feature usage

**Won't · M · Product Backlog · [Issue #86](https://github.com/BnL-Studios/im-hungry/issues/86)**

## Story

**As** a service administrator  
**I want** to see how often users request and finish recipes  
**so that** I can identify which parts of the product deliver value.

## Acceptance criteria

- [ ] The report distinguishes generation requests from completed cooking sessions.
- [ ] Counts use aggregated activity and do not require displaying personal pantry contents.
- [ ] A recipe viewed or generated but not completed does not count as a cooked meal.

## Notes

Source: `docs/USER_STORIES.md` · US-61 · Administration and reporting.

Depends on #82 and #44 for reliable completed-cooking events.

MoSCoW: Won't · Size: M · Order: 77 (proposed; Projects sync pending).

---

<a id="us-62"></a>

### 78 · US-62 — See basic usage trends

**Won't · M · Product Backlog · [Issue #87](https://github.com/BnL-Studios/im-hungry/issues/87)**

## Story

**As** a service administrator  
**I want** to compare signups and use over time  
**so that** I can assess adoption and identify changes.

## Acceptance criteria

- [ ] Trends can be reviewed by an authorised admin for a chosen period.
- [ ] Charts show consistent labelled definitions and avoid misleading incomplete periods.
- [ ] Periods with no observations are clearly distinguished from missing or incomplete reporting.

## Notes

Source: `docs/USER_STORIES.md` · US-62 · Administration and reporting.

Depends on #85 and #86.

MoSCoW: Won't · Size: M · Order: 78 (proposed; Projects sync pending).

---

<a id="us-73"></a>

### 79 · US-73 — Create a shared household

**Won't · L · Product Backlog · [Issue #88](https://github.com/BnL-Studios/im-hungry/issues/88)**

## Story

**As** a registered home cook  
**I want** to create a household  
**so that** multiple members can use one common food inventory.

## Acceptance criteria

- [ ] I can create a household and become its owner or initial member.
- [ ] The household has its own persistent inventory, separate from other households.
- [ ] Creating a household does not give its members access to the inventory of unrelated households.

## Notes

Source: `docs/USER_STORIES.md` · US-73 · Households and integrations.

MoSCoW: Won't · Size: L · Order: 79 (proposed; Projects sync pending).

---

<a id="us-64"></a>

### 80 · US-64 — Invite someone to my household

**Won't · L · Product Backlog · [Issue #91](https://github.com/BnL-Studios/im-hungry/issues/91)**

## Story

**As** a household owner  
**I want** to invite a person to our shared food inventory  
**so that** we can collaborate without sharing my account.

## Acceptance criteria

- [ ] I can send or create one limited-purpose invitation to an existing household.
- [ ] Only someone accepting a valid invitation gains membership; expired or invalid invitations grant no access.
- [ ] Accepting an invitation for a different household does not reveal data from other groups.

## Notes

Source: `docs/USER_STORIES.md` · US-64 · Households and integrations.

Depends on #88. Invitation acceptance must be validated before granting household access.

MoSCoW: Won't · Size: L · Order: 80 (proposed; Projects sync pending).

---

<a id="us-63"></a>

### 81 · US-63 — View my household’s shared inventory

**Won't · M · Product Backlog · [Issue #89](https://github.com/BnL-Studios/im-hungry/issues/89)**

## Story

**As** a household member  
**I want** to view our household food inventory  
**so that** I know what food is available to everyone.

## Acceptance criteria

- [ ] When I belong to a household, I can open its existing shared ingredient list.
- [ ] People who are not authorised household members cannot read that inventory.
- [ ] If I do not belong to any household, I see a helpful explanation instead of someone else's food list.

## Notes

Source: `docs/USER_STORIES.md` · US-63 · Households and integrations.

Depends on #88 and #91 for non-owner members.

MoSCoW: Won't · Size: M · Order: 81 (proposed; Projects sync pending).

---

<a id="us-74"></a>

### 82 · US-74 — Update shared household stock

**Won't · M · Product Backlog · [Issue #90](https://github.com/BnL-Studios/im-hungry/issues/90)**

## Story

**As** a household member with edit access  
**I want** to change a shared ingredient amount  
**so that** other members see our current stock.

## Acceptance criteria

- [ ] An authorised member can save a quantity update to the shared inventory.
- [ ] Other members reading the household inventory see the latest committed change; outsiders cannot update it.
- [ ] An invalid update to shared stock is rejected and the previously saved amount is preserved.

## Notes

Source: `docs/USER_STORIES.md` · US-74 · Households and integrations.

Depends on #89; concurrent edits must not silently overwrite another member's changes.

MoSCoW: Won't · Size: M · Order: 82 (proposed; Projects sync pending).

---

<a id="us-75"></a>

### 83 · US-75 — Remove a household member

**Won't · M · Product Backlog · [Issue #92](https://github.com/BnL-Studios/im-hungry/issues/92)**

## Story

**As** a household owner  
**I want** to remove a person from my household  
**so that** people who leave no longer have access to our stock.

## Acceptance criteria

- [ ] I can revoke a member’s household access after confirming the action.
- [ ] Revoked members cannot read or update the household inventory.
- [ ] Removing a member does not delete the household inventory or the remaining members.

## Notes

Source: `docs/USER_STORIES.md` · US-75 · Households and integrations.

Depends on #88 and #91.

MoSCoW: Won't · Size: M · Order: 83 (proposed; Projects sync pending).

---

<a id="us-66"></a>

### 84 · US-66 — Import inventory candidates from one supported shopping file

**Won't · L · Product Backlog · [Issue #94](https://github.com/BnL-Studios/im-hungry/issues/94)**

## Story

**As** a home cook  
**I want** to import purchases from a supported file  
**so that** adding groceries takes less time.

## Acceptance criteria

- [ ] One clearly documented input format (such as a simple CSV with names and quantities) can be previewed before import.
- [ ] Unrecognised entries can be corrected or excluded; only confirmed entries update inventory.
- [ ] Cancelling an import preview leaves the current inventory exactly as it was.

## Notes

Source: `docs/USER_STORIES.md` · US-66 · Inventory.

MoSCoW: Won't · Size: L · Order: 84 (proposed; Projects sync pending).

---

<a id="us-98"></a>

### 101 · US-98 — Import my own recipes (URL or text)

**Won't · L · Product Backlog · Issue TBD**

## Story

**As** a home cook  
**I want** to import a recipe I found elsewhere  
**so that** I can keep my own recipes alongside the ones Bob suggests.

## Acceptance criteria

- [ ] I can paste a recipe URL or recipe text and preview a structured draft (title, ingredients and ordered steps) before anything is saved.
- [ ] An invalid or unsupported source shows a clear error and saves nothing.
- [ ] Imported recipes are not automatically linked to pantry availability or stock deduction; that remains a separate explicit flow.

## Notes

US-98 · Saved recipes and history.

Future vision. Related to saved recipes (#40, #41) and natural-language entry (#156).

MoSCoW: Won't · Size: L · Order: 101 (proposed; Projects sync pending).

---

