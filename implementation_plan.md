# Implementation Plan: Split Architecture & Task Generation

This plan outlines the creation of multiple architecture spec documents (`ARCH-*.md`) under the `specs/architecture/` directory. Each document will contain system designs, change footprints, and TDD-ready task specifications for a specific phase of the NovelNest Backend rebuild.

## Proposed ARCH Documents & Scope

We propose splitting the project into four targeted architecture documents based on the build order defined in [AGENTS.md](file:///d:/NODEJS_Projects/NovelNestBackend/AGENTS.md):

1. **`ARCH-foundation.md` (Phase A: Project Foundation)**
   - **Scope:** Node.js/TypeScript initialization, Prisma setup, database connections, Appwrite client configuration, and Express skeleton (error handling, logging, standard response helpers).
   - **Tasks:**
     - T1: Initialize Node.js, TS, ESLint, Prettier, and project structure.
     - T2: Set up Prisma schema, PostgreSQL connection, and migration pipeline.
     - T3: Configure Node-Appwrite client singleton.
     - T4: Establish Express app skeleton, global error handling, and response utility.

2. **`ARCH-auth.md` (Phase B: Authentication Layer)**
   - **Scope:** Auth middleware, session/JWT validation, local `User` table synchronization (`findOrCreate`), registration, login/logout, session status, and token refresh.
   - **Tasks:**
     - T1: Create `authMiddleware.ts` to validate sessions and sync Appwrite users to Prisma.
     - T2: Implement auth service and controller endpoints (`/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `/api/auth/refresh`).
     - T3: Implement read-only profile access in `userController.ts` (`/api/users/*`).

3. **`ARCH-core-domain.md` (Phase C: Core Domain APIs)**
   - **Scope:** Novels, Chapters, and Authors. Includes listing, detail retrieval, advanced search, read count increments, and chapter rank calculations.
   - **Tasks:**
     - T1: Implement Novels CRUD & query endpoints (Genre filters, case-insensitive search, top list, advanced search).
     - T2: Implement NovelChapters CRUD & custom logic (chapters by novel, specific content, rank calculation).
     - T3: Implement Authors CRUD and association logic.

4. **`ARCH-user-scoped.md` (Phase D & E: User-Scoped APIs & Final Polish)**
   - **Scope:** Bookmarks, Read History, Ratings (with average calculations), Zod validation schemas, integration testing, and final deployment setup.
   - **Tasks:**
     - T1: Implement Bookmarks management (CRUD, get by user/novel).
     - T2: Implement Read History tracking (CRUD, latest per novel per user).
     - T3: Implement Ratings (CRUD, create/update, average rate calculation and caching on Novel table).
     - T4: Implement global request body/param validation using Zod.

---

## User Review Required

> [!IMPORTANT]
> Since this is a greenfield rebuild, the first phase (`ARCH-foundation.md`) must be successfully implemented before we can write test suites for downstream features (like Auth and Core Domains).

---

## Proposed Changes

We will create the following spec files in the workspace:

### Specs Directory

#### [NEW] [ARCH-foundation.md](file:///d:/NODEJS_Projects/NovelNestBackend/specs/architecture/ARCH-foundation.md)
#### [NEW] [ARCH-auth.md](file:///d:/NODEJS_Projects/NovelNestBackend/specs/architecture/ARCH-auth.md)
#### [NEW] [ARCH-core-domain.md](file:///d:/NODEJS_Projects/NovelNestBackend/specs/architecture/ARCH-core-domain.md)
#### [NEW] [ARCH-user-scoped.md](file:///d:/NODEJS_Projects/NovelNestBackend/specs/architecture/ARCH-user-scoped.md)

---

## Verification Plan

### Manual Verification
- We will verify that each generated `ARCH-*.md` conforms strictly to the **Architecture Artifact Format** and **Tasks Format** required by `plan-architecture-v2` and `generate-tasks` skills.
- We will check that every task spec has a concrete test plan, scope boundaries, and clear files expected.
