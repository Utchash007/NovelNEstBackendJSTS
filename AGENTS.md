# NovelNest Backend — AGENTS.md

> **Project:** NovelNest Backend
> **Stack:** Express.js · TypeScript · Prisma · Appwrite (Auth)
> **Database:** PostgreSQL (Prisma-managed)
> **Date:** 2026-06-23

---

## 1. Project Overview

NovelNest Backend is a **novel-reading platform API** being rebuilt from a Django REST API into a modern **Express.js + TypeScript** application. The backend serves novels, chapters, authors, bookmarks, reading history, and ratings through a RESTful API. Authentication is handled by **Appwrite** (server-side SDK), and all data persistence uses **Prisma ORM** against a PostgreSQL database.

### Core Entities

| Entity | Purpose |
|--------|---------|
| **User** | Thin local table synced from Appwrite (auth bridge) — no local password storage. Appwrite owns identity; Prisma stores `appwriteUserId` for FK relations |
| **Novel** | Core content — novels with genre flags, status, rating, read count |
| **NovelChapter** | Chapter content linked to a novel |
| **Authors** | Author records linked to novels |
| **Rating** | User ratings per novel |
| **Bookmark** | User bookmarks (novel + chapter position) |
| **ReadHistory** | Per-user reading history tracking |

---

## 2. Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Runtime** | Node.js + TypeScript | Type safety, modern async patterns, strong Prisma integration |
| **Framework** | Express.js | Lightweight, flexible, wide ecosystem — per project requirement |
| **ORM** | Prisma | Type-safe queries, auto-generated client, migrations, schema-first |
| **Database** | PostgreSQL | Existing data store from Django era; Prisma connects via `DATABASE_URL` |
| **Authentication** | Appwrite (Node.js SDK) | Delegated auth — handles users, sessions, teams, JWT, OAuth, MFA |
| **Validation** | Zod | TypeScript-first schema validation for request bodies and params |
| **Dev Tooling** | tsx / nodemon | Fast TypeScript execution in dev; auto-reload on file changes |
| **Testing** | Vitest or Jest | TDD-first via the pipeline skills |
| **Linting** | ESLint + Prettier | Code quality and formatting consistency |

### Key Dependencies

```
express, @types/express
prisma, @prisma/client
node-appwrite              ← Appwrite Server SDK (see §4)
zod
cors, @types/cors
dotenv
tsx (dev)
vitest or jest (dev)
eslint, prettier (dev)
```

---

## 3. Project Structure (TypeScript)

> Based on [Sample_project_structure.md](file:///d:/NODEJS_Projects/NovelNestBackend/Sample_project_structure.md), adapted for TypeScript and the Appwrite auth pattern.

```
NovelNestBackend/
├── .agents/                    # Agent skills (do NOT modify)
│   └── skills/                 # 7 pipeline skills (see §7)
├── prisma/
│   └── schema.prisma           # Prisma schema (see §5)
├── specs/                      # Pipeline artifacts
│   ├── requirements/           # REQ-*.md (Phase 1 output)
│   ├── architecture/           # ARCH-*.md (Phase 2 output, tasks embedded)
│   └── context/                # Task context files (start-task output)
├── src/
│   ├── config/
│   │   ├── index.ts            # Env vars, app config
│   │   ├── database.ts         # Prisma client singleton
│   │   └── appwrite.ts         # Appwrite client setup (see §4)
│   ├── controllers/
│   │   ├── authController.ts   # Appwrite auth endpoints
│   │   ├── userController.ts   # Read-only user profile from Prisma User table
│   │   ├── novelController.ts
│   │   ├── chapterController.ts
│   │   ├── authorController.ts
│   │   ├── bookmarkController.ts
│   │   ├── historyController.ts
│   │   └── ratingController.ts
│   ├── services/
│   │   ├── authService.ts      # Appwrite SDK calls for auth
│   │   ├── userService.ts      # Read-only user queries from Prisma User table
│   │   ├── novelService.ts
│   │   ├── chapterService.ts
│   │   ├── authorService.ts
│   │   ├── bookmarkService.ts
│   │   ├── historyService.ts
│   │   └── ratingService.ts
│   ├── routes/
│   │   ├── index.ts            # Route aggregator — all routes under /api
│   │   ├── authRoutes.ts
│   │   ├── userRoutes.ts
│   │   ├── novelRoutes.ts
│   │   ├── chapterRoutes.ts
│   │   ├── authorRoutes.ts
│   │   ├── bookmarkRoutes.ts
│   │   ├── historyRoutes.ts
│   │   └── ratingRoutes.ts
│   ├── middleware/
│   │   ├── authMiddleware.ts   # Appwrite session/JWT verification
│   │   ├── errorHandler.ts     # Global error handler
│   │   └── validate.ts         # Zod validation middleware
│   ├── validators/
│   │   ├── authValidator.ts
│   │   ├── userValidator.ts
│   │   ├── novelValidator.ts
│   │   ├── chapterValidator.ts
│   │   ├── bookmarkValidator.ts
│   │   ├── historyValidator.ts
│   │   └── ratingValidator.ts
│   ├── utils/
│   │   ├── logger.ts
│   │   └── response.ts        # Standardized JSON response helpers
│   ├── types/
│   │   └── index.ts            # Shared TypeScript types/interfaces
│   ├── app.ts                  # Express app setup + middleware chain
│   └── index.ts                # Entry point — app.listen(PORT)
├── tests/                      # Mirror src/ structure for tests
│   ├── services/
│   ├── controllers/
│   └── middleware/
├── .env                        # Environment variables (see §6)
├── .env.example                # Template for env vars
├── tsconfig.json
├── package.json
├── AGENTS.md                   # ← THIS FILE
├── API_PATHS.md                # Full API route reference
├── Appwrite.md                 # Appwrite SDK rules & auth patterns
├── EXPRESS_PRISMA_MIGRATION_PLAN.md
├── PRISMA_SCHEMA_TRANSLATION.md
└── Sample_project_structure.md
```

---

## 4. Authentication — Appwrite Integration

> **Full reference:** [Appwrite.md](file:///d:/NODEJS_Projects/NovelNestBackend/Appwrite.md)

### Architecture Decision

Authentication is **fully delegated to Appwrite** — Appwrite owns user identity, sessions, and credentials (no passwords stored locally). However, a **thin local `User` table in Prisma** acts as a sync bridge, storing the `appwriteUserId` as a unique key. This gives us:

- **Referential integrity** — `Bookmark`, `Rating`, `ReadHistory` FK to the local `User`, not a raw string
- **Cascading deletes** — delete a user record and all their bookmarks/ratings/history cascade
- **Relational queries** — `prisma.user.findUnique({ include: { bookmarks: true, ratings: true } })`
- **Profile storage** — cache display name, email, or app-specific preferences locally

### Appwrite ↔ Prisma Sync Pattern

```
┌──────────┐     register/login      ┌───────────────────┐
│  Client  │ ───────────────────────►│  Appwrite          │
│          │     session/JWT         │  (owns auth)       │
│          │ ◄───────────────────────│                    │
└────┬─────┘                         └───────────────────┘
     │                                         │
     │  API request + JWT                      │
     ▼                                         │
┌──────────────────────────────────────┐       │
│  authMiddleware.ts                    │       │
│  1. Validate JWT with Appwrite       │◄──────┘
│  2. Extract appwriteUserId           │
│  3. findOrCreate in Prisma User      │──► Prisma User table
│  4. Attach prisma user.id to req     │
└──────────────────────────────────────┘
```

The **`findOrCreate`** in the auth middleware is the critical sync point:

```typescript
// src/middleware/authMiddleware.ts (conceptual)
const appwriteUser = await verifySessionWithAppwrite(token);

let localUser = await prisma.user.findUnique({
  where: { appwriteUserId: appwriteUser.$id }
});

if (!localUser) {
  // First time this Appwrite user hits our API — create local record
  localUser = await prisma.user.create({
    data: {
      appwriteUserId: appwriteUser.$id,
      email: appwriteUser.email,
      displayName: appwriteUser.name,
    }
  });
}

req.userId = localUser.id;  // All downstream services use Prisma's int ID
```

### Appwrite Client Setup (`src/config/appwrite.ts`)

```typescript
import { Client, Users, Account } from 'node-appwrite';

const client = new Client()
  .setEndpoint(process.env.APPWRITE_ENDPOINT!)   // e.g. https://cloud.appwrite.io/v1
  .setProject(process.env.APPWRITE_PROJECT_ID!)
  .setKey(process.env.APPWRITE_API_KEY!);         // Server-side API key — NEVER expose

export const users = new Users(client);
export const account = new Account(client);
export { client };
```

### Auth Flow

| Step | What Happens | Where |
|------|-------------|-------|
| 1. **Register** | Client calls Appwrite directly (or via our API proxy) to create account | `authService.ts` → Appwrite Users API |
| 2. **Login** | Client creates session via Appwrite; receives session token/JWT | `authService.ts` → Appwrite Account API |
| 3. **Middleware** | Every protected request passes through `authMiddleware.ts` which validates the Appwrite session/JWT | `authMiddleware.ts` |
| 4. **User sync** | Middleware does `findOrCreate` on Prisma `User` table using `appwriteUserId` | `authMiddleware.ts` → Prisma |
| 5. **User context** | Middleware attaches Prisma `user.id` (int) to the request object for downstream use | `req.userId` |
| 6. **Data access** | Services use Prisma `userId` (int FK) to query bookmarks, history, ratings with full relations | Service layer |

### Auth Endpoints (Express API)

| Path | Method | Description |
|------|--------|-------------|
| `POST /api/auth/register` | POST | Create Appwrite account, return user object |
| `POST /api/auth/login` | POST | Create Appwrite session, return session/JWT |
| `POST /api/auth/logout` | POST | Delete Appwrite session |
| `GET  /api/auth/me` | GET | Get current user from Appwrite session |
| `POST /api/auth/refresh` | POST | Refresh session/token |

### Security Rules (from [Appwrite.md](file:///d:/NODEJS_Projects/NovelNestBackend/Appwrite.md))

- **API keys → NEVER in client code.** Use environment variables only.
- **Session validation → Always server-side** before trusting a request.
- **HttpOnly cookies** for session storage in SSR patterns.
- **Never log or expose API keys** in error messages.
- For team/multi-tenant features, use **Appwrite Teams** (see Appwrite.md §Permissions & Multi-Tenancy).

---

## 5. Database Schema — Prisma

> **Full reference:** [PRISMA_SCHEMA_TRANSLATION.md](file:///d:/NODEJS_Projects/NovelNestBackend/PRISMA_SCHEMA_TRANSLATION.md)

### Key Design Decisions

1. **Thin local `User` model as sync bridge** — Appwrite owns identity/auth (passwords, sessions, OAuth). Prisma stores a lightweight `User` record with `appwriteUserId` (unique) to enable FK relations, cascading deletes, and relational queries. The auth middleware auto-syncs via `findOrCreate` on every authenticated request.
2. **Use `@map` / `@@map`** for backward compatibility with existing PostgreSQL table/column names if reusing the Django database.
3. **Real Prisma relations everywhere** — `Rating`, `Bookmark`, `ReadHistory` FK to both `User` and `Novel`. `NovelChapter` FKs to `Novel`. Full type-safe relational queries.
4. **`Authors.novel_id`** becomes a true one-to-many relation to `Novel`.
5. **Legacy Django tables** (`auth_*`, `django_*`) are **excluded** from the Prisma schema entirely.

### Prisma Models (Outline)

```prisma
// ─── User (Appwrite sync bridge) ───────────────────────────
model User {
  id              Int           @id @default(autoincrement())
  appwriteUserId  String        @unique @map("appwrite_user_id")
  email           String?       // cached from Appwrite (optional)
  displayName     String?       @map("display_name")
  createdAt       DateTime      @default(now()) @map("created_at")

  // Relations — all user-scoped data FKs here
  ratings         Rating[]
  bookmarks       Bookmark[]
  readHistory     ReadHistory[]

  @@map("users")
}

// ─── Novel ─────────────────────────────────────────────────
model Novel {
  novelId      Int            @id @default(autoincrement()) @map("novel_id")
  novelName    String         @map("novel_name")
  status       String?
  intro        String?
  imageLink    String?        @map("image_link")
  rating       Float?         // Cached average from Rating table — recalculated on rating create/update
  action       Boolean        @default(false)
  adventure    Boolean        @default(false)
  fantasy      Boolean        @default(false)
  isekai       Boolean        @default(false)
  sliceOfLife  Boolean        @default(false) @map("slice_of_life")
  readCount    Int            @default(0)     @map("read_count")
  chapters     NovelChapter[]
  authors      Author[]
  ratings      Rating[]
  bookmarks    Bookmark[]
  readHistory  ReadHistory[]

  @@map("novel")
}

// ─── NovelChapter ──────────────────────────────────────────
model NovelChapter {
  descriptId   Int    @id @default(autoincrement()) @map("descript_id")
  novelId      Int    @map("novel_id")
  chapterNo    Int    @map("cpt_no")
  chapterTitle String? @map("cpt_title")
  chapterText  String? @map("cpt_text")
  novel        Novel  @relation(fields: [novelId], references: [novelId])

  @@map("novel_chapter")
}

// ─── Author ────────────────────────────────────────────────
model Author {
  id       Int    @id @default(autoincrement())
  novelId  Int    @map("novel_id")
  author   String
  novel    Novel  @relation(fields: [novelId], references: [novelId])

  @@map("authors")
}

// ─── Rating (User ↔ Novel) ─────────────────────────────────
// One rating per user per novel. userRating range: 0.0–5.0
model Rating {
  ratingId    Int    @id @default(autoincrement()) @map("rating_id")
  userId      Int    @map("user_id")
  novelId     Int    @map("novel_id")
  userRating  Float  @map("user_rating")  // 0.0–5.0, validated by Zod
  user        User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  novel       Novel  @relation(fields: [novelId], references: [novelId])

  @@unique([userId, novelId])  // One rating per user per novel
  @@map("rating")
}

// ─── Bookmark (User ↔ Novel + Chapter) ─────────────────────
// One bookmark per user per novel — tracks reading position
model Bookmark {
  bookmarkId  Int    @id @default(autoincrement()) @map("bookmark_id")
  userId      Int    @map("user_id")
  novelId     Int    @map("novel_id")
  chapterNo   Int    @map("cpt_no")
  user        User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  novel       Novel  @relation(fields: [novelId], references: [novelId])

  @@unique([userId, novelId])  // One bookmark per user per novel
  @@map("bookmark")
}

// ─── ReadHistory (User ↔ Novel + Chapter) ──────────────────
model ReadHistory {
  id          Int      @id @default(autoincrement())
  timeline    DateTime @default(now())
  userId      Int      @map("user_id")
  novelId     Int      @map("novel_id")
  chapterNo   Int      @map("cpt_no")
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  novel       Novel    @relation(fields: [novelId], references: [novelId])

  @@map("read_history")
}
```

---

## 6. Environment Variables

```env
# Database
DATABASE_URL="postgres://..."           # Prisma connection string

# Appwrite
APPWRITE_ENDPOINT="https://cloud.appwrite.io/v1"
APPWRITE_PROJECT_ID="your-project-id"
APPWRITE_API_KEY="your-server-api-key"  # NEVER expose to client

# App
PORT=3000
NODE_ENV="development"
CORS_ORIGIN="http://localhost:3000"
```

> **Current `.env`** contains only `PRISMA_DB` — this needs to be expanded with Appwrite credentials and renamed to `DATABASE_URL` for Prisma convention.

---

## 7. API Routes

> **Full reference:** [API_PATHS.md](file:///d:/NODEJS_Projects/NovelNestBackend/API_PATHS.md)

All routes are prefixed with `/api`. The existing Django API paths are preserved in the Express rebuild:

| Route Group | Base Path | Key Endpoints |
|-------------|-----------|---------------|
| **Auth** (NEW) | `/api/auth/` | register, login, logout, me, refresh |
| **Users** (read-only) | `/api/users/` | Read-only profile from Prisma User table (display name, email) |
| **Novels** | `/api/novels/` | CRUD + search, top, genre filters, advanced search |
| **Chapters** | `/api/chapter/` | CRUD + chapters by novel, content by chapter, chapter rank |
| **Novel Info** | `/api/novel-info/` | chapters by novel (novel-info view) |
| **Update Novel** | `/api/update_novel/` | read count increment |
| **Authors** | `/api/authors/` | CRUD + authors by novel |
| **Bookmarks** | `/api/bookmarks/` | CRUD + get by user/novel, get all by user |
| **History** | `/api/history/` | CRUD + latest per novel per user (merged from `/api/user_history/` and `/api/history/`) |
| **Ratings** | `/api/rating/` | CRUD + user rating, create/update rating, average rating |

---

## 8. Development Pipeline — 5-Phase Skills

This project uses a **structured 5-phase development pipeline** powered by agent skills located in [`.agents/skills/`](file:///d:/NODEJS_Projects/NovelNestBackend/.agents/skills). Each phase produces artifacts that feed into the next.

### Pipeline Diagram

```
┌─────────────────────┐
│  start-task          │  Pre-Phase: Bootstrap a feature branch
│  (optional)          │  Output: specs/context/{id}.md + git branch
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│  Phase 1             │  REQUIREMENTS — Socratic interview
│  plan-requirements   │  Output: specs/requirements/REQ-{slug}.md
│  Color: 🟠 orange    │  Captures WHAT and WHY (zero technicality)
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│  Phase 2             │  ARCHITECTURE — System design + change footprint
│  plan-architecture   │  Output: specs/architecture/ARCH-{slug}.md
│  Color: 🔵 blue      │  Captures HOW (tech choices, data models, API contracts)
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│  Phase 3             │  TASK GENERATION — TDD-ready task specs
│  generate-tasks      │  Output: Tasks embedded into ARCH-{slug}.md
│  Color: 🟡 peach     │  Slices architecture into implementable chunks
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│  Phase 4             │  IMPLEMENTATION — Red-Green-Refactor TDD
│  tdd                 │  Output: Working code + passing tests
│  Color: 🟢 green     │  Modes: collaborative (default) or auto
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│  Phase 5             │  REVIEW — Triage-first code review
│  review              │  Output: Review report (up to 16 checks)
│  Color: 🟠 salmon    │  Pipeline mode or general mode
└─────────┘
          
┌─────────────────────┐
│  commit-v3           │  UTILITY — Zero-confirmation conventional commit
│  Color: 🔴 coral     │  Use at any stage; adaptive diff gathering
└─────────────────────┘
```

### Skill Reference

| Skill | Phase | SKILL.md Path | Purpose |
|-------|-------|--------------|---------|
| **start-task** | Pre | [SKILL.md](file:///d:/NODEJS_Projects/NovelNestBackend/.agents/skills/start-task/SKILL.md) | Create feature branch, gather task context |
| **plan-requirements** | 1 | [SKILL.md](file:///d:/NODEJS_Projects/NovelNestBackend/.agents/skills/plan-requirements/SKILL.md) | Socratic interview → `REQ-{slug}.md` |
| **plan-architecture-v2** | 2 | [SKILL.md](file:///d:/NODEJS_Projects/NovelNestBackend/.agents/skills/plan-architecture-v2/SKILL.md) | System design + change footprint → `ARCH-{slug}.md` |
| **generate-tasks** | 3 | [SKILL.md](file:///d:/NODEJS_Projects/NovelNestBackend/.agents/skills/generate-tasks/SKILL.md) | Slice ARCH into TDD-ready tasks (embedded in ARCH) |
| **tdd** | 4 | [SKILL.md](file:///d:/NODEJS_Projects/NovelNestBackend/.agents/skills/tdd/SKILL.md) | Red-Green-Refactor implementation |
| **review** | 5 | [SKILL.md](file:///d:/NODEJS_Projects/NovelNestBackend/.agents/skills/review/SKILL.md) | Triage-first code review (16 sub-checks) |
| **commit-v3** | Any | [SKILL.md](file:///d:/NODEJS_Projects/NovelNestBackend/.agents/skills/commit-v3/SKILL.md) | Adaptive conventional commit |

### When to Use Each Skill

| Scenario | Start With |
|----------|-----------|
| **Greenfield feature** (unclear requirements) | `plan-requirements` → full pipeline |
| **New feature** (requirements clear) | `plan-architecture` → skip Phase 1 |
| **Small, well-known task** | `generate-tasks` (creates lightweight ARCH) → `tdd` |
| **Bugfix with RCA** | `plan-requirements` (capture root cause) → pipeline |
| **Trivial fix** | Direct implementation + `commit-v3` |

---

## 9. Implementation Build Order

> Based on [EXPRESS_PRISMA_MIGRATION_PLAN.md](file:///d:/NODEJS_Projects/NovelNestBackend/EXPRESS_PRISMA_MIGRATION_PLAN.md), adapted for TypeScript + Appwrite.

### Phase A: Project Foundation

1. **Initialize Node.js + TypeScript project**
   - `npm init`, `tsconfig.json`, ESLint, Prettier
   - Install core dependencies (see §2)
   - Set up `src/` directory structure (see §3)

2. **Prisma setup**
   - Define `prisma/schema.prisma` (see §5)
   - Generate Prisma client
   - Run first migration against PostgreSQL
   - Create `src/config/database.ts` (Prisma singleton)

3. **Appwrite setup**
   - Install `node-appwrite`
   - Create `src/config/appwrite.ts` (see §4)
   - Configure `.env` with Appwrite credentials

4. **Express app skeleton**
   - `src/app.ts` — Express app with CORS, JSON parsing, error handler
   - `src/routes/index.ts` — route aggregator
   - `src/middleware/errorHandler.ts` — global error handler
   - `src/utils/response.ts` — standardized response helpers

### Phase B: Authentication Layer

5. **Auth middleware** (`src/middleware/authMiddleware.ts`)
   - Validate Appwrite session/JWT from request headers
   - `findOrCreate` local Prisma `User` record from `appwriteUserId`
   - Attach Prisma `user.id` (int) to request context for downstream FK queries
   - Follow patterns in [Appwrite.md §Authentication](file:///d:/NODEJS_Projects/NovelNestBackend/Appwrite.md)

6. **Auth routes & service**
   - Register, login, logout, me, refresh
   - Proxy to Appwrite server SDK

### Phase C: Core Domain APIs

7. **Novel routes** — CRUD + search, top, genre filters, advanced search
8. **Chapter routes** — CRUD + chapters by novel, content, chapter rank
9. **Author routes** — CRUD + authors by novel

### Phase D: User-Scoped APIs

10. **Bookmark routes** — CRUD + get by user/novel (uses Prisma `userId` FK)
11. **Read history routes** — CRUD + latest per novel per user
12. **Rating routes** — CRUD + user rating, create/update, average

### Phase E: Polish & Ship

13. **Validation layer** — Zod schemas for all request bodies/params
14. **Testing** — Unit tests for services, integration tests for routes
15. **Documentation** — Update API_PATHS.md with Express route equivalents
16. **Deployment** — Environment config, build scripts, production readiness

---

## 10. Reference Documents

| Document | Path | Purpose |
|----------|------|---------|
| **Appwrite Rules** | [Appwrite.md](file:///d:/NODEJS_Projects/NovelNestBackend/Appwrite.md) | SDK patterns, auth, permissions, multi-tenancy |
| **API Paths** | [API_PATHS.md](file:///d:/NODEJS_Projects/NovelNestBackend/API_PATHS.md) | Full route reference from Django (rebuild target) |
| **Migration Plan** | [EXPRESS_PRISMA_MIGRATION_PLAN.md](file:///d:/NODEJS_Projects/NovelNestBackend/EXPRESS_PRISMA_MIGRATION_PLAN.md) | What needs to change from Django → Express |
| **Prisma Schema** | [PRISMA_SCHEMA_TRANSLATION.md](file:///d:/NODEJS_Projects/NovelNestBackend/PRISMA_SCHEMA_TRANSLATION.md) | Django models → Prisma model mapping |
| **Project Structure** | [Sample_project_structure.md](file:///d:/NODEJS_Projects/NovelNestBackend/Sample_project_structure.md) | Directory layout reference |

---

## 11. Conventions & Rules

### Code Style
- **TypeScript strict mode** — `strict: true` in `tsconfig.json`
- **No `any`** — use proper types everywhere; Prisma generates them
- **Async/await** — no raw Promises or callbacks
- **Error handling** — all async route handlers wrapped; centralized error handler catches
- **Imports** — use path aliases (`@/config`, `@/services`, etc.) via `tsconfig.json` paths

### Naming
- **Files:** kebab-case (`novel-service.ts` or `novelService.ts` — pick one, stay consistent)
- **Classes/Interfaces:** PascalCase (`NovelService`, `AuthMiddleware`)
- **Functions/Variables:** camelCase (`getNovelById`, `readCount`)
- **Routes:** lowercase with hyphens (`/api/novel-info/`)
- **Prisma models:** PascalCase (`Novel`, `NovelChapter`)

### Security
- API keys in `.env` only — **never committed, never logged**
- All user-facing endpoints behind `authMiddleware` (except public novel listings)
- Input validation on **every** POST/PUT/PATCH endpoint
- Parameterized Prisma queries (built-in SQL injection protection)
- CORS configured per environment

### Git
- Branch naming: `{type}/{task-number}/{slug}` (see start-task skill)
- Commit messages: conventional commits (see commit-v3 skill)
- Feature branches off `main`

---

## 12. Quick Start for Agents

When picking up work on this project:

1. **Read this file first** — it's the master context.
2. **Check which phase** you're in — use the pipeline (§8) to determine the right skill.
3. **For auth-related work** — always read [Appwrite.md](file:///d:/NODEJS_Projects/NovelNestBackend/Appwrite.md) before writing code.
4. **For database work** — consult [PRISMA_SCHEMA_TRANSLATION.md](file:///d:/NODEJS_Projects/NovelNestBackend/PRISMA_SCHEMA_TRANSLATION.md) and the Prisma schema.
5. **For API work** — reference [API_PATHS.md](file:///d:/NODEJS_Projects/NovelNestBackend/API_PATHS.md) for the target endpoint behavior.
6. **For the migration context** — read [EXPRESS_PRISMA_MIGRATION_PLAN.md](file:///d:/NODEJS_Projects/NovelNestBackend/EXPRESS_PRISMA_MIGRATION_PLAN.md).
7. **Use TypeScript** — this is a TypeScript-first project. No `.js` files in `src/`.

---

*This document is the single source of truth for AI agents working on NovelNest Backend. Keep it updated as the project evolves.*
