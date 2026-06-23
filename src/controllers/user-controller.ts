import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user-service';
import { successResponse, AppError } from '../utils/response';

export class UserController {
  /**
   * List all registered user profiles.
   */
  public static async getAllUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const users = await UserService.getAllUsers();
      return successResponse(res, users, 'Users fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Fetch a user by primary key ID.
   */
  public static async getUserById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (isNaN(id)) {
        throw new AppError('Invalid user ID', 400);
      }

      const user = await UserService.getUserById(id);
      if (!user) {
        throw new AppError('User not found', 404);
      }

      return successResponse(res, user, 'User profile fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Fetch user by query parameter id (legacy /get_user/?id=... endpoint).
   */
  public static async getUserByQuery(req: Request, res: Response, next: NextFunction) {
    try {
      const queryId = req.query.id;
      if (!queryId) {
        throw new AppError('Missing user ID parameter', 400);
      }

      const id = parseInt(queryId as string, 10);
      if (isNaN(id)) {
        throw new AppError('Invalid user ID parameter', 400);
      }

      const user = await UserService.getUserById(id);
      
      // Return serialized rows (list format) to match Django REST Framework queryset output
      const responseRows = user ? [user] : [];
      return res.status(200).json(responseRows);
    } catch (error) {
      return next(error);
    }
  }
}

export default UserController;
