# NovelNest Backend

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Prisma ORM](https://img.shields.io/badge/Prisma_ORM-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Appwrite](https://img.shields.io/badge/Appwrite-FD366E?style=for-the-badge&logo=appwrite&logoColor=white)](https://appwrite.io/)

A modern, type-safe rebuild of the legacy Django REST API for the **NovelNest novel-reading platform**. This backend is built using **Express.js + TypeScript**, utilizes **Prisma ORM** with **PostgreSQL** for persistence, and delegates authentication securely to **Appwrite** using its server-side SDK.

---

## 🚀 Key Features

*   **Secure Authentication**: Fully delegated to Appwrite (passwords and sessions managed externally).
*   **Local User Sync**: Auto-syncs Appwrite users on access to a lightweight local `User` table in Prisma to maintain foreign-key constraints and cascading deletes.
*   **Novels & Chapters CRUD**: Rich querying including search by genres, top novels by read count, case-insensitive searches, and advanced filters.
*   **Dynamic Chapter Ranking**: Automatically computes if a chapter is `First`, `Middle`, or `Last` relative to the novel's total chapters.
*   **User Interactions**: Tracking for ratings (0.0–5.0 scale), bookmarks (saved reading position), and comprehensive read history.
*   **Robust Seed & Migration**: Automated data pipeline scripts to parse legacy database dumps and map them directly to the modern Prisma relational schema.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose / Rationale |
| :--- | :--- | :--- |
| **Runtime** | Node.js | Fast, asynchronous JavaScript runtime |
| **Language** | TypeScript | Strong typing, autocompletion, compile-time safety |
| **Framework** | Express.js | Standard lightweight routing engine |
| **Database** | PostgreSQL | Robust relational storage with Prisma adapter |
| **ORM** | Prisma (v7+) | Auto-generated client, database schema-first sync, type safety |
| **Auth** | Appwrite (Node.js SDK) | External identity provider (handles JWT, MFA, session lifecycle) |
| **Validation** | Zod | Request body/param schema validation |
| **Testing** | Vitest + Supertest | Unit & Integration testing suite |

---

## 📂 Project Structure

```
NovelNestBackend/
├── prisma/
│   └── schema.prisma           # Prisma schema (models, mappings, relationships)
├── specs/                      # Requirements and architecture specifications
├── src/
│   ├── config/
│   │   ├── index.ts            # Configuration and environment variables validation
│   │   ├── database.ts         # Prisma client singleton (using @prisma/adapter-pg)
│   │   └── appwrite.ts         # Appwrite server SDK initialization
│   ├── controllers/            # Controller layers handling HTTP requests
│   ├── middleware/             # Auth checks, validation filters, global error handling
│   ├── routes/                 # Express endpoint route mapping
│   ├── services/               # Business logic and Prisma operations
│   ├── types/                  # Shared TypeScript type definitions
│   ├── utils/                  # Loggers, response helpers, and migration tools
│   ├── app.ts                  # App configuration & middleware initialization
│   └── index.ts                # App entry point (app.listen)
├── tests/                      # Mirror testing suite (Vitest)
├── .env.example                # Template for environment configuration
└── tsconfig.json               # TypeScript compiler options
```

---

## ⚙️ Setup & Installation

### 1. Prerequisites
Ensure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (v18+)
*   [PostgreSQL](https://www.postgresql.org/) database instance
*   An active [Appwrite Project](https://cloud.appwrite.io/) with a Server-Side API Key configured.

### 2. Install Dependencies
Clone the repository and run:
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory and populate it based on `.env.example`:
```env
# Database
DATABASE_URL="postgres://username:password@localhost:5432/novelnest"

# Appwrite Configurations
APPWRITE_ENDPOINT="https://cloud.appwrite.io/v1"
APPWRITE_PROJECT_ID="your-project-id"
APPWRITE_API_KEY="your-server-side-api-key"

# App Configurations
PORT=3000
NODE_ENV="development"
CORS_ORIGIN="http://localhost:3000"
```

### 4. Database Initialization
Sync the PostgreSQL database with the Prisma schema:
```bash
npx prisma db push
```

### 5. Migrate Legacy Data
If you have a legacy database dump saved under `migration data.txt` in the root folder, run the automated parser script to clean, transform, and load it into your database:
```bash
npx tsx src/utils/migrate-data.ts
```

---

## 🏃 Scripts Reference

*   **`npm run dev`**: Starts the development server using `tsx` in watch mode (auto-reload on code change).
*   **`npm run build`**: Compiles TS files to JavaScript (`dist/`).
*   **`npm run start`**: Runs the compiled JS application from the `dist/` directory.
*   **`npm run test`**: Runs the Vitest integration and unit tests.
*   **`npm run lint`**: Lints code with ESLint.
*   **`npm run format`**: Formats TS files with Prettier.

---

## 📡 API Reference

All routes are prefixed with `/api`. Below are the primary endpoints:

### Authentication & Users
*   `POST /api/auth/register` - Create Appwrite account.
*   `POST /api/auth/login` - Establish Appwrite session, returns session/JWT.
*   `POST /api/auth/logout` - Invalidate current session.
*   `GET  /api/auth/me` - Get current authenticated user profile.
*   `GET  /api/users/:id` - Read user profile from local database.

### Novels & Chapters
*   `GET  /api/novels` - Fetch novels list.
*   `GET  /api/novels/search/?novel_name=...` - Case-insensitive name search.
*   `GET  /api/novels/top` - Get top 5 novels ordered by read count.
*   `GET  /api/novels/novel_genre/?genre=...` - Filter by genre name.
*   `GET  /api/chapter/chapters/?novel_id=...` - Get all chapters for a novel.
*   `GET  /api/chapter/contents/?novel_id=...&cpt_no=...` - Fetch specific chapter text.
*   `GET  /api/chapter/chapter_rank/?novel_id=...&cpt_no=...` - Get chapter rank (`First` / `Middle` / `Last`).
*   `POST /api/update_novel/read_count_update/?novel_id=...` - Increment read count of a novel.

### User Metrics & Bookmarks
*   `GET  /api/bookmarks/get/?id=...` - Get user's saved bookmarks.
*   `POST /api/bookmarks` - Add or update a bookmark.
*   `GET  /api/history/get_history/?id=...` - Get user's latest reading history.
*   `POST /api/rating/user_rating` - Create or update a novel rating.

---

## ☁️ Deployment Guidelines

To deploy this backend API:

1.  **Configure Appwrite**: Ensure the deployment domain (e.g., `https://your-app.com`) is whitelisted in your Appwrite project settings.
2.  **Environment Variables**: Inject all environment variables listed in the `.env.example` into your hosting provider's config (e.g. Render, Railway, Heroku).
3.  **Build Step**:
    *   Build Command: `npm run build`
    *   Start Command: `node dist/index.js`
4.  **Database Hook**: Ensure `npx prisma db push` is run either in a release phase or post-install script during deployment to keep the database table schemas synchronized.
