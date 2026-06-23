import prisma from '../config/database';

export class ChapterService {
  public static async getAllChapters() {
    return prisma.novelChapter.findMany();
  }

  public static async getChapterById(descriptId: number) {
    return prisma.novelChapter.findUnique({
      where: { descriptId },
    });
  }

  public static async getChaptersByNovelId(novelId: number) {
    return prisma.novelChapter.findMany({
      where: { novelId },
      orderBy: {
        chapterNo: 'asc',
      },
    });
  }

  public static async getChapterContent(novelId: number, chapterNo: number) {
    return prisma.novelChapter.findFirst({
      where: {
        novelId,
        chapterNo,
      },
    });
  }

  public static async getChapterRank(novelId: number, chapterNo: number) {
    const aggregate = await prisma.novelChapter.aggregate({
      where: { novelId },
      _min: {
        chapterNo: true,
      },
      _max: {
        chapterNo: true,
      },
    });

    const min = aggregate._min.chapterNo;
    const max = aggregate._max.chapterNo;

    if (min === null || max === null) {
      return null;
    }

    if (chapterNo === min) {
      return 'First';
    } else if (chapterNo === max) {
      return 'Last';
    } else {
      return 'Middle';
    }
  }

  public static async createChapter(data: any) {
    return prisma.novelChapter.create({
      data,
    });
  }

  public static async updateChapter(descriptId: number, data: any) {
    return prisma.novelChapter.update({
      where: { descriptId },
      data,
    });
  }

  public static async deleteChapter(descriptId: number) {
    return prisma.novelChapter.delete({
      where: { descriptId },
    });
  }
}

export default ChapterService;
