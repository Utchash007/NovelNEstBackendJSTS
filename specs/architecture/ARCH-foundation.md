# Architecture: Project Foundation

> **Date:** 2026-06-23
> **Phase:** 2 of 5 (System Architecture)
> **Requirements source:** Standalone brief — see Inferred Requirements
> **Type:** infrastructure

## Architecture Summary

This phase establishes the foundational structure of the NovelNest Express.js application, including runtime configuration (TypeScript), persistence layer initialization (Prisma), external service connection singletons (Appwrite), and core Express utilities (error handling, standardized responses).

## Inferred Requirements

| ID  | Inferred Requirement | Source |
|-----|----------------------|--------|
| R1  | Modern TypeScript runtime setup with path aliasing, linting, and strict type safety | [AGENTS.md](file:///d:/NODEJS_Projects/NovelNestBackend/AGENTS.md) §2 & §11 |
| R2  | Prisma ORM setup connected to PostgreSQL database, defining tables with custom mappings (`@map`, `@@map`) | [AGENTS.md](file:///d:/NODEJS_Projects/NovelNestBackend/AGENTS.md) §5 |
| R3  | Appwrite Server SDK initialization (`node-appwrite`) with endpoint, project ID, and secure API key | [AGENTS.md](file:///d:/NODEJS_Projects/NovelNestBackend/AGENTS.md) §4 |
| R4  | Express app skeleton with JSON body parsing, CORS, custom standardized response helpers, and a global error handler | [AGENTS.md](file:///d:/NODEJS_Projects/NovelNestBackend/AGENTS.md) §3 & §9 |

## High-Level Structure

```
NovelNestBackend/
├── prisma/
│   └── schema.prisma         # Prisma Schema Definition
├── src/
│   ├── config/
│   │   ├── index.ts          # Env Var Loader
│   │   ├── database.ts       # Prisma Client Singleton
│   │   └── appwrite.ts       # Appwrite Server SDK Config
│   ├── middleware/
│   │   └── errorHandler.ts   # Centralized Error Handler
│   ├── utils/
│   │   ├── logger.ts         # Winston/Console structured logger
│   │   └── response.ts       # Custom Response Helpers
│   ├── app.ts                # Express application bootstrap
│   └── index.ts              # Entry point starting HTTP server
```

## Tech Choices

| Area | Decision | Alternatives Considered | Rationale |
|------|----------|-------------------------|-----------|
| Runtime | Node.js + TypeScript | Plain Node.js | Strong type safety, autocompletion, and compile-time verification align with project guidelines. |
| Tooling | `tsx` + `typescript` | `ts-node` | `tsx` is significantly faster due to esbuild integration and requires minimal setup. |
| DB Layer | Prisma ORM | TypeORM / Knex / Sequelize | Prisma generates fully typed query results aligned with the `schema.prisma`. |
| Logger | Winston / Custom Logger | Console logs | Proper log levels (INFO, WARN, ERROR) are required for backend reliability. |

## Patterns & Conventions

- **Singleton Pattern:** Used for database client (`PrismaClient`) and external auth SDK client (`Client` from `node-appwrite`) to avoid socket/connection leaks.
- **Unified Errors:** Standardized API errors with status codes mapping to structured responses.
- **Kebab-Case Files:** File naming convention is lowercase with hyphens (e.g., `error-handler.ts`).

## Data Models

Refer to the Prisma schema mapping in [AGENTS.md](file:///d:/NODEJS_Projects/NovelNestBackend/AGENTS.md) §5. This phase will implement the complete initial model definition in `prisma/schema.prisma`.

## API Contracts / Interfaces

No public business API endpoints are exposed in this phase. The only endpoint created is a basic check:
- **`GET /health`** — Checks service health status. Returns: `{ success: true, message: "OK" }`.

## Module Boundaries

| Module / Package | Responsibility | Allowed Dependencies |
|------------------|----------------|----------------------|
| `src/config/` | Environment variables parsing & validation, third-party client instantiations | Only standard and installed SDK packages. |
| `src/utils/` | Shared utilities, logs formatting, responses | Node standard packages. |
| `src/middleware/`| Express middleware interceptors | Express request/response interfaces, config, utils. |

## Change Footprint

### New files / modules

| Path | Purpose | Pattern reference |
|------|---------|-------------------|
| `package.json` | Dependencies and scripts | Node standard |
| `tsconfig.json` | TS compiler rules | TypeScript guidelines |
| `prisma/schema.prisma` | DB schema layout | Prisma docs |
| `src/config/index.ts` | Config loading / Validation | Standard config wrapper |
| `src/config/database.ts` | DB Client | Prisma singleton docs |
| `src/config/appwrite.ts` | Appwrite Client | Appwrite Node SDK docs |
| `src/utils/logger.ts` | Logging wrapper | Standard logger |
| `src/utils/response.ts` | JSON formatter utilities | Standard wrapper |
| `src/middleware/error-handler.ts` | Global Exception Catcher | Express docs |
| `src/app.ts` | Express app middleware binding | Express docs |
| `src/index.ts` | Listener entry point | Express docs |

## Areas of Impact

| Area | Impact | Risk (L/M/H) | Why |
|------|--------|--------------|-----|
| DB Connection | Connecting to PostgreSQL database | M | Database credentials and URL must be correctly configured in `.env`. |
| Appwrite SDK | Loading and validating credentials | M | Invalid config throws on startup; must not expose keys in public repo. |

## Cross-Cutting Concerns

- **Errors:** Handled using custom `AppError` extensions mapping to HTTP status codes.
- **Security:** Helmet/Cors integration in `app.ts` to prevent standard headers exposure.

## Architecture Decisions Log

| # | Decision | Alternatives | Chosen Because | Satisfies REQs |
|---|----------|--------------|----------------|----------------|
| A1| Use Prisma ORM | Raw SQL / pg-promise | Type-safe models mapped directly to PostgreSQL tables. | R2 |
| A2| Singletons for DB & Auth | Re-instantiating clients | Prevent connection leaks and maintain persistent TCP sockets. | R2, R3 |

## Risk & Stress-Test Scenarios

### Forward — runtime failure scenarios

| Scenario | How the Design Handles It |
|----------|---------------------------|
| DB Connection offline on startup | Prisma client throws a connection error. The application handles it, logs the error, and exits gracefully. |
| Missing env variables | `src/config/index.ts` validates env presence on load and throws an error immediately, halting startup. |

---

# Tasks

## Task T1: Initialize Node.js, TS, ESLint, Prettier, and project structure

> **Status:** not started
> **Effort:** s
> **Priority:** critical
> **Depends on:** None
> **Satisfies REQs:** R1
> **Footprint slice:** New `package.json`, `tsconfig.json`, development tooling.

### Description
Create a Node.js project, install core dependencies (`express`, `zod`, `dotenv`, `cors`), development tools (`tsx`, `typescript`, `@types/express`, `@types/cors`, `@types/node`), configure `tsconfig.json`, and set up folder structures.

### Test Plan
- Run build to confirm TS compiles without errors.
- Confirm ESLint runs cleanly.

---

## Task T2: Set up Prisma schema and connection

> **Status:** not started
> **Effort:** s
> **Priority:** critical
> **Depends on:** T1
> **Satisfies REQs:** R2
> **Footprint slice:** New `prisma/schema.prisma`, `src/config/database.ts`.

### Description
Define all tables (User, Novel, NovelChapter, Author, Rating, Bookmark, ReadHistory) in `prisma/schema.prisma` with appropriate relational fields, mappings, and constraints. Create the `database.ts` client singleton.

### Test Plan
- Check model generation: `npx prisma generate` succeeds.
- Check Prisma connection singleton using a simple integration script.

---

## Task T3: Configure Node-Appwrite Client

> **Status:** not started
> **Effort:** s
> **Priority:** critical
> **Depends on:** T1
> **Satisfies REQs:** R3
> **Footprint slice:** New `src/config/appwrite.ts`, `src/config/index.ts`.

### Description
Install `node-appwrite`. Configure the server client with credentials loaded from environment variables (validated via Zod schema on start). Export client and services (Users, Account).

### Test Plan
- Verify that loading config fails if `APPWRITE_API_KEY` is missing from `.env`.
- Ensure client parses correctly without exposing secrets.

---

## Task T4: Establish Express app skeleton and utilities

> **Status:** not started
> **Effort:** m
> **Priority:** critical
> **Depends on:** T2, T3
> **Satisfies REQs:** R4
> **Footprint slice:** New `src/app.ts`, `src/index.ts`, `src/utils/response.ts`, `src/middleware/error-handler.ts`, `src/utils/logger.ts`.

### Description
Build the Express application, wire up CORS, JSON parsing, error handler middleware, and the `/health` endpoint. Create standardized JSON response utilities (`successResponse`, `errorResponse`). Set up `src/index.ts` to boot the server.

### Test Plan
- Query `/health` using supertest and verify it returns `{ success: true, message: "OK" }`.
- Send invalid requests to trigger standard JSON error responses.
