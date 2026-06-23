import { Request, Response, NextFunction } from 'express';
import { BookmarkService } from '../services/bookmark-service';
import { successResponse, AppError } from '../utils/response';

export class BookmarkController {
  /**
   * Create or update a bookmark for the current user.
   */
  public static async upsert(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.userId;
      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      const { novelId, chapterNo } = req.body;
      if (!novelId || !chapterNo) {
        throw new AppError('novelId and chapterNo are required', 400);
      }

      const bookmark = await BookmarkService.upsertBookmark(userId, novelId, chapterNo);
      return successResponse(res, bookmark, 'Bookmark saved successfully', 200);
    } catch (error: any) {
      if (error.message === 'Novel not found') {
        return next(new AppError(error.message, 404));
      }
      return next(error);
    }
  }

  /**
   * Get all bookmarks for a specific user (legacy GET /api/bookmarks/get/?id=...).
   */
  public static async getByUser(req: Request, res: Response, next: NextFunction) {
    try {
      const queryId = req.query.id;
      const userId = queryId ? parseInt(queryId as string, 10) : req.userId;

      if (!userId || isNaN(userId)) {
        throw new AppError('User ID is required', 400);
      }

      const bookmarks = await BookmarkService.getBookmarksByUser(userId);
      // Return as list to match Django list filtering output format
      return res.status(200).json(bookmarks);
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Get specific bookmark for a user and novel (legacy GET /api/bookmarks/get_bookmark/?id=...&novel_id=...).
   */
  public static async getSpecific(req: Request, res: Response, next: NextFunction) {
    try {
      const queryId = req.query.id;
      const novelQueryId = req.query.novel_id;

      const userId = queryId ? parseInt(queryId as string, 10) : req.userId;
      if (!userId || isNaN(userId)) {
        throw new AppError('User ID is required', 400);
      }

      if (!novelQueryId) {
        throw new AppError('novel_id query parameter is required', 400);
      }

      const novelId = parseInt(novelQueryId as string, 10);
      if (isNaN(novelId)) {
        throw new AppError('Invalid novel_id format', 400);
      }

      const bookmark = await BookmarkService.getBookmarkByUserAndNovel(userId, novelId);
      // Return list format to match Django list filtering output
      const response = bookmark ? [bookmark] : [];
      return res.status(200).json(response);
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Delete a bookmark by ID.
   */
  public static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (isNaN(id)) {
        throw new AppError('Invalid bookmark ID', 400);
      }

      await BookmarkService.deleteBookmark(id);
      return successResponse(res, null, 'Bookmark deleted successfully');
    } catch (error) {
      return next(error);
    }
  }
}

export default BookmarkController;
