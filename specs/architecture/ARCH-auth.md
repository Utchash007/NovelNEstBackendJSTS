# Architecture: Authentication Layer

> **Date:** 2026-06-23
> **Phase:** 2 of 5 (System Architecture)
> **Requirements source:** Standalone brief (see Inferred Requirements) and [Appwrite.md](file:///d:/NODEJS_Projects/NovelNestBackend/Appwrite.md)
> **Type:** feature

## Architecture Summary

This phase implements authentication and user profile retrieval. User credentials and identity are managed by Appwrite (auth delegation). A local `User` record in PostgreSQL is synchronized on the fly using a `findOrCreate` pattern within `auth-middleware.ts`. Downstream routes consume the numeric database `userId` for relational integrity.

## Inferred Requirements

| ID  | Inferred Requirement | Source |
|-----|----------------------|--------|
| R1  | Validating JWT session tokens server-side using the Appwrite Node.js SDK on every protected request | [Appwrite.md](file:///d:/NODEJS_Projects/NovelNestBackend/Appwrite.md) |
| R2  | Auto-syncing Appwrite identity info to local `User` model on successful validation (saving `appwriteUserId`, `email`, and `displayName`) | [AGENTS.md](file:///d:/NODEJS_Projects/NovelNestBackend/AGENTS.md) §4 |
| R3  | Exposing endpoints to create accounts, login (create sessions), logout, refresh tokens, and read logged-in user profile | [AGENTS.md](file:///d:/NODEJS_Projects/NovelNestBackend/AGENTS.md) §7 |
| R4  | Providing read-only endpoints to fetch registered user profiles from the local DB, keeping API compatibility with old Django URLs | [API_PATHS.md](file:///d:/NODEJS_Projects/NovelNestBackend/API_PATHS.md) |

## High-Level Structure

```
src/
├── middleware/
│   └── auth-middleware.ts   # Intercepts requests, validates JWT, fetches/creates local User
├── controllers/
│   ├── auth-controller.ts   # Register, login, logout, me, refresh handlers
│   └── user-controller.ts   # User profile read handlers
├── services/
│   ├── auth-service.ts      # Wraps Appwrite Account and Users SDK operations
│   └── user-service.ts      # Wraps Prisma queries on the local User table
├── routes/
│   ├── auth-routes.ts       # Router for /api/auth/*
│   └── user-routes.ts       # Router for /api/users/*
├── types/
│   └── express.d.ts         # Declaration merging to add userId and user to Request context
```

## Tech Choices

- **Appwrite Node.js SDK:** Handles registration, sessions creation, verification, and logout operations.
- **TypeScript Declaration Merging:** Extends the Express `Request` interface to safely attach `req.userId` and `req.user` without unsafe casts.

## Patterns & Conventions

- **Find-or-Create Sync:** Done within the authentication middleware. When a user sends a request with a valid JWT:
  1. Retrieve user info from Appwrite.
  2. Query Prisma `User` by `appwriteUserId`.
  3. If missing, create local `User` with `appwriteUserId` and fields.
  4. Attach numeric `id` as `req.userId` for relational integrity downstream.

## Data Models

The local `User` model is defined in `prisma/schema.prisma`:
```prisma
model User {
  id              Int           @id @default(autoincrement())
  appwriteUserId  String        @unique @map("appwrite_user_id")
  email           String?
  displayName     String?       @map("display_name")
  createdAt       DateTime      @default(now()) @map("created_at")
  ratings         Rating[]
  bookmarks       Bookmark[]
  readHistory     ReadHistory[]

  @@map("users")
}
```

## API Contracts / Interfaces

### Auth Router (`/api/auth/`)

| Method | Path | Request Body | Response Shape | Auth Required |
|--------|------|--------------|----------------|---------------|
| `POST` | `/register` | `{ email, password, name }` | `{ success: true, user: { id, email, name } }` | No |
| `POST` | `/login` | `{ email, password }` | `{ success: true, session: { jwt, expire } }` | No |
| `POST` | `/logout` | `{ sessionId }` | `{ success: true, message: "Logged out" }` | Yes |
| `GET`  | `/me` | None | `{ success: true, user: { id, appwriteUserId, email, displayName } }` | Yes |
| `POST` | `/refresh` | `{ refreshToken }` | `{ success: true, token }` | No |

### User Profile Router (`/api/users/`)

| Method | Path | Query Params | Response Shape | Auth Required |
|--------|------|--------------|----------------|---------------|
| `GET` | `/` | None | `{ success: true, users: [...] }` | Yes (Admin or Self check) |
| `GET` | `/:id` | None | `{ success: true, user: { id, email, displayName } }` | Yes |
| `GET` | `/get_user` | `?id=...` | `{ success: true, user: { id, email, displayName } }` | Yes |

## Change Footprint

### New files / modules

- `src/middleware/auth-middleware.ts`
- `src/controllers/auth-controller.ts`
- `src/controllers/user-controller.ts`
- `src/services/auth-service.ts`
- `src/services/user-service.ts`
- `src/routes/auth-routes.ts`
- `src/routes/user-routes.ts`
- `src/types/express.d.ts`

### Modified files / modules

- `src/app.ts` (Bind auth & user routes under `/api/auth` and `/api/users`)
- `src/routes/index.ts` (Aggregate routes)

---

# Tasks

## Task T1: Create auth middleware and custom Express typing

> **Status:** not started
> **Effort:** m
> **Priority:** critical
> **Depends on:** None
> **Satisfies REQs:** R1, R2
> **Footprint slice:** New `src/middleware/auth-middleware.ts`, `src/types/express.d.ts`.

### Description
Implement the authentication middleware that reads the `Authorization: Bearer <JWT>` header, validates it using Appwrite's client, fetches the profile, does a `findOrCreate` against the Prisma database `User` table, and attaches the local database `userId` to `req.userId`. Create typing declarations to support compiling `req.userId`.

### Test Plan
- Request protected routes without headers: verify it returns `401 Unauthorized`.
- Mock Appwrite SDK success: verify it auto-creates a local User database row and passes execution to `next()`.
- Confirm `req.userId` contains the local database primary key value.

---

## Task T2: Implement auth endpoints

> **Status:** not started
> **Effort:** m
> **Priority:** critical
> **Depends on:** T1
> **Satisfies REQs:** R3
> **Footprint slice:** New `src/services/auth-service.ts`, `src/controllers/auth-controller.ts`, `src/routes/auth-routes.ts`.

### Description
Create the endpoints for auth tasks proxying to Appwrite Node-SDK. Register users using Appwrite Account services, create a session, clear sessions on logout, fetch the authenticated user profile, and support refresh.

### Test Plan
- Run registration unit tests: check successful creation of a user.
- Run login unit tests: verify JWT token returns correctly.
- Test `/api/auth/me` gets user information matching the JWT token.

---

## Task T3: Implement User database profiles retrieval

> **Status:** not started
> **Effort:** s
> **Priority:** high
> **Depends on:** T1
> **Satisfies REQs:** R4
> **Footprint slice:** New `src/services/user-service.ts`, `src/controllers/user-controller.ts`, `src/routes/user-routes.ts`.

### Description
Implement read-only endpoints querying the local Prisma database to obtain profiles of users (`/api/users/`, `/api/users/:id`, and `/api/users/get_user`).

### Test Plan
- Query `/api/users/get_user?id=1` with valid auth header: verify it returns matching local user profile.
- Verify queries fail with `404` for non-existent users.
