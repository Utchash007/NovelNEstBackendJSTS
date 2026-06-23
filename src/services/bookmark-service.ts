import prisma from '../config/database';

export class BookmarkService {
  /**
   * Upsert user's reading bookmark position for a novel.
   */
  public static async upsertBookmark(userId: number, novelId: number, chapterNo: number) {
    // Verify novel exists first
    const novel = await prisma.novel.findUnique({ where: { novelId } });
    if (!novel) {
      throw new Error('Novel not found');
    }

    return prisma.bookmark.upsert({
      where: {
        userId_novelId: {
          userId,
          novelId,
        },
      },
      create: {
        userId,
        novelId,
        chapterNo,
      },
      update: {
        chapterNo,
      },
    });
  }

  /**
   * Fetch a specific bookmark for a user and novel.
   */
  public static async getBookmarkByUserAndNovel(userId: number, novelId: number) {
    return prisma.bookmark.findUnique({
      where: {
        userId_novelId: {
          userId,
          novelId,
        },
      },
      include: {
        novel: true,
      },
    });
  }

  /**
   * Get all bookmarks for a specific user.
   */
  public static async getBookmarksByUser(userId: number) {
    return prisma.bookmark.findMany({
      where: { userId },
      include: {
        novel: true,
      },
    });
  }

  /**
   * Delete a bookmark.
   */
  public static async deleteBookmark(bookmarkId: number) {
    return prisma.bookmark.delete({
      where: { bookmarkId },
    });
  }
}

export default BookmarkService;
