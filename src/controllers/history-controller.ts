import { Request, Response, NextFunction } from 'express';
import { HistoryService } from '../services/history-service';
import { successResponse, AppError } from '../utils/response';

export class HistoryController {
  /**
   * Log a new reading history entry (POST /api/user_history/).
   */
  public static async log(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.userId;
      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      const { novelId, chapterNo } = req.body;
      if (!novelId || !chapterNo) {
        throw new AppError('novelId and chapterNo are required', 400);
      }

      const history = await HistoryService.logHistory(userId, novelId, chapterNo);
      return successResponse(res, history, 'Reading history logged successfully', 201);
    } catch (error: any) {
      if (error.message === 'Novel not found') {
        return next(new AppError(error.message, 404));
      }
      return next(error);
    }
  }

  /**
   * Return the latest read-history entry per novel for the given user (GET /api/history/get_history/?id=...).
   */
  public static async getHistoryList(req: Request, res: Response, next: NextFunction) {
    try {
      const queryId = req.query.id;
      const userId = queryId ? parseInt(queryId as string, 10) : req.userId;

      if (!userId || isNaN(userId)) {
        throw new AppError('User ID is required', 400);
      }

      const historyList = await HistoryService.getLatestHistoryPerNovel(userId);
      // Return as list to match Django list filtering output format
      return res.status(200).json(historyList);
    } catch (error) {
      return next(error);
    }
  }
}

export default HistoryController;
