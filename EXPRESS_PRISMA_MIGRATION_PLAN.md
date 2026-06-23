# Express + Prisma Migration Plan

This document describes what would need to change if this Django project were transformed into an Express.js application using Prisma.

## What Exists Today

- Django REST API with route groups for users, novels, chapters, authors, bookmarks, read history, and ratings.
- PostgreSQL database with tables for `novel`, `novel_chapter`, `authors`, `rating`, `bookmark`, `read_history`, and user-related tables.
- JWT authentication already in the current API design.
- Query-heavy endpoints for search, genre filters, chapter lookups, ratings, bookmarks, and reading history.

## What Needs To Be Rebuilt

### 1. Project Setup

- Create a new Node.js project.
- Choose JavaScript or TypeScript, then keep it consistent across the app.
- Install the core stack:
  - `express`
  - `prisma`
  - `@prisma/client`
  - `cors`
  - `dotenv`
  - `jsonwebtoken`
  - `bcrypt` or `bcryptjs` if password hashing is needed
  - a validator such as `zod` or `joi`
- Add development tooling such as `nodemon` or `tsx`.

### 2. Database Layer

- Translate the current Django tables into a Prisma schema.
- Keep the existing PostgreSQL database if the goal is migration without data loss.
- Use Prisma `@@map` and `@map` where needed so Prisma can work against the current table and column names.
- Create a fresh auth `User` table instead of reusing Django's `auth_user` or `myapp.AuthUser` models.
- Do not carry over Django auth/admin tables unless they are needed for historical data migration only.

### 3. Authentication

- Replace Django auth and SimpleJWT with an Express JWT flow.
- Implement login, token issuance, refresh, and token verification endpoints.
- Define a single application-owned `User` table for registration, login, and authorization.
- Store password hashes, roles/flags, and timestamps in that new table.
- Store passwords with secure hashing before any migration goes live.

### 4. API Route Rebuild

Recreate the current route groups in Express:

- User routes
- Novel routes
- Chapter routes
- Author routes
- Bookmark routes
- Read history routes
- Rating routes

Each route group should include the same behaviors that exist now, including query-based filters and custom actions.

### 5. Business Logic Port

Port the Django view logic into Express controllers and services:

- Novel search by name
- Top novels by read count
- Genre-based novel filters
- Advanced search combining genres and a name filter
- Fetch chapters by novel ID
- Fetch chapter content by novel ID and chapter number
- Compute first/middle/last chapter position
- Increment novel read count
- Get authors by novel ID
- Fetch bookmarks by user and novel
- Fetch latest history rows per novel
- Create/update user ratings and calculate averages

### 6. Validation And Error Handling

- Replace Django response handling with Express JSON responses.
- Add schema validation for query parameters and request bodies.
- Standardize error codes and messages.
- Fix places where the current code returns `500` for missing parameters; those should usually be `400` in an Express rewrite.

### 7. Testing

- Add unit tests for service functions.
- Add route/controller tests for the API endpoints.
- Add database integration tests for Prisma queries.

### 8. Data Migration

- If keeping the existing PostgreSQL data, write a mapping strategy from the Django tables to Prisma models.
- Confirm which tables should remain untouched and which should be renamed or simplified.
- If the Django auth tables are not needed, migrate only the data that the Express app actually uses.

### 9. Deployment And Operations

- Add environment variables for database URL, JWT secret, token lifetimes, and CORS settings.
- Replace Django-specific deployment steps with a Node deployment workflow.
- Add migration commands for Prisma.

## Suggested Build Order

1. Initialize the Node project.
2. Define the Prisma schema.
3. Generate Prisma client and run the first migration.
4. Implement authentication.
5. Port novels, chapters, authors, bookmarks, history, and ratings.
6. Add validation and tests.
7. Review data migration and deployment.

## Main Risks

- The current Django code uses both a custom user model and Django's built-in `User` in different places, but the new stack should standardize on one fresh `User` table.
- Several relations are stored as integer fields rather than foreign keys, so the Prisma schema needs a decision on whether to keep that shape or normalize it.
- The legacy schema file includes extra auth and admin tables that should be left behind unless a one-time data migration needs them.
