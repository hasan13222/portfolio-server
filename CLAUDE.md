# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

The REST backend (`/api/...`) for two other repos that sit next to this one:
- **portfolio** (Next.js public site) reads every content endpoint through `getData()`, which takes the response's `data` field.
- **portfolio-dashboard** (Vite + React admin) reads and writes the same endpoints through RTK Query (`src/redux/api/*`), and logs in through `/api/auth/login`.

**The response shape is a contract with both clients.** Changing a status code, a field name or the `{ success, statusCode, message, data }` envelope can break them. Update the tests on purpose when you change the contract, and say which client is affected.

Deployed on Vercel from GitHub. `vercel.json` points `@vercel/node` at `src/server.ts`, which it compiles itself. With a `builds` key Vercel ignores the project's build command, so never point it at `dist/`: `dist/` is gitignored, a git deploy has no such file, and every route 404s.

## Commands

```bash
npm run dev            # ts-node-dev with reload, needs .env (DB_URL etc.)
npm run build          # tsc -> dist/ (compiles src/ only)
npm run lint           # ESLint 9 flat config (eslint.config.mjs) over src/ and tests/
npm run typecheck      # tsc -p tsconfig.check.json (src + tests, no emit)
npm test               # Vitest, offline, in-memory MongoDB
npm run test:coverage  # same, with coverage thresholds
```

**Testing rules:**
- Before finishing a task that changes code, run `npm run lint`, `npm run typecheck` and `npm test`, and fix any failures. CI (`.github/workflows/ci.yml`) runs lint, typecheck, `test:coverage` and build on every PR and push to `main`.
- Tests live in `tests/` and run against the real `app` from `src/app.ts` with supertest. `tests/setup.ts` starts a `mongodb-memory-server` per test file, empties every collection after each test, and sets the env vars (`ACCESS_TOKEN_SECRET_KEY=test-secret`, `SALT=4`) before the config loads. Never point tests at a real database.
- A feature or bug fix isn't done without tests. For a bug fix, first add a test that reproduces it.
- The list modules (education, experience, skills, projects) share one contract suite, `describeCrudModule` in `tests/helpers/crud.ts`. A new list module should get a `describeCrudModule(...)` call in `tests/crud.modules.test.ts`.
- Coverage thresholds are in `vitest.config.ts`. Don't lower them to make CI pass; write the missing tests.
- Known bugs are pinned as `it.fails(...)` with a `KNOWN BUG` comment. When you fix one, turn it into a plain `it(...)`.

## Architecture

Express 4 + Mongoose 8 + TypeScript (CommonJS). `src/server.ts` connects to Mongo and listens; `src/app.ts` builds and exports the app without listening, which is what tests import.

- **Modules** in `src/app/modules/<name>/`: `*.route.ts` → `*.controller.ts` (wraps handlers in `catchAsync`, replies with `sendResponse`) → `*.service.ts` (Mongoose calls) → `*.model.ts`. Routers are mounted in `src/app/routes/index.ts`.
- **List modules** (`/education`, `/experience`, `/skills`, `/projects`): `GET /`, `POST /`, `PATCH /:id`, `DELETE /:id`.
- **Projects visibility and order:** each project has `isActive` (default `true`) and `order` (lower first, ties by `_id`). The public `GET /projects` returns only projects whose `isActive` is not `false` (legacy documents without the field count as active), sorted by order: that is what the portfolio site shows. `GET /projects/all` (token) returns every project for the dashboard. `PATCH /projects/reorder` (token, zod via `validateRequest`) takes `{ ids }` naming every project exactly once, sets `order` to each index, and returns the full sorted list; anything else is a 400. A new project gets `max(order) + 1`. Hide/show goes through the plain `PATCH /:id` with `{ isActive }`. `/reorder` must stay registered before `/:id`.
- **Single-document modules** (`/about/personal-details`, `/dashboard/summary`): `GET` returns the one document; `POST` creates it the first time and updates it after that.
- **Auth** (`/auth/register`, `/auth/login`): bcrypt + JWT (`{ email, role }`, no expiry). `verifyToken(...roles)` (Bearer header) and `verifyCookieToken(...roles)` (`token` cookie) are in `src/app/middleware/auth.ts`.
- **Every write route (POST/PATCH/DELETE) requires `verifyToken()`**, and so does `/auth/register`, so only a logged-in user can create accounts. GETs, `/auth/login` and `POST /contact` stay public: the portfolio site reads without a token. Any role may write, because register always creates `role: "user"` (the owner's account included). A new write route must add `verifyToken()` and a "without a token is 401" test; `describeCrudModule` already includes one. Tests get a token from `seedOwner()` in `tests/helpers/auth.ts`.
- **Contact** (`POST /contact`) is the one public write route, on purpose: site visitors have no token. It validates with zod (`contact.validation.ts`), saves to the `contact_messages` collection first, then emails the owner (visitor as `replyTo`) and sends the visitor a fixed auto-reply that carries none of their input. A failed email doesn't fail the request; the `notified` / `autoReplied` flags record what went out. A filled `website` honeypot gets a fake 201 and nothing is stored or sent. `express-rate-limit` allows 5 per IP per hour (per instance on Vercel), which relies on `app.set("trust proxy", 1)`. Mail goes through `src/app/utils/mailer.ts` (Gmail SMTP). Env: `SMTP_USER`, `SMTP_PASS` (a Gmail App Password), `CONTACT_TO_EMAIL` (defaults to `SMTP_USER`), optional `CONTACT_FROM_NAME`, `SMTP_HOST`, `SMTP_PORT`. Tests mock `nodemailer` and give each request its own `X-Forwarded-For` IP so the rate limit doesn't trip.
<<<<<<< Updated upstream
=======
- **Chat** (`POST /chat`) is the second public write-style route: the portfolio's chat bubble sends `{ messages: [{ role: "user"|"assistant", content }] }` (1–20 messages, ≤1000 chars each, last one from the user; the server keeps no state) and gets `200` with `data: { reply }`. It uses the Vercel AI SDK (`ai`, v7): `generateText` with read-only tools in `chat.tools.ts` (`get_projects`, `get_skills`, `get_experience`, `get_education`, `get_about`), which reuse the public services and return allow-listed fields only (no hidden projects; no phone, address, email or birth date). There is no write tool and no free-form query. The model comes from a provider registry (`chat.model-registry.ts`) and `CHAT_MODEL=provider:model` (e.g. `google:gemini-3.5-flash-lite`), so switching models is an env change. A new provider is `npm i @ai-sdk/<provider>` plus one line in the registry. Gemini reads `GOOGLE_GENERATIVE_AI_API_KEY`. A missing or unknown `CHAT_MODEL`, or any model/provider error, gives a 503 (details only in the server log), and only the chat is affected. Tool results are capped (`MAX_TOOL_ITEMS` = 30 items, `MAX_TEXT_CHARS` = 500 per long text field) because every later step resends them, and each answer logs `chat: usage` (steps and summed input/output tokens) with `console.info`. Rate limit: 20 per IP per hour. `tests/setup.ts` blanks `CHAT_MODEL` and the Gemini key so a developer's `.env` can't reach tests. Tests mock `getChatModel` with `MockLanguageModelV4` from `ai/test`, so they never call a provider.
- **ESM packages from CommonJS:** `ai` and `@ai-sdk/*` ship only as ES modules, and this build is CommonJS. Load them only with `import()` (see `chat.model-registry.ts`, `chat.service.ts`); a value import such as `import { generateText } from "ai"` compiles to `require()`, which Vercel's runtime refuses (`ERR_REQUIRE_ESM`) even where local Node accepts it. Type imports need `with { "resolution-mode": "import" }`. `tsconfig.json` uses `"module": "node16"` so `tsc` keeps `import()` as is (with `commonjs` it rewrites it to `require()`). `package.json` `engines` pins Node `22.x`: an open range like `>=22.12` makes Vercel run the newest Node, which removed `buffer.SlowBuffer`, and `jsonwebtoken`'s dependency `buffer-equal-constant-time` crashes at startup.
>>>>>>> Stashed changes
- Register and login strip `password` from `data` (`toObject()` + destructure; `delete` on a mongoose document does nothing).
- **Errors:** throw `AppError(status, message)`. `globalErrorHandler` turns zod errors, Mongoose `ValidationError` and `CastError` into 400s with `errorSources: [{ path, message }]`, and jsonwebtoken errors (bad signature, malformed, expired) into 401; anything else uses `err.statusCode` or 500.
- **CORS** allowlist is in `src/app.ts` (dashboard and portfolio hosts plus localhost 5173/3000). A new client host has to be added there; `tests/app.test.ts` pins the list.

## Contract quirks (current behaviour, pinned by tests)

- GET endpoints answer **201**, not 200.
- `sendResponse` replaces the message with `"Data not Found"` when `data` is `null` or `[]`.
- `PATCH` returns the document **before** the update (`findByIdAndUpdate` without `{ new: true }`).
- `DELETE` of an unknown id is a 200 with `data: null`.
- Experience `end_date` is declared `[String, Date]`, which Mongoose stores as an **array of strings** (`"Present"` → `["Present"]`).

## Security gaps to know about

- Tokens never expire (`jwt.sign` ignores `ACCESS_TOKEN_EXPIRY_TIME`). Adding an expiry needs the dashboard to handle a 401 by sending the user back to login.
- Login answers 404 for an unknown email and 400 for a wrong password, which tells an attacker which emails exist.

## Git workflow

- **Never commit or push automatically.** Before any `git commit`, `git push` or `gh pr create`, stop, show what will be committed or pushed, and ask the user for explicit consent. Approval for one commit or push does not carry over to the next.
- **Never merge.** Do not run `git merge`, `gh pr merge`, or any API/MCP call that merges a branch or pull request. The user merges themselves. When work is ready, say so and leave the merge to them.
- A global PreToolUse hook (`~/.claude/hooks/block-merge.sh`) enforces the no-merge rule, and the user-level `~/.claude/settings.json` requires a permission prompt for `git commit`, `git push` and `gh pr create`.
