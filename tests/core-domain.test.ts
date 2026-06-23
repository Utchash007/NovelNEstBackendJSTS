import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app';

// Mock authMiddleware to allow tests to run without header checks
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
vi.mock('../src/services/novel-service', () => {
  return {
    NovelService: {
      getAllNovels: vi.fn().mockResolvedValue([{ novelId: 1, novelName: 'My Novel', readCount: 10 }]),
      getNovelById: vi.fn().mockImplementation((id: number) => {
        if (id === 1) return Promise.resolve({ novelId: 1, novelName: 'My Novel', readCount: 10 });
        return Promise.resolve(null);
      }),
      searchNovelsByName: vi.fn().mockImplementation((name: string) => {
        if (name.toLowerCase().includes('my')) {
          return Promise.resolve([{ novelId: 1, novelName: 'My Novel', readCount: 10 }]);
        }
        return Promise.resolve([]);
      }),
      getTopNovels: vi.fn().mockResolvedValue([{ novelId: 1, novelName: 'My Novel', readCount: 10 }]),
      getNovelsByGenreFlag: vi.fn().mockResolvedValue([{ novelId: 1, novelName: 'My Novel', fantasy: true }]),
      advancedSearch: vi.fn().mockResolvedValue([{ novelId: 1, novelName: 'My Novel' }]),
      incrementReadCount: vi.fn().mockImplementation((id: number) => {
        if (id === 1) return Promise.resolve({ novelId: 1, novelName: 'My Novel', readCount: 11 });
        return Promise.resolve(null);
      }),
      createNovel: vi.fn().mockResolvedValue({ novelId: 2, novelName: 'New Novel' }),
      updateNovel: vi.fn().mockResolvedValue({ novelId: 1, novelName: 'Updated Novel' }),
      deleteNovel: vi.fn().mockResolvedValue(true),
    },
  };
});

vi.mock('../src/services/chapter-service', () => {
  return {
    ChapterService: {
      getChaptersByNovelId: vi.fn().mockResolvedValue([{ descriptId: 10, novelId: 1, chapterNo: 1, chapterTitle: 'Ch 1' }]),
      getChapterContent: vi.fn().mockImplementation((novelId: number, chapterNo: number) => {
        if (novelId === 1 && chapterNo === 1) {
          return Promise.resolve({ descriptId: 10, novelId: 1, chapterNo: 1, chapterText: 'Hello content' });
        }
        return Promise.resolve(null);
      }),
      getChapterRank: vi.fn().mockImplementation((novelId: number, chapterNo: number) => {
        if (novelId === 1 && chapterNo === 1) return Promise.resolve('First');
        if (novelId === 1 && chapterNo === 2) return Promise.resolve('Last');
        return Promise.resolve(null);
      }),
      createChapter: vi.fn().mockResolvedValue({ descriptId: 11, novelId: 1, chapterNo: 3 }),
    },
  };
});

vi.mock('../src/services/author-service', () => {
  return {
    AuthorService: {
      getAuthorsByNovelId: vi.fn().mockResolvedValue([{ id: 5, novelId: 1, author: 'Author Name' }]),
    },
  };
});

describe('Core Domain API Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // --- Novels Route Tests ---
  it('GET /api/novels should return all novels', async () => {
    const res = await request(app).get('/api/novels');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data[0].novelName).toBe('My Novel');
  });

  it('GET /api/novels/search should return matches or 404', async () => {
    let res = await request(app).get('/api/novels/search?novel_name=my');
    expect(res.status).toBe(200);
    expect(res.body.data[0].novelName).toBe('My Novel');

    res = await request(app).get('/api/novels/search?novel_name=missing');
    expect(res.status).toBe(404);
  });

  it('GET /api/novels/top should return top list', async () => {
    const res = await request(app).get('/api/novels/top');
    expect(res.status).toBe(200);
    expect(res.body.data[0].readCount).toBe(10);
  });

  it('GET /api/novels/novel_fantasy should return genre list', async () => {
    const res = await request(app).get('/api/novels/novel_fantasy');
    expect(res.status).toBe(200);
    expect(res.body.data[0].novelName).toBe('My Novel');
  });

  it('GET /api/novels/advanced_search should search filter', async () => {
    const res = await request(app).get('/api/novels/advanced_search?novel_name=my&fantasy=true');
    expect(res.status).toBe(200);
    expect(res.body.data[0].novelName).toBe('My Novel');
  });

  // --- Read Count Increment Route Tests ---
  it('GET /api/update_novel/read_count_update should increment read count', async () => {
    const res = await request(app).get('/api/update_novel/read_count_update?novel_id=1');
    expect(res.status).toBe(200);
    expect(res.body.data.readCount).toBe(11);
  });

  // --- Chapters Route Tests ---
  it('GET /api/chapter/chapters should list chapters for a novel', async () => {
    const res = await request(app).get('/api/chapter/chapters?novel_id=1');
    expect(res.status).toBe(200);
    expect(res.body.data[0].chapterTitle).toBe('Ch 1');
  });

  it('GET /api/chapter/contents should fetch chapter content', async () => {
    const res = await request(app).get('/api/chapter/contents?novel_id=1&cpt_no=1');
    expect(res.status).toBe(200);
    expect(res.body.data.chapterText).toBe('Hello content');
  });

  it('GET /api/chapter/chapter_rank should fetch rank string', async () => {
    const res = await request(app).get('/api/chapter/chapter_rank?novel_id=1&cpt_no=1');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ rank: 'First' });
  });

  it('GET /api/novel-info/chapters should fetch info-view chapters list', async () => {
    const res = await request(app).get('/api/novel-info/chapters?novel_id=1');
    expect(res.status).toBe(200);
    expect(res.body.data[0].chapterTitle).toBe('Ch 1');
  });

  // --- Authors Route Tests ---
  it('GET /api/authors/get_authors should retrieve novel authors', async () => {
    const res = await request(app).get('/api/authors/get_authors?novel_id=1');
    expect(res.status).toBe(200);
    expect(res.body.data[0].author).toBe('Author Name');
  });
});
