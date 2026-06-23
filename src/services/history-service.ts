import prisma from '../config/database';

export class HistoryService {
  /**
   * Log a new read history entry.
   */
  public static async logHistory(userId: number, novelId: number, chapterNo: number) {
    // Verify novel exists first
    const novel = await prisma.novel.findUnique({ where: { novelId } });
    if (!novel) {
      throw new Error('Novel not found');
    }

    return prisma.readHistory.create({
      data: {
        userId,
        novelId,
        chapterNo,
      },
    });
  }

  /**
   * Fetch all history logs for a user.
   */
  public static async getHistoryByUser(userId: number) {
    return prisma.readHistory.findMany({
      where: { userId },
      orderBy: { timeline: 'desc' },
      include: {
        novel: true,
      },
    });
  }

  /**
   * Get the latest read history record per novel for the user.
   * Leverages PostgreSQL DISTINCT ON via Prisma's distinct & ordered group query.
   */
  public static async getLatestHistoryPerNovel(userId: number) {
    return prisma.readHistory.findMany({
      where: { userId },
      distinct: ['novelId'],
      orderBy: [
        { novelId: 'asc' },
        { timeline: 'desc' },
      ],
      include: {
        novel: true,
      },
    });
  }

  /**
   * Delete a history record by ID.
   */
  public static async deleteHistory(id: number) {
    return prisma.readHistory.delete({
      where: { id },
    });
  }
}

export default HistoryService;
