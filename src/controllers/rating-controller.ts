import { Request, Response, NextFunction } from 'express';
import { RatingService } from '../services/rating-service';
import { successResponse, AppError } from '../utils/response';

export class RatingController {
  /**
   * Get calculated average rating of a novel (GET /api/rating/avgrate/?novel_id=...).
   */
  public static async getAverage(req: Request, res: Response, next: NextFunction) {
    try {
      const novelQueryId = req.query.novel_id;
      if (!novelQueryId) {
        throw new AppError('novel_id query parameter is required', 400);
      }

      const novelId = parseInt(novelQueryId as string, 10);
      if (isNaN(novelId)) {
        throw new AppError('Invalid novel_id format', 400);
      }

      const avg = await RatingService.getAverageRating(novelId);
      // Django average rating endpoint returns the rating directly or in standard JSON
      return res.status(200).json({ average_rating: avg });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Multipurpose rating handler (POST /api/rating/user_rating/).
   * - parameter=1: Get user's rating. Body: { novelId }
   * - parameter=2: Upsert rating. Body: { novelId, userRating }
   * - default: Get average rating. Body: { novelId }
   */
  public static async handleUserRatingAction(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.userId;
      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      const parameter = req.query.parameter;
      const { novelId, userRating } = req.body;

      if (!novelId) {
        throw new AppError('novelId is required in request body', 400);
      }

      const parsedNovelId = parseInt(novelId, 10);
      if (isNaN(parsedNovelId)) {
        throw new AppError('Invalid novelId format', 400);
      }

      if (parameter === '1') {
        // Fetch existing user rating
        const rating = await RatingService.getUserRating(userId, parsedNovelId);
        if (!rating) {
          return next(new AppError('Rating not found', 404));
        }
        return res.status(200).json(rating);
      } else if (parameter === '2') {
        // Upsert user rating
        if (userRating === undefined || userRating === null) {
          throw new AppError('userRating is required in request body for parameter=2', 400);
        }

        const ratingVal = parseFloat(userRating);
        if (isNaN(ratingVal) || ratingVal < 0 || ratingVal > 5) {
          throw new AppError('userRating must be a number between 0.0 and 5.0', 400);
        }

        const rating = await RatingService.upsertRatingAndRecalculate(userId, parsedNovelId, ratingVal);
        return res.status(200).json(rating);
      } else {
        // Default: return average rating
        const avg = await RatingService.getAverageRating(parsedNovelId);
        return res.status(200).json({ average_rating: avg });
      }
    } catch (error: any) {
      if (error.message === 'Novel not found') {
        return next(new AppError(error.message, 404));
      }
      return next(error);
    }
  }
}

export default RatingController;
