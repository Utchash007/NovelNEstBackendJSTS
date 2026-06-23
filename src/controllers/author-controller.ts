import { Request, Response, NextFunction } from 'express';
import { AuthorService } from '../services/author-service';
import { successResponse, AppError } from '../utils/response';

export class AuthorController {
  public static async getAllAuthors(req: Request, res: Response, next: NextFunction) {
    try {
      const authors = await AuthorService.getAllAuthors();
      return successResponse(res, authors, 'Authors fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async getAuthorById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (isNaN(id)) {
        throw new AppError('Invalid Author ID format', 400);
      }

      const author = await AuthorService.getAuthorById(id);
      if (!author) {
        throw new AppError('Author not found', 404);
      }

      return successResponse(res, author, 'Author fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async getAuthorsByNovelId(req: Request, res: Response, next: NextFunction) {
    try {
      const queryId = req.query.novel_id;
      if (!queryId) {
        throw new AppError('novel_id query parameter is required', 400);
      }

      const novelId = parseInt(queryId as string, 10);
      if (isNaN(novelId)) {
        throw new AppError('Invalid novel_id format', 400);
      }

      const authors = await AuthorService.getAuthorsByNovelId(novelId);
      return successResponse(res, authors, 'Authors for novel fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const author = await AuthorService.createAuthor(req.body);
      return successResponse(res, author, 'Author created successfully', 201);
    } catch (error) {
      return next(error);
    }
  }

  public static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (isNaN(id)) {
        throw new AppError('Invalid Author ID', 400);
      }

      const author = await AuthorService.updateAuthor(id, req.body);
      return successResponse(res, author, 'Author updated successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (isNaN(id)) {
        throw new AppError('Invalid Author ID', 400);
      }

      await AuthorService.deleteAuthor(id);
      return successResponse(res, null, 'Author deleted successfully');
    } catch (error) {
      return next(error);
    }
  }
}

export default AuthorController;
