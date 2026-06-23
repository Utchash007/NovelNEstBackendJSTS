import { Request, Response, NextFunction } from 'express';
import { ChapterService } from '../services/chapter-service';
import { successResponse, AppError } from '../utils/response';

export class ChapterController {
  public static async getAllChapters(req: Request, res: Response, next: NextFunction) {
    try {
      const chapters = await ChapterService.getAllChapters();
      return successResponse(res, chapters, 'Chapters fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async getChapterById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (isNaN(id)) {
        throw new AppError('Invalid Chapter ID format', 400);
      }

      const chapter = await ChapterService.getChapterById(id);
      if (!chapter) {
        throw new AppError('Chapter not found', 404);
      }

      return successResponse(res, chapter, 'Chapter fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async getChaptersByNovelId(req: Request, res: Response, next: NextFunction) {
    try {
      const queryId = req.query.novel_id;
      if (!queryId) {
        throw new AppError('novel_id query parameter is required', 400);
      }

      const novelId = parseInt(queryId as string, 10);
      if (isNaN(novelId)) {
        throw new AppError('Invalid novel_id format', 400);
      }

      const chapters = await ChapterService.getChaptersByNovelId(novelId);
      return successResponse(res, chapters, 'Novel chapters fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async getChapterContent(req: Request, res: Response, next: NextFunction) {
    try {
      const { novel_id, cpt_no } = req.query;
      if (!novel_id || !cpt_no) {
        throw new AppError('novel_id and cpt_no query parameters are required', 400);
      }

      const novelId = parseInt(novel_id as string, 10);
      const chapterNo = parseInt(cpt_no as string, 10);

      if (isNaN(novelId) || isNaN(chapterNo)) {
        throw new AppError('novel_id and cpt_no must be valid integers', 400);
      }

      const content = await ChapterService.getChapterContent(novelId, chapterNo);
      if (!content) {
        throw new AppError('Chapter content not found', 404);
      }

      return successResponse(res, content, 'Chapter contents fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async getChapterRank(req: Request, res: Response, next: NextFunction) {
    try {
      const { novel_id, cpt_no } = req.query;
      if (!novel_id || !cpt_no) {
        throw new AppError('novel_id and cpt_no query parameters are required', 400);
      }

      const novelId = parseInt(novel_id as string, 10);
      const chapterNo = parseInt(cpt_no as string, 10);

      if (isNaN(novelId) || isNaN(chapterNo)) {
        throw new AppError('novel_id and cpt_no must be valid integers', 400);
      }

      const rank = await ChapterService.getChapterRank(novelId, chapterNo);
      if (!rank) {
        throw new AppError('No chapters found for this novel', 404);
      }

      // Return rank directly (Legacy mapping checks structure)
      return res.status(200).json({ rank });
    } catch (error) {
      return next(error);
    }
  }

  public static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const chapter = await ChapterService.createChapter(req.body);
      return successResponse(res, chapter, 'Chapter created successfully', 201);
    } catch (error) {
      return next(error);
    }
  }

  public static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (isNaN(id)) {
        throw new AppError('Invalid Chapter ID', 400);
      }

      const chapter = await ChapterService.updateChapter(id, req.body);
      return successResponse(res, chapter, 'Chapter updated successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (isNaN(id)) {
        throw new AppError('Invalid Chapter ID', 400);
      }

      await ChapterService.deleteChapter(id);
      return successResponse(res, null, 'Chapter deleted successfully');
    } catch (error) {
      return next(error);
    }
  }
}

export default ChapterController;
