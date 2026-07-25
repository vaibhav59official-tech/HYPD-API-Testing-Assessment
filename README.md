# JSONPlaceholder API Test Suite (Playwright)

Automated API test suite for `https://jsonplaceholder.typicode.com`, built with
**Playwright's built-in API testing support** (`request` fixture) and TypeScript.

## Framework choice

**Playwright** (`@playwright/test`) was chosen because:

- It provides a first-class `APIRequestContext` for pure API testing — no browser
  needs to launch, so tests run fast.
- Native TypeScript support, a solid assertion library (`expect`), and multiple
  built-in reporters (list, HTML, JUnit) ship out of the box.
- One tool covers both the mandatory JSONPlaceholder suite and, if added later,
  browser-based or ReqRes-authenticated flows, without switching stacks.

Alternatives like REST Assured (Java) or raw `fetch` + Jest were considered, but
Playwright offers the best balance of speed, reporting, and CI integration for
this assignment.

## Project architecture

```
api-tests/
  README.md
  package.json
  playwright.config.ts
  tsconfig.json
  config/
    env.json                  # JSONPlaceholder base URL
    reqres.json               # ReqRes base URL and collection slug (no secrets)
  tests/
    posts.spec.ts             # posts CRUD, schema, data-driven ownership
    comments.spec.ts          # nested vs query-param equivalence + schema
    users.spec.ts             # user list/single + nested address/company schema
    todos.spec.ts             # todo list/single + schema/business rules
    negative.spec.ts          # 5 negative scenarios
    reqres/
      auth-negative.spec.ts   # missing/invalid API key (always runs)
      products-crud.spec.ts   # authenticated CRUD on products collection
  schemas/
    post.schema.json
    comment.schema.json
    user.schema.json
    todo.schema.json
  utils/
    apiClient.ts              # reusable client for JSONPlaceholder
    reqresClient.ts           # reusable authenticated client for ReqRes (x-api-key)
    reqresConfig.ts           # reads REQRES_API_KEY from environment
    schemaValidator.ts        # ajv-based JSON schema validation helper
    assertions.ts             # shared assertion helpers (Content-Type, types, etc.)
  data/
    postUserData.json         # data-driven test data (postId -> expectedUserId)
  docs/
    playwright-report-sample.png
  .github/workflows/
    api-tests.yml             # optional CI bonus
  reports/                    # generated after running tests (gitignored)
```

**Design layers:**

| Layer | Purpose |
|---|---|
| `tests/` | Spec files — assertions, business rules, negative cases |
| `utils/apiClient.ts` | Single entry point for all HTTP calls (no raw `request.get` in tests) |
| `schemas/` | JSON Schema contracts validated via `ajv` |
| `data/` | Externalized inputs for data-driven tests |
| `config/` | Environment-level settings (base URL) |
| `playwright.config.ts` | Reporters, timeouts, global headers |

## Prerequisites

- Node.js 18+ (Node 20 recommended)
- npm (comes with Node)

## Verified on

- macOS
- Node 22
- Playwright 1.62.0 (`@playwright/test` ^1.47.0)

## Setup

```bash
npm install
npx playwright install   # optional — browsers not required for API-only tests
```

Copy `.env.example` to `.env` and add your ReqRes manage key **only if** you want to
run the authenticated CRUD bonus tests locally. Playwright loads `.env` automatically
via `dotenv` in `playwright.config.ts` — no manual `export` needed.

```bash
cp .env.example .env
# Edit .env and set:
# REQRES_API_KEY=pro_your_manage_key
# REQRES_PROJECT_ID=40465   # optional, from your ReqRes dashboard
```

`npm install` pulls in `@playwright/test`, `ajv` (JSON Schema validation), and
TypeScript. The `npx playwright install` step downloads browser binaries; it is
**not required** for this suite since we only use the API request context, but
is included for completeness and needed if you open the HTML report via
`playwright show-report`.

## Running the tests

```bash
npm test
```

This runs `playwright test`, which:

- Executes every spec under `tests/`
- Prints a readable pass/fail list to the terminal
- Writes an HTML report to `reports/html/`
- Writes a JUnit XML report to `reports/junit/results.xml`
- **Fails the process (non-zero exit code) if any test fails**, so it works
  correctly in CI.

Other useful commands:

```bash
npm test                  # JSONPlaceholder + ReqRes negative tests (CRUD skips without key)
npm run test:reqres       # ReqRes suite only
npm run report                              # open the HTML report in a browser
npx playwright test tests/negative.spec.ts  # run a single file
npx playwright test --ui                    # Playwright UI mode
npm run test:headed                         # interactive Playwright UI (no browser for API tests)
npm run test:debug                          # step-through debug mode
```

## Report generation

Reports are produced automatically on every `npm test` run:

| Reporter | Output |
|---|---|
| List (console) | Terminal stdout |
| HTML | `reports/html/index.html` |
| JUnit XML | `reports/junit/results.xml` |

To open the HTML report after a run:

```bash
npm run report
```

## Sample report

**HTML report:**

```
reports/html/index.html
```

**JUnit report:**

```
reports/junit/results.xml
```

Screenshot from a successful run:

![Playwright HTML report sample](docs/playwright-report-sample.png)

## Test coverage summary

| Area | Coverage |
|---|---|
| Resources | `/posts`, `/comments`, `/users`, `/todos` (via nested and top-level routes) |
| Methods | GET, POST, PUT, PATCH, DELETE |
| Assertions | Status codes, response body values, headers (`Content-Type: application/json` on all successful GETs), data types, business rules (e.g., `userId` ownership, `id > 0`) |
| Contract checks | JSON Schema validation (via `ajv`) for Post, Comment, User, and Todo objects, including nested `address`/`company` for User |
| Negative testing | 5 scenarios: non-existent id, invalid endpoint, non-numeric id, missing required fields on create, invalid data types on create |
| Data-driven testing | `data/postUserData.json` drives one parameterized test per row, verifying post-to-user ownership without copy-pasted test bodies |
| Reporting | List (console), HTML (`reports/html`), JUnit XML (`reports/junit/results.xml`) |
| ReqRes bonus | API-key negative tests (401/403), authenticated products CRUD (create/read/update/delete) |

## ReqRes bonus suite

Optional authenticated tests against `https://reqres.in` using the **Project API**
(`/api/collections/products/records`). Unlike JSONPlaceholder, ReqRes persists
writes when called with a valid manage key.

### Setup

1. Sign up free at [app.reqres.in](https://app.reqres.in).
2. Go to **API Keys** in the dashboard (not the project overview) and create or copy a **manage key** — CRUD requires write access.
3. Copy the **full** key using the copy button (do not truncate it).
4. Add the key to `.env` (loaded automatically — no manual export needed):

```bash
cp .env.example .env
# Edit .env and paste your full manage key:
# REQRES_API_KEY=your_full_key_here
```

If you get `403 invalid_api_key`, regenerate the key on the API Keys page and try again.

### Run

```bash
npm run test:reqres          # ReqRes tests only
npm test                     # full suite (CRUD tests auto-skip without key)
```

### What is covered

| Test file | Requires key? | Coverage |
|---|---|---|
| `tests/reqres/auth-negative.spec.ts` | No | Missing `x-api-key` → 401, invalid key → 403 |
| `tests/reqres/products-crud.spec.ts` | Yes | POST → GET → PATCH → DELETE → GET 404 |

The `ReqResClient` (`utils/reqresClient.ts`) attaches `x-api-key` automatically on
every request. The key is read exclusively from `REQRES_API_KEY`.

## Assumptions

- JSONPlaceholder is a **public, unauthenticated** fake REST API — no API key or
  auth headers are needed.
- **Writes are not persisted.** `POST`, `PUT`, `PATCH`, and `DELETE` return
  success responses but do not change server-side state. Tests assert the
  *observed response* only and do not assume subsequent `GET` calls reflect
  the mutation (see the DELETE test in `posts.spec.ts`).
- **DELETE returns `{}`.** Observed behavior: `DELETE /posts/:id` responds with
  status `200` and an empty JSON object `{}`, not `204 No Content`.
- **Negative tests reflect observed behavior, not idealized behavior.** For
  example, `GET /posts/abc` returns `404` (not `400`), and `POST /posts` with
  missing/invalid fields still returns `201` because the API does not validate
  payloads. Each case is documented in code comments next to the assertion.
- **Comment equivalence** (`GET /posts/1/comments` vs `GET /comments?postId=1`)
  compares arrays after sorting by `id`, since ordering is not guaranteed.

## Known limitations

- JSONPlaceholder mutation endpoints are faked — data is never actually created,
  updated, or deleted on the server.
- ReqRes CRUD tests require a valid `REQRES_API_KEY` and are skipped when the
  variable is unset (e.g. in CI without secrets).
- ReqRes free tier has a daily request limit (250/day).

## CI (optional bonus)

`.github/workflows/api-tests.yml` runs on every push/PR to `main`: installs
dependencies, runs `npx playwright test`, uploads the HTML and JUnit reports as
build artifacts, and fails the build if any test fails.
