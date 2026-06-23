import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app';

// Mock authMiddleware to allow tests to run with a fixed user context
vi.mock('../src/middleware/auth-middleware', () => {
  return {
    authMiddleware: (req: any, res: any, next: any) => {
      req.userId = 42;
      req.user = { id: 42, appwriteUserId: 'appwrite-42' };
      next();
    },
    default: (req: any, res: any, next: any) => {
      req.userId = 42;
      req.user = { id: 42, appwriteUserId: 'appwrite-42' };
      next();
    },
  };
});

// Mock services
vi.mock('../src/services/bookmark-service', () => {
  return {
    BookmarkService: {
      upsertBookmark: vi.fn().mockImplementation((userId: number, novelId: number, chapterNo: number) => {
        if (novelId === 999) throw new Error('Novel not found');
        return Promise.resolve({ bookmarkId: 1, userId, novelId, chapterNo });
      }),
      getBookmarksByUser: vi.fn().mockResolvedValue([
        { bookmarkId: 1, userId: 42, novelId: 1, chapterNo: 5, novel: { novelName: 'My Novel' } }
      ]),
      getBookmarkByUserAndNovel: vi.fn().mockImplementation((userId: number, novelId: number) => {
        if (novelId === 1) {
          return Promise.resolve({ bookmarkId: 1, userId, novelId, chapterNo: 5 });
        }
        return Promise.resolve(null);
      }),
    },
  };
});

vi.mock('../src/services/history-service', () => {
  return {
    HistoryService: {
      logHistory: vi.fn().mockImplementation((userId: number, novelId: number, chapterNo: number) => {
        if (novelId === 999) throw new Error('Novel not found');
        return Promise.resolve({ id: 1, userId, novelId, chapterNo, timeline: '2026-06-23T12:00:00.000Z' });
      }),
      getLatestHistoryPerNovel: vi.fn().mockResolvedValue([
        { id: 1, userId: 42, novelId: 1, chapterNo: 5, timeline: '2026-06-23T12:00:00.000Z', novel: { novelName: 'My Novel' } }
      ]),
    },
  };
});

vi.mock('../src/services/rating-service', () => {
  return {
    RatingService: {
      getAverageRating: vi.fn().mockResolvedValue(4.5),
      getUserRating: vi.fn().mockImplementation((userId: number, novelId: number) => {
        if (novelId === 1) {
          return Promise.resolve({ ratingId: 1, userId, novelId, userRating: 4.5 });
        }
        return Promise.resolve(null);
      }),
      upsertRatingAndRecalculate: vi.fn().mockImplementation((userId: number, novelId: number, rating: number) => {
        if (novelId === 999) throw new Error('Novel not found');
        return Promise.resolve({ ratingId: 1, userId, novelId, userRating: rating });
      }),
    },
  };
});

describe('User-Scoped API Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // --- Bookmark Tests ---
  describe('Bookmarks API', () => {
    it('POST /api/bookmarks should upsert a bookmark', async () => {
      const res = await request(app)
        .post('/api/bookmarks')
        .send({ novelId: 1, chapterNo: 10 });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.chapterNo).toBe(10);
      expect(res.body.data.novelId).toBe(1);
    });

    it('POST /api/bookmarks should return 400 if validation fails', async () => {
      const res = await request(app)
        .post('/api/bookmarks')
        .send({ novelId: 'invalid-id', chapterNo: 10 });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('GET /api/bookmarks/get should return user bookmarks list', async () => {
      const res = await request(app).get('/api/bookmarks/get?id=42');

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body[0].novel.novelName).toBe('My Novel');
    });

    it('GET /api/bookmarks/get_bookmark should return specific bookmark array', async () => {
      const res = await request(app).get('/api/bookmarks/get_bookmark?id=42&novel_id=1');

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body[0].chapterNo).toBe(5);
    });
  });

  // --- Read History Tests ---
  describe('Read History API', () => {
    it('POST /api/user_history should log reading progress', async () => {
      const res = await request(app)
        .post('/api/user_history')
        .send({ novelId: 1, chapterNo: 2 });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.chapterNo).toBe(2);
    });

    it('GET /api/history/get_history should retrieve latest history list', async () => {
      const res = await request(app).get('/api/history/get_history?id=42');

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body[0].novel.novelName).toBe('My Novel');
    });
  });

  // --- Ratings Tests ---
  describe('Ratings API', () => {
    it('GET /api/rating/avgrate should return novel average rating', async () => {
      const res = await request(app).get('/api/rating/avgrate?novel_id=1');

      expect(res.status).toBe(200);
      expect(res.body.average_rating).toBe(4.5);
    });

    it('POST /api/rating/user_rating should fetch user rating if parameter=1', async () => {
      const res = await request(app)
        .post('/api/rating/user_rating?parameter=1')
        .send({ novelId: 1 });

      expect(res.status).toBe(200);
      expect(res.body.userRating).toBe(4.5);
    });

    it('POST /api/rating/user_rating should upsert rating if parameter=2', async () => {
      const res = await request(app)
        .post('/api/rating/user_rating?parameter=2')
        .send({ novelId: 1, userRating: 4.0 });

      expect(res.status).toBe(200);
      expect(res.body.userRating).toBe(4.0);
    });

    it('POST /api/rating/user_rating should return average rating by default', async () => {
      const res = await request(app)
        .post('/api/rating/user_rating')
        .send({ novelId: 1 });

      expect(res.status).toBe(200);
      expect(res.body.average_rating).toBe(4.5);
    });

    it('POST /api/rating/user_rating should fail if parameter=2 and userRating is missing', async () => {
      const res = await request(app)
        .post('/api/rating/user_rating?parameter=2')
        .send({ novelId: 1 });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});
