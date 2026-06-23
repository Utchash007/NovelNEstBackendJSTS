import prisma from '../config/database';
import { Prisma } from '@prisma/client';

export class RatingService {
  /**
   * Fetch a single user's rating for a specific novel.
   */
  public static async getUserRating(userId: number, novelId: number) {
    return prisma.rating.findUnique({
      where: {
        userId_novelId: {
          userId,
          novelId,
        },
      },
    });
  }

  /**
   * Get the calculated average rating of a novel across all users.
   */
  public static async getAverageRating(novelId: number): Promise<number> {
    const agg = await prisma.rating.aggregate({
      where: { novelId },
      _avg: {
        userRating: true,
      },
    });
    return agg._avg.userRating || 0.0;
  }

  /**
   * Create or update a user rating for a novel, recalculate average, and update the Novel table cache inside a transaction.
   */
  public static async upsertRatingAndRecalculate(userId: number, novelId: number, ratingVal: number) {
    // Verify novel exists first
    const novel = await prisma.novel.findUnique({ where: { novelId } });
    if (!novel) {
      throw new Error('Novel not found');
    }

    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 1. Upsert rating record
      const ratingRecord = await tx.rating.upsert({
        where: {
          userId_novelId: {
            userId,
            novelId,
          },
        },
        create: {
          userId,
          novelId,
          userRating: ratingVal,
        },
        update: {
          userRating: ratingVal,
        },
      });

      // 2. Aggregate average rating
      const agg = await tx.rating.aggregate({
        where: { novelId },
        _avg: {
          userRating: true,
        },
      });
      const averageRating = agg._avg.userRating || 0.0;

      // 3. Cache average rating back to Novel table
      await tx.novel.update({
        where: { novelId },
        data: {
          rating: averageRating,
        },
      });

      return ratingRecord;
    });
  }
}

export default RatingService;
