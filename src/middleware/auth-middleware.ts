import { Request, Response, NextFunction } from 'express';
import { Client, Account } from 'node-appwrite';
import config from '../config';
import prisma from '../config/database';
import { AppError } from '../utils/response';

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Unauthorized: Missing or invalid token format', 401));
    }

    const token = authHeader.split(' ')[1];

    // Create a new client instance scoped to this user's JWT token
    const userClient = new Client()
      .setEndpoint(config.APPWRITE_ENDPOINT)
      .setProject(config.APPWRITE_PROJECT_ID)
      .setJWT(token);

    const account = new Account(userClient);

    let appwriteUser;
    try {
      appwriteUser = await account.get();
    } catch (err: any) {
      return next(new AppError(`Unauthorized: ${err.message || 'Invalid token'}`, 401));
    }

    // Find or create local User record
    let localUser = await prisma.user.findUnique({
      where: { appwriteUserId: appwriteUser.$id },
    });

    if (!localUser) {
      localUser = await prisma.user.create({
        data: {
          appwriteUserId: appwriteUser.$id,
          email: appwriteUser.email || null,
          displayName: appwriteUser.name || null,
        },
      });
    }

    req.userId = localUser.id;
    req.user = localUser;

    return next();
  } catch (error) {
    return next(error);
  }
};

export default authMiddleware;
// For CommonJS compatibility or named imports
export { authMiddleware as protect };
