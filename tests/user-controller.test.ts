import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app';

// Mock the authMiddleware so that we bypass Appwrite requests for integration testing
vi.mock('../src/middleware/auth-middleware', () => {
  return {
    authMiddleware: (req: any, res: any, next: any) => {
      req.userId = 42;
      req.user = { id: 42, appwriteUserId: 'appwrite-42', email: 'user@test.com' };
      next();
    },
    default: (req: any, res: any, next: any) => {
      req.userId = 42;
      req.user = { id: 42, appwriteUserId: 'appwrite-42', email: 'user@test.com' };
      next();
    },
  };
});

// Mock the UserService calls
vi.mock('../src/services/user-service', () => {
  return {
    UserService: {
      getAllUsers: vi.fn().mockResolvedValue([
        { id: 42, appwriteUserId: 'appwrite-42', email: 'user@test.com', displayName: 'User 42' },
        { id: 43, appwriteUserId: 'appwrite-43', email: 'other@test.com', displayName: 'User 43' },
      ]),
      getUserById: vi.fn().mockImplementation((id: number) => {
        if (id === 42) {
          return Promise.resolve({ id: 42, appwriteUserId: 'appwrite-42', email: 'user@test.com', displayName: 'User 42' });
        }
        return Promise.resolve(null);
      }),
    },
  };
});

describe('User Controller Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('GET /api/users should list all users', async () => {
    const res = await request(app).get('/api/users');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBe(2);
    expect(res.body.data[0].email).toBe('user@test.com');
  });

  it('GET /api/users/:id should return single user if exists', async () => {
    const res = await request(app).get('/api/users/42');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(42);
  });

  it('GET /api/users/:id should return 404 if user not found', async () => {
    const res = await request(app).get('/api/users/99');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/users/get_user should retrieve user by query param in list format', async () => {
    const res = await request(app).get('/api/users/get_user?id=42');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0].id).toBe(42);
  });

  it('GET /api/users/get_user should return empty list if query param id not found', async () => {
    const res = await request(app).get('/api/users/get_user?id=99');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});
