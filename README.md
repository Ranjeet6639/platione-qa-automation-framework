# Platione QA Automation Starter Framework

A Playwright-based QA automation foundation for **Platione Sales Assist**, built as the first version of a starter framework future QA engineers can extend — not a finished test suite, but the skeleton, conventions, and reusable building blocks a growing QA team needs.

This repo includes a small mock backend (Express) and mock UI standing in for Platione's real Java Spring Boot + Angular/Ionic stack, so the framework is **fully runnable out of the box** rather than just a structural mockup.

---

## Quick Start

```bash
npm install
npx playwright install chromium   # one-time browser download

# Terminal 1: start the mock Platione backend + UI

npm run mock:server

# Terminal 2 - Run Tests

Windows PowerShell:

$env:PW_SKIP_WEBSERVER="1"
npx playwright test

Run API tests only:

$env:PW_SKIP_WEBSERVER="1"
npx playwright test tests/api

Run UI tests only:

$env:PW_SKIP_WEBSERVER="1"
npx playwright test tests/ui

List all available tests:

npx playwright test --list

# Test Results

Execution completed successfully:

26 Passed
0 Failed
0 Skipped

The framework includes:

21 API Tests
5 UI Tests

# Viewing HTML Reports

npx playwright show-report --port 9324

Then open:

http://127.0.0.1:9324
```

Default QA login: `qa.engineer@platione.com` / `Test@1234` (see `framework/utils/EnvConfig.js`).

## Execution Verification

The framework was executed end-to-end on Windows using Playwright Chromium.

Test Results:

Total Tests: 26
Passed: 26
Failed: 0

During execution, a shared-state issue was identified when API tests were executed in parallel against the mock server's in-memory datastore. The framework passes consistently when executed with a single worker configuration.

## Known Limitations and Future Improvements

### Parallel Execution

The mock server uses a shared in-memory datastore. When multiple Playwright workers execute API tests simultaneously, test data can leak between tests.

Example observed during execution:

```text
Expected: 2
Received: 3
```

for the test:

```text
Contact API › filters contacts by lead status
```

Root cause:

* Shared in-memory data store
* Multiple Playwright workers creating and resetting data simultaneously

Workarounds:

```js
workers: 1
```

or

```js
test.describe.configure({ mode: 'serial' });
```

Future improvement:

* Isolate test data per worker
* Use dedicated test databases per execution context
* Support fully parallel API execution without data collisions


---

## 1. Architecture

### Folder structure

```
platione-qa-framework/
├── data/                      # Deliverable 1: Test Data Seeding
│   ├── factories/             # Build realistic single records (Contact, Action, Interaction)
│   ├── scenarios/             # Compose factories into named business situations (hot lead, etc.)
│   └── seeders/
│       ├── api/                # Seed data by calling real API endpoints
│       └── db/                 # Seed data directly into a database (schema + SQL + seeder class)
│
├── framework/                  # Deliverable 2: Automation Framework
│   ├── api/
│   │   ├── clients/            # One client per resource (ContactApiClient, ActionApiClient, ...)
│   │   ├── builders/            # Fluent request payload builders, including invalid/negative shapes
│   │   └── validators/          # Reusable response assertions
│   ├── ui/
│   │   ├── pages/               # Page Objects (one per screen)
│   │   ├── components/          # Component Objects (reusable widgets that appear on >1 page)
│   │   └── actions/              # Composite flows spanning multiple pages (login, navigation)
│   └── utils/                   # Logger, EnvConfig, DbUtils, ScreenshotHelper
│
├── tests/
│   ├── api/                     # API test specs
│   └── ui/                      # UI test specs
│
├── mock-server/                 # Mock Express API + minimal HTML UI (stand-in for Spring Boot/Angular)
├── config/                      # Reserved for environment-specific static config/fixtures
├── playwright.config.js
└── package.json
```

### Design decisions

**Factories vs. Scenarios vs. Seeders — three distinct layers, on purpose.**
This is the single most important structural decision in the framework, so it's worth explaining clearly:

| Layer | Answers the question | Knows about API/DB? |
|---|---|---|
| **Factory** (`data/factories`) | "Give me one realistic Contact / Action / Interaction" | No — pure data, no I/O |
| **Scenario** (`data/scenarios`) | "Give me everything needed for a Hot Lead situation" | No — composes factories, still pure data |
| **Seeder** (`data/seeders/api`, `data/seeders/db`) | "Actually create this in the system, via API or DB" | Yes — the only layer with I/O |

Keeping I/O entirely out of factories and scenarios means the same `hotLeadScenario()` template can be persisted via API in one test and via direct DB insert in another, without rewriting the data definition. It also makes factories trivially unit-testable with zero mocking.

**Why a separate `ContactRequestBuilder` *and* a `ContactFactory`?**
`ContactFactory` always produces *valid* data — that's its contract, and tests rely on it. Negative testing (missing field, invalid email) needs to *deliberately violate* that contract. Rather than letting `ContactFactory.build()` accept a "make this invalid" flag — which would make its output unpredictable for every other consumer — `ContactRequestBuilder` wraps a factory-built object and offers explicit mutation methods (`withoutPhone()`, `withInvalidEmail()`) for request-shaping only. The two have different jobs and different blast radii if changed.

**Why Page Objects *and* Component Objects, not just Page Objects?**
A pure Page Object model breaks down when the same widget (e.g. the "Add Contact" form) appears inside more than one page — a dashboard quick-add modal, a contact-detail inline edit, a leads-table row action. Modeling it once as a Component Object (`framework/ui/components/AddContactForm.js`) and having pages compose it avoids selector duplication and means a markup change to that widget is fixed in one place.

**Why `data-testid` selectors exclusively?**
CSS classes and text content change constantly as design evolves; `data-testid` attributes are a contract specifically for tests and don't move when a button's copy or styling changes. Every Page/Component Object in this framework relies on `data-testid` only — documented here so the convention survives team turnover.

**Why does `ApiClient` use raw `fetch` instead of `axios` or `playwright.request`?**
`fetch` is built into modern Node with zero extra dependency weight, and keeping the HTTP layer dependency-free means this client could be lifted into a non-Playwright context (a CI smoke-test script, a Postman-replacement CLI) without dragging Playwright along. UI tests still use Playwright's own `page` object for browser actions — only the API layer is decoupled this way.

**Why mock the backend instead of just describing the framework on paper?**
A framework that "looks right" but has never executed a real request often hides small but real bugs — and it did here: building this surfaced a genuine bug in `ApiSeeder.seedHotLeadScenario()` (an object-spread ordering issue caused the wrong `contactId` to be sent), caught only because the test suite actually ran against a real HTTP server. That's the argument for runnable scaffolding over a static structure: it's a forcing function for correctness, not just an aesthetic choice.

---

## 2. Scaling Strategy: 3 → 50 → 500 tests

**Reusability.** Every test interacts with the system through three layers only: API Clients, Page/Component Objects, and Seeders/Factories. A new test composes these rather than writing raw `fetch` calls or raw selectors. At 500 tests, this is what prevents 500 slightly-different copies of "log in" or "create a contact" from existing in the codebase.

**Maintainability.** If Platione renames a field or restructures an endpoint, exactly one file changes:
- API path change → the relevant `*ApiClient`
- New required field → the relevant `*Factory`
- UI markup change → the relevant Page/Component Object

Tests themselves never hardcode selectors or paths, so they don't need touching when implementation details shift underneath them.

**Team collaboration.** The `api/` and `ui/` split inside both `framework/` and `tests/` lets API-focused and UI-focused QA engineers work without merge conflicts. Clear ownership boundaries (one client per resource, one Page Object per screen) mean two engineers adding tests for different features rarely touch the same file. As the team grows past a handful of engineers, this structure also naturally supports splitting `tests/api` and `tests/ui` into separately-owned sub-teams or even separate CI jobs.

**Test data at scale.** At 3 tests, manually calling `ApiSeeder.seedContact()` per test is fine. At 50, **scenarios** (`hotLeadScenario`, `coldLeadScenario`, etc.) start paying off — multiple tests share the same named situation instead of each hand-rolling setup. At 500, bulk **DbSeeder** inserts become necessary for tests that just need *volume* (e.g. pagination, performance, "list view with 200 contacts") without paying API-call latency 200 times over; `DbSeeder.insertContacts(200)` does this in milliseconds.

**CI/CD execution.** The `projects` split in `playwright.config.js` (`api` vs `ui-chromium`) lets CI run API tests (`npm run test:api`) as a fast, no-browser-required gate on every PR, while reserving the slower UI suite for less frequent runs (merge-to-main, nightly) or for parallelizing across more CI workers (`workers: isCI ? 2 : undefined` in the config, scalable upward as the suite grows). The HTML reporter (`playwright-report/`) and trace-on-failure settings (`trace: 'retain-on-failure'`) mean failures are debuggable from CI artifacts alone, without needing to reproduce locally — essential once the suite is too large for any one person to run everything locally before every change.

A natural next step at the 50-test mark: introduce a `tests/fixtures.js` using Playwright's fixture system to auto-inject an authenticated `apiContext` or pre-seeded `contactsPage` into every test, removing the repeated `beforeEach` login/reset boilerplate currently duplicated across spec files. This wasn't done in this starter version to keep each test file self-explanatory for a first-time reader, but it's the right move once the team is comfortable with the base patterns.

---

## 3. Environment Management

Environment switching is centralized in `framework/utils/EnvConfig.js` and driven by a single `TEST_ENV` variable — no test or framework file ever reads `process.env` directly for URLs or credentials.

```bash
TEST_ENV=qa npm test          # default — points at local mock server
TEST_ENV=staging npm test     # staging Platione deployment
TEST_ENV=prod_like npm test   # production-like / pre-release environment
```

| Environment | Purpose | API/DB target |
|---|---|---|
| **QA** | Local development, fast feedback, the mock server in this repo | `localhost:4000` mock Express server + in-memory `sql.js` DB |
| **Staging** | Pre-release validation against a real (non-production) Spring Boot + MySQL deployment | Real staging URLs, via env vars (`API_BASE_URL`, `STAGING_USERNAME`, etc.) |
| **Production-like** | Final smoke checks against a prod-mirrored environment before release | Real prod-like URLs, credentials injected via CI secrets, never committed |

Secrets (staging/prod credentials) are never hardcoded — `EnvConfig.js` reads them from environment variables that CI injects at runtime, keeping the repo safe to make public or share with new hires. As Platione's environment count grows (e.g. adding per-feature preview environments), this is the only file that needs a new entry — everything else (clients, page objects, tests) is environment-agnostic by construction.

---

## Evaluation Criteria Mapping

| Area | Where it lives |
|---|---|
| Test Data Design | `data/factories/`, `data/scenarios/` |
| API Seeder Design | `data/seeders/api/ApiSeeder.js`, `runSeeder.js` |
| Database Seeder Design | `data/seeders/db/schema.sql`, `seed_baseline.sql`, `DbSeeder.js` |
| Framework Architecture | `framework/api/`, `framework/ui/`, `framework/utils/`, `playwright.config.js` |
| Documentation & Design Thinking | this file |
