# Architecture: User-Scoped APIs & Validation

> **Date:** 2026-06-23
> **Phase:** 2 of 5 (System Architecture)
> **Requirements source:** Standalone brief (see Inferred Requirements) and [API_PATHS.md](file:///d:/NODEJS_Projects/NovelNestBackend/API_PATHS.md)
> **Type:** feature

## Architecture Summary

This phase implements user-scoped relational APIs: Bookmarks, Read History, and Ratings. It also establishes the request validation framework using Zod middleware, and details the rating aggregation logic that caches average ratings on the `Novel` table.

## Inferred Requirements

| ID  | Inferred Requirement | Source |
|-----|----------------------|--------|
| R1  | Bookmarks CRUD tracking reading progress (novel & chapter position) per user | [API_PATHS.md](file:///d:/NODEJS_Projects/NovelNestBackend/API_PATHS.md) |
| R2  | History recording and endpoint returning the latest read chapter row per novel per user | [API_PATHS.md](file:///d:/NODEJS_Projects/NovelNestBackend/API_PATHS.md) |
| R3  | Multipurpose rating endpoint supporting fetches, create/update ratings, and novel average rating synchronization | [API_PATHS.md](file:///d:/NODEJS_Projects/NovelNestBackend/API_PATHS.md) |
| R4  | Global validation middleware mapping Zod schemas to request parameters and bodies, returning standard 400 Bad Request errors | [AGENTS.md](file:///d:/NODEJS_Projects/NovelNestBackend/AGENTS.md) §3 |

## High-Level Structure

```
src/
├── controllers/
│   ├── bookmark-controller.ts
│   ├── history-controller.ts
│   └── rating-controller.ts
├── services/
│   ├── bookmark-service.ts
│   ├── history-service.ts
│   └── rating-service.ts    # Contains average rating recalculation & update transaction logic
├── middleware/
│   └── validate.ts          # Zod request validation middleware
├── validators/
│   ├── bookmark-validator.ts
│   ├── history-validator.ts
│   └── rating-validator.ts
```

## Tech Choices

- **Zod Schema Validation:** Standardizes payload shapes, parameter limits (e.g. Rating between 0.0 and 5.0), and throws structured validations.
- **Relational Aggregate Queries:** SQL `AVG()` calculated via Prisma GroupBy commands for rating computation.

## Patterns & Conventions

- **Pre-emptive Recalculation:** When a user creates or updates a rating, a service hooks automatically recalculates the average rating for the target `Novel` and caches the result in the `Novel.rating` field.
- **Strict User Mapping:** All user-scoped endpoints query objects based on `req.userId` attached by `authMiddleware` rather than accepting raw request body user parameters.

## Data Models

- `Bookmark` (unique user/novel index)
- `ReadHistory` (timestamped logs)
- `Rating` (unique user/novel index, float values 0.0-5.0)

## API Contracts / Interfaces

### Bookmarks Router (`/api/bookmarks/*`)

- `POST /api/bookmarks/` — Adds a bookmark. Body: `{ novelId, chapterNo }`.
- `GET /api/bookmarks/get/?id=...` — Lists all bookmarks of the user.
- `GET /api/bookmarks/get_bookmark/?id=...&novel_id=...` — Fetch specific bookmark.

### Read History Router (`/api/history/*` and `/api/user_history/*`)

- `POST /api/user_history/` — Logs a read history event. Body: `{ novelId, chapterNo }`.
- `GET /api/history/get_history/?id=...` — Return the latest history entry per novel for the user.

### Ratings Router (`/api/rating/*`)

- `GET /api/rating/avgrate/?novel_id=...` — Returns calculated average.
- `POST /api/rating/user_rating/` — Complex action:
  - If `parameter=1` (Query: `?parameter=1`): Fetch user's rating. Body: `{ novelId }`.
  - If `parameter=2` (Query: `?parameter=2`): Upsert user's rating (re-calculates average rating). Body: `{ novelId, userRating }`.
  - Else: Returns average rating.

## Change Footprint

### New files / modules

- `src/controllers/bookmark-controller.ts`
- `src/controllers/history-controller.ts`
- `src/controllers/rating-controller.ts`
- `src/services/bookmark-service.ts`
- `src/services/history-service.ts`
- `src/services/rating-service.ts`
- `src/middleware/validate.ts`
- `src/validators/bookmark-validator.ts`
- `src/validators/history-validator.ts`
- `src/validators/rating-validator.ts`
- `src/routes/bookmark-routes.ts`
- `src/routes/history-routes.ts`
- `src/routes/rating-routes.ts`

### Modified files / modules

- `src/routes/index.ts` (Bind user-scoped routers)

---

# Tasks

## Task T1: Implement Bookmarks management

> **Status:** not started
> **Effort:** s
> **Priority:** high
> **Depends on:** None
> **Satisfies REQs:** R1
> **Footprint slice:** New `src/services/bookmark-service.ts`, `src/controllers/bookmark-controller.ts`, `src/routes/bookmark-routes.ts`.

### Description
Implement bookmarks routing and database handlers. Enforce unique index checks so a user can have at most one bookmark per novel (representing their current progress).

### Test Plan
- Create bookmarks for user A.
- Try creating a duplicate bookmark for the same novel: verify it upserts or errors.
- Query `/api/bookmarks/get` and check that listing is correct.

---

## Task T2: Implement Read History tracking

> **Status:** not started
> **Effort:** m
> **Priority:** high
> **Depends on:** None
> **Satisfies REQs:** R2
> **Footprint slice:** New `src/services/history-service.ts`, `src/controllers/history-controller.ts`, `src/routes/history-routes.ts`.

### Description
Implement read history event logging and retrieval. Implement `get_history` querying logic to group by `novelId` and return only the latest timestamped `ReadHistory` record per novel for the user.

### Test Plan
- Insert multiple history entries for novel X and Y.
- Call `/api/history/get_history/?id=...` and verify it returns exactly one entry for X and one entry for Y containing their respective latest timelines.

---

## Task T3: Implement Ratings and average recalculation

> **Status:** not started
> **Effort:** m
> **Priority:** critical
> **Depends on:** None
> **Satisfies REQs:** R3
> **Footprint slice:** New `src/services/rating-service.ts`, `src/controllers/rating-controller.ts`, `src/routes/rating-routes.ts`.

### Description
Implement the ratings router. Upsert rating values (0.0-5.0). Use a database transaction to calculate the average rating of the novel and update `Novel.rating` cache column during upserts.

### Test Plan
- Add ratings of 4.0 and 5.0 for novel X. Verify `/api/rating/avgrate/?novel_id=X` returns `4.5`.
- Call upsert with `parameter=2` and verify the `Novel.rating` field in the database is automatically updated.

---

## Task T4: Implement request validation using Zod

> **Status:** not started
> **Effort:** s
> **Priority:** high
> **Depends on:** T1, T2, T3
> **Satisfies REQs:** R4
> **Footprint slice:** New `src/middleware/validate.ts`, `src/validators/*`.

### Description
Create a reusable Express validation middleware. Write Zod validation schemas for all inputs (e.g. rating must be float between 0.0 and 5.0, IDs must be positive integers). Wire them into routes.

### Test Plan
- POST a rating of 6.0: verify it returns `400 Bad Request` with Zod validation details.
- Send non-integer novel IDs: verify it fails validation immediately.
