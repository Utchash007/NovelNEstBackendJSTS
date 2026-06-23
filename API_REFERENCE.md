# NovelNest Backend — Express API Reference

All routes are prefix-scoped under `/api/`. Authentication is delegated to Appwrite, and authenticated endpoints expect an `Authorization: Bearer <JWT_TOKEN>` header.

---

## 📋 Table of Contents
1. [Health Check](#-health-check)
2. [Authentication Router](#-authentication-router)
3. [Users Router](#-users-router)
4. [Novels Router](#-novels-router)
5. [Chapters Router](#-chapters-router)
6. [Authors Router](#-authors-router)
7. [Bookmarks Router](#-bookmarks-router)
8. [Read History Router](#-read-history-router)
9. [Ratings Router](#-ratings-router)
10. [Vite + React Integration Guide](#-vite--react-integration-guide)

---

## 🩺 Health Check

| Endpoint | Method | Authentication | Description |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | No | Basic API status and health check. Returns `{ success: true, message: 'OK' }`. |

---

## 🔒 Authentication Router (`/api/auth/*`)

Endpoints managing registration and session context through Appwrite.

| Endpoint | Method | Authentication | Payload / Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | No | **Body**: `{ email, password, name }` | Registers a new account in Appwrite and syncs user details to the local database. |
| `/api/auth/login` | `POST` | No | **Body**: `{ email, password }` | Authenticates credentials and returns session details including a JWT access token. |
| `/api/auth/logout` | `POST` | **Yes** | None | Invalidates the active session inside Appwrite. |
| `/api/auth/me` | `GET` | **Yes** | None | Returns profile and session data of the currently logged-in user. |
| `/api/auth/refresh` | `POST` | **Yes** | None | Refreshes the Appwrite authentication tokens. |

---

## 👤 Users Router (`/api/users/*`)

Provides profile data synced into the local PostgreSQL database.

| Endpoint | Method | Authentication | Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `/api/users/` | `GET` | No | None | Returns a list of all user profiles registered in the database. |
| `/api/users/:id` | `GET` | No | **Params**: `id` (integer) | Returns details of a specific user profile by database primary key. |
| `/api/users/get_user/` | `GET` | No | **Query**: `?id=...` (integer) | Legacy endpoint returning matching user records inside a list/array format. |

---

## 📚 Novels Router (`/api/novels/*`)

Core content querying and details for books.

| Endpoint | Method | Authentication | Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `/api/novels/` | `GET` | No | None | Lists all novels in the system. |
| `/api/novels/:id` | `GET` | No | **Params**: `id` (integer)<br>**Query**: `?novel_id=...` | Returns a single novel's data (supports path parameters or query-param novel ID fallback). |
| `/api/novels/search/` | `GET` | No | **Query**: `?novel_name=...` | Case-insensitive prefix search. Returns `404` if no matches are found. |
| `/api/novels/top` | `GET` | No | None | Returns top 5 novels sorted by total read count descending. |
| `/api/novels/novel_fantasy` | `GET` | No | None | Filter list of novels that have the `fantasy` genre enabled. |
| `/api/novels/novel_isekai` | `GET` | No | None | Filter list of novels that have the `isekai` genre enabled. |
| `/api/novels/novel_adventure` | `GET` | No | None | Filter list of novels that have the `adventure` genre enabled. |
| `/api/novels/novel_action` | `GET` | No | None | Filter list of novels that have the `action` genre enabled. |
| `/api/novels/novel_slice_of_life` | `GET` | No | None | Filter list of novels that have the `sliceOfLife` genre enabled. |
| `/api/novels/novel_genre/` | `GET` | No | **Query**: `?genre=...` | Case-insensitive genre filter (accepted: `action`, `adventure`, `fantasy`, `isekai`, `slice_of_life`). |
| `/api/novels/advanced_search/` | `GET` | No | **Query**: `?novel_name=...&action=true&adventure=true&fantasy=true&isekai=true&slice_of_life=true` | Compound filters combining search term with boolean genre switches. |
| `/api/update_novel/read_count_update` | `GET` | No | **Query**: `?novel_id=...` | Increments the novel's total read count atomically. |

---

## 📖 Chapters Router (`/api/chapter/*`)

Contains chapter structures and contents.

| Endpoint | Method | Authentication | Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `/api/chapter/` | `GET` | No | None | Returns all chapters in the database. |
| `/api/chapter/:id` | `GET` | No | **Params**: `id` (integer) | Returns details of a specific chapter. |
| `/api/chapter/chapters/` | `GET` | No | **Query**: `?novel_id=...` | Lists all chapters associated with a novel. |
| `/api/novel-info/chapters` | `GET` | No | **Query**: `?novel_id=...` | Legacy endpoint returning the chapters list for novel-info views. |
| `/api/chapter/contents/` | `GET` | No | **Query**: `?novel_id=...&cpt_no=...` | Returns the text content for the specified novel and chapter number. |
| `/api/chapter/chapter_rank/` | `GET` | No | **Query**: `?novel_id=...&cpt_no=...` | Evaluates if the chapter position is `First`, `Middle`, or `Last` relative to other chapters. |

---

## ✍️ Authors Router (`/api/authors/*`)

Author profile associations.

| Endpoint | Method | Authentication | Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `/api/authors/` | `GET` | No | None | Lists all authors. |
| `/api/authors/:id` | `GET` | No | **Params**: `id` (integer) | Get author entry by primary key. |
| `/api/authors/get_authors/` | `GET` | No | **Query**: `?novel_id=...` | Returns all author profiles associated with a target novel. |

---

## 🔖 Bookmarks Router (`/api/bookmarks/*`)

Tracks reading progress for individual users.

| Endpoint | Method | Authentication | Parameters / Payload | Description |
| :--- | :--- | :--- | :--- | :--- |
| `/api/bookmarks/` | `POST` | **Yes** | **Body**: `{ novelId, chapterNo }` | Creates or updates the reading progress bookmark for the authenticated user (Zod validated). |
| `/api/bookmarks/get/` | `GET` | **Yes** | **Query**: `?id=...` (optional) | Lists all bookmarks of the user (returns array). Defaults to authenticated user if `id` is omitted. |
| `/api/bookmarks/get_bookmark/` | `GET` | **Yes** | **Query**: `?id=...&novel_id=...` | Fetches progress bookmark details matching the user and novel (returns array). |
| `/api/bookmarks/:id` | `DELETE` | **Yes** | **Params**: `id` (integer) | Deletes a bookmark. |

---

## 📜 Read History Router (`/api/user_history` & `/api/history/*`)

Keeps logs of when users open chapters.

| Endpoint | Method | Authentication | Parameters / Payload | Description |
| :--- | :--- | :--- | :--- | :--- |
| `/api/user_history` | `POST` | **Yes** | **Body**: `{ novelId, chapterNo }` | Appends a new timestamped log to the user's reading history (Zod validated). |
| `/api/history/get_history` | `GET` | **Yes** | **Query**: `?id=...` (optional) | Retrieves the latest read history entry per novel for the user (returns array). |

---

## ⭐ Ratings Router (`/api/rating/*`)

User ratings and calculations.

| Endpoint | Method | Authentication | Parameters / Payload | Description |
| :--- | :--- | :--- | :--- | :--- |
| `/api/rating/avgrate` | `GET` | No | **Query**: `?novel_id=...` | Computes and returns the overall average rating of a novel. |
| `/api/rating/user_rating` | `POST` | **Yes** | **Query**: `?parameter=1` (read rating)<br>**Query**: `?parameter=2` (save rating)<br>**Body**: `{ novelId, userRating }` | **Multipurpose Endpoint**:<br>• **parameter=1**: Returns the authenticated user's current rating for `novelId` (Zod validated).<br>• **parameter=2**: Saves rating (0.0 to 5.0) and recalculates the average rating in the `Novel` table inside a transaction.<br>• **Unspecified**: Returns the average rating for the target `novelId`. |

---

## ⚡ Vite + React Integration Guide

To connect a Vite + React frontend to this backend successfully without CORS or authentication failures, follow these setup guidelines.

### 1. Vite Development Proxy Config
To avoid CORS issues entirely during local development, configure a dev proxy in your `vite.config.ts` (or `vite.config.js`). This makes the Vite dev server act as a reverse proxy, forwarding `/api` calls to your Express backend:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000', // URL of your Express backend
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
```

With this proxy configured, you can call `/api/` endpoints directly on your frontend (e.g. `fetch('/api/novels')`) instead of specifying the absolute backend URL, which avoids standard browser CORS blockers.

### 2. Appwrite Auth & JWT Integration
Since authentication is handled by Appwrite, your React app should use the Appwrite Web SDK to register/login. 
To access protected Express endpoints (e.g., Bookmarks, Read History, or Ratings), the frontend must fetch a JWT on-the-fly from Appwrite and send it as a Bearer token in the `Authorization` header.

#### Example Appwrite Client Setup (`src/appwrite.js`):
```javascript
import { Client, Account } from 'appwrite';

const client = new Client()
    .setEndpoint('https://cloud.appwrite.io/v1') // Your Appwrite Endpoint
    .setProject('your-project-id');             // Your Appwrite Project ID

export const account = new Account(client);
export { client };
```

#### Example API Fetch Call with JWT (Axios):
```javascript
import axios from 'axios';
import { account } from './appwrite';

const api = axios.create({
  baseURL: '', // Leave empty if using Vite proxy, otherwise set backend URL
});

// Request interceptor to attach JWT token dynamically
api.interceptors.request.use(async (config) => {
  try {
    // Generate a fresh JWT from Appwrite on every request
    const session = await account.createJWT();
    config.headers.Authorization = `Bearer ${session.jwt}`;
  } catch (error) {
    // User is likely unauthenticated; let backend return 401
    console.warn('User not authenticated with Appwrite, no JWT sent.');
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Example Request to save a Bookmark:
export const saveBookmark = async (novelId, chapterNo) => {
  const response = await api.post('/api/bookmarks', { novelId, chapterNo });
  return response.data;
};
```

### 3. Production Environment Variables
In production, your Vite app will likely be served statically, and the proxy configuration only runs during development.
Use Vite environment variables in `.env` files to configure URLs:

*   **Development (`.env.development`)**:
    ```env
    VITE_API_URL="" # Empty so it falls back to the Vite dev proxy
    ```
*   **Production (`.env.production`)**:
    ```env
    VITE_API_URL="https://your-express-backend.onrender.com"
    ```

In your Axios/Fetch client config, reference it as:
```javascript
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
});
```

