import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth-service';
import { successResponse, AppError } from '../utils/response';

export class AuthController {
  public static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, name } = req.body;

      if (!email || !password || !name) {
        throw new AppError('Email, password, and name are required', 400);
      }

      const result = await AuthService.register(email, password, name);
      return successResponse(res, result, 'User registered successfully', 201);
    } catch (error) {
      return next(error);
    }
  }

  public static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        throw new AppError('Email and password are required', 400);
      }

      const result = await AuthService.login(email, password);
      return successResponse(res, result, 'User logged in successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new AppError('Unauthorized: Missing token', 401);
      }

      const token = authHeader.split(' ')[1];
      await AuthService.logout(token);

      return successResponse(res, null, 'Logged out successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async me(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError('Unauthorized', 401);
      }

      return successResponse(res, req.user, 'Current user profile fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      // In Appwrite stateless API token architecture, clients regenerate JWTs on the client side
      // using the active web/native session. Here we provide a validation status response.
      return successResponse(res, { valid: true }, 'Session status is active');
    } catch (error) {
      return next(error);
    }
  }
}

export default AuthController;
