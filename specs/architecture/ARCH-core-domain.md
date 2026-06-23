# Architecture: Core Domain APIs

> **Date:** 2026-06-23
> **Phase:** 2 of 5 (System Architecture)
> **Requirements source:** Standalone brief (see Inferred Requirements) and [API_PATHS.md](file:///d:/NODEJS_Projects/NovelNestBackend/API_PATHS.md)
> **Type:** feature

## Architecture Summary

This phase covers the primary read/write APIs of the platform: Novels, Chapters, and Authors. The focus is on implementing high-performance query operations (including text searches, compound genre filtering, chapter rank calculations, and read count updates).

## Inferred Requirements

| ID  | Inferred Requirement | Source |
|-----|----------------------|--------|
| R1  | CRUD endpoints for Novels, chapters, and authors with case-insensitive, genre-based, and compound search options | [API_PATHS.md](file:///d:/NODEJS_Projects/NovelNestBackend/API_PATHS.md) |
| R2  | Special query logic to calculate a chapter's rank within a novel ("First", "Middle", or "Last" based on sequence numbers) | [API_PATHS.md](file:///d:/NODEJS_Projects/NovelNestBackend/API_PATHS.md) |
| R3  | Endpoint to safely increment a novel's `readCount` transactionally | [API_PATHS.md](file:///d:/NODEJS_Projects/NovelNestBackend/API_PATHS.md) |
| R4  | Author listing and association mappings linked to Novels | [API_PATHS.md](file:///d:/NODEJS_Projects/NovelNestBackend/API_PATHS.md) |

## High-Level Structure

```
src/
├── controllers/
│   ├── novel-controller.ts
│   ├── chapter-controller.ts
│   └── author-controller.ts
├── services/
│   ├── novel-service.ts     # Handles compound filtering & read-count transactional updates
│   ├── chapter-service.ts   # Resolves chapter ranking logic & contents
│   └── author-service.ts    # Author database CRUD queries
├── routes/
│   ├── novel-routes.ts      # Exposes /api/novels/*, /api/update_novel/*, /api/novel-info/*
│   ├── chapter-routes.ts    # Exposes /api/chapter/*
│   └── author-routes.ts     # Exposes /api/authors/*
```

## Tech Choices

- **Prisma Transactions:** Used in read-count increment updates to prevent race conditions during updates.
- **SQL Case-Insensitive Queries:** Leveraged through Prisma's native `mode: 'insensitive'` filter modifier.

## Patterns & Conventions

- **Flexible Controller Actions:** Custom routing methods map to specific legacy query requirements (such as `/novel_fantasy` or `/advanced_search`).
- **Authorization Guarding:** Public endpoints allow read access. Write operations (POST, PUT, DELETE) require administrative access or valid session validation.

## Data Models

Prisma schema mappings from [AGENTS.md](file:///d:/NODEJS_Projects/NovelNestBackend/AGENTS.md):
- `Novel` (primary model)
- `NovelChapter` (linked by `novelId`)
- `Author` (linked by `novelId`)

## API Contracts / Interfaces

### Novels Router (`/api/novels/*` & others)

- `GET /api/novels/` — Lists novels (optional pagination).
- `GET /api/novels/novel/?novel_id=...` — Fetch specific novel.
- `GET /api/novels/search/?novel_name=...` — Case-insensitive title lookup. Returns `404` if empty.
- `GET /api/novels/top/` — Return top 5 novels ordered by `readCount` descending.
- `GET /api/novels/novel_genre/?genre=...` — Returns novels of matching boolean flags (e.g. `fantasy`, `isekai`).
- `GET /api/novels/advanced_search/?novel_name=...&action=...` — Compound filter.
- `GET /api/update_novel/read_count_update/?novel_id=...` — Increments count by 1.

### Chapters Router (`/api/chapter/*` & `/api/novel-info/*`)

- `GET /api/chapter/chapters/?novel_id=...` — Lists all chapters for a novel.
- `GET /api/chapter/contents/?novel_id=...&cpt_no=...` — Fetches text.
- `GET /api/chapter/chapter_rank/?novel_id=...&cpt_no=...` — Returns `{ rank: "First" | "Middle" | "Last" }`.
- `GET /api/novel-info/chapters/?novel_id=...` — Serialized list specifically for novel-info views.

### Authors Router (`/api/authors/*`)

- `GET /api/authors/get_authors/?novel_id=...` — Fetch authors for a novel.

## Change Footprint

### New files / modules

- `src/controllers/novel-controller.ts`
- `src/controllers/chapter-controller.ts`
- `src/controllers/author-controller.ts`
- `src/services/novel-service.ts`
- `src/services/chapter-service.ts`
- `src/services/author-service.ts`
- `src/routes/novel-routes.ts`
- `src/routes/chapter-routes.ts`
- `src/routes/author-routes.ts`

### Modified files / modules

- `src/routes/index.ts` (Register novel, chapter, author, novel-info, update_novel routers)

---

# Tasks

## Task T1: Implement Novels CRUD & query endpoints

> **Status:** not started
> **Effort:** m
> **Priority:** critical
> **Depends on:** None
> **Satisfies REQs:** R1, R3
> **Footprint slice:** New `src/services/novel-service.ts`, `src/controllers/novel-controller.ts`, `src/routes/novel-routes.ts`.

### Description
Implement service and controller methods to retrieve, search, and update novels. Include case-insensitive name filtering, single genre filtering, and compound search (`advanced_search`). Implement transactional read-count increments.

### Test Plan
- Create test records and verify search matches partially.
- Test `/api/novels/top`: confirm sorting order of read counts.
- Concurrent read-count increment requests: verify transaction safety.

---

## Task T2: Implement NovelChapters CRUD & custom logic

> **Status:** not started
> **Effort:** m
> **Priority:** critical
> **Depends on:** T1
> **Satisfies REQs:** R2
> **Footprint slice:** New `src/services/chapter-service.ts`, `src/controllers/chapter-controller.ts`, `src/routes/chapter-routes.ts`.

### Description
Implement chapter listing and contents retrieval. Add rank calculation comparing selected `chapterNo` with database minimum and maximum sequences for the specified novel ID.

### Test Plan
- Query `/api/chapter/chapter_rank` for chapter 1 in a 5-chapter novel: verify it returns `First`.
- Query chapter 3: verify it returns `Middle`.
- Query chapter 5: verify it returns `Last`.
- Query content of specific chapter and verify text returns correctly.

---

## Task T3: Implement Authors CRUD and association logic

> **Status:** not started
> **Effort:** s
> **Priority:** high
> **Depends on:** T1
> **Satisfies REQs:** R4
> **Footprint slice:** New `src/services/author-service.ts`, `src/controllers/author-controller.ts`, `src/routes/author-routes.ts`.

### Description
Implement endpoints to view and manage authors. Enable fetching author records associated with a specific novel ID.

### Test Plan
- Insert novel and linked authors. Retrieve authors by `novel_id` and check payload matching.
- Verify CRUD endpoints return expected results.
