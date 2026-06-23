import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authMiddleware } from '../src/middleware/auth-middleware';
import { Request, Response } from 'express';

const getMock = vi.fn();
const setJWTMock = vi.fn().mockReturnThis();
const setProjectMock = vi.fn().mockReturnThis();
const setEndpointMock = vi.fn().mockReturnThis();

vi.mock('node-appwrite', () => {
  class Client {
    setEndpoint = setEndpointMock;
    setProject = setProjectMock;
    setJWT = setJWTMock;
  }

  class Account {
    constructor() {}
    get = getMock;
  }

  return { Client, Account };
});

vi.mock('../src/config/database', () => {
  return {
    default: {
      user: {
        findUnique: vi.fn(),
        create: vi.fn(),
      },
    },
  };
});

describe('Auth Middleware Tests', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: any;

  beforeEach(() => {
    req = { headers: {} };
    res = {};
    next = vi.fn();
    vi.clearAllMocks();
  });

  it('should return 401 if authorization header is missing', async () => {
    await authMiddleware(req as Request, res as Response, next);
    expect(next).toHaveBeenCalledWith(expect.any(Error));
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(401);
    expect(err.message).toContain('Missing or invalid token format');
  });

  it('should return 401 if Appwrite fails to authenticate token', async () => {
    req.headers!.authorization = 'Bearer invalid-token';
    getMock.mockRejectedValue(new Error('Appwrite Invalid Token'));

    await authMiddleware(req as Request, res as Response, next);
    expect(next).toHaveBeenCalledWith(expect.any(Error));
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(401);
    expect(err.message).toContain('Appwrite Invalid Token');
  });

  it('should find Prisma user and attach it if exists', async () => {
    req.headers!.authorization = 'Bearer valid-token';
    getMock.mockResolvedValue({ $id: 'appwrite-id-123', email: 'test@example.com', name: 'Test User' });

    const prismaMock = (await import('../src/config/database')).default;
    const findUniqueMock = prismaMock.user.findUnique as any;
    findUniqueMock.mockResolvedValue({ id: 99, appwriteUserId: 'appwrite-id-123', email: 'test@example.com' });

    await authMiddleware(req as Request, res as Response, next);
    expect(next).toHaveBeenCalledWith();
    expect(req.userId).toBe(99);
    expect(req.user).toEqual({ id: 99, appwriteUserId: 'appwrite-id-123', email: 'test@example.com' });
  });

  it('should create Prisma user if user does not exist in local DB', async () => {
    req.headers!.authorization = 'Bearer valid-token';
    getMock.mockResolvedValue({ $id: 'appwrite-id-123', email: 'test@example.com', name: 'Test User' });

    const prismaMock = (await import('../src/config/database')).default;
    const findUniqueMock = prismaMock.user.findUnique as any;
    const createMock = prismaMock.user.create as any;

    findUniqueMock.mockResolvedValue(null);
    createMock.mockResolvedValue({ id: 100, appwriteUserId: 'appwrite-id-123', email: 'test@example.com', displayName: 'Test User' });

    await authMiddleware(req as Request, res as Response, next);
    expect(next).toHaveBeenCalledWith();
    expect(createMock).toHaveBeenCalledWith({
      data: {
        appwriteUserId: 'appwrite-id-123',
        email: 'test@example.com',
        displayName: 'Test User',
      },
    });
    expect(req.userId).toBe(100);
  });
});
