import prisma from '../config/database';
import { Prisma } from '@prisma/client';

export interface AdvancedSearchFilters {
  novelName?: string;
  action?: string;
  adventure?: string;
  fantasy?: string;
  isekai?: string;
  sliceOfLife?: string;
}

export class NovelService {
  public static async getAllNovels() {
    return prisma.novel.findMany();
  }

  public static async getNovelById(novelId: number) {
    return prisma.novel.findUnique({
      where: { novelId },
    });
  }

  public static async searchNovelsByName(novelName: string) {
    return prisma.novel.findMany({
      where: {
        novelName: {
          contains: novelName,
          mode: 'insensitive',
        },
      },
    });
  }

  public static async getTopNovels() {
    return prisma.novel.findMany({
      orderBy: {
        readCount: 'desc',
      },
      take: 5,
    });
  }

  public static async getNovelsByGenreFlag(genreField: 'action' | 'adventure' | 'fantasy' | 'isekai' | 'sliceOfLife') {
    return prisma.novel.findMany({
      where: {
        [genreField]: true,
      },
    });
  }

  public static async advancedSearch(filters: AdvancedSearchFilters) {
    const whereClause: any = {};

    if (filters.novelName) {
      whereClause.novelName = {
        contains: filters.novelName,
        mode: 'insensitive',
      };
    }

    // Map string query parameters 'true'/'1' to boolean checks
    const parseBool = (val?: string) => val === 'true' || val === '1';

    if (filters.action !== undefined) whereClause.action = parseBool(filters.action);
    if (filters.adventure !== undefined) whereClause.adventure = parseBool(filters.adventure);
    if (filters.fantasy !== undefined) whereClause.fantasy = parseBool(filters.fantasy);
    if (filters.isekai !== undefined) whereClause.isekai = parseBool(filters.isekai);
    if (filters.sliceOfLife !== undefined) whereClause.sliceOfLife = parseBool(filters.sliceOfLife);

    return prisma.novel.findMany({
      where: whereClause,
    });
  }

  public static async incrementReadCount(novelId: number) {
    // Transactional atomic increment
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const exists = await tx.novel.findUnique({ where: { novelId } });
      if (!exists) return null;

      return tx.novel.update({
        where: { novelId },
        data: {
          readCount: {
            increment: 1,
          },
        },
      });
    });
  }

  public static async createNovel(data: any) {
    return prisma.novel.create({
      data,
    });
  }

  public static async updateNovel(novelId: number, data: any) {
    return prisma.novel.update({
      where: { novelId },
      data,
    });
  }

  public static async deleteNovel(novelId: number) {
    return prisma.novel.delete({
      where: { novelId },
    });
  }
}

export default NovelService;
