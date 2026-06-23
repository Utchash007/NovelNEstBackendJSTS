import { Request, Response, NextFunction } from 'express';
import { NovelService } from '../services/novel-service';
import { successResponse, AppError } from '../utils/response';

export class NovelController {
  public static async getAllNovels(req: Request, res: Response, next: NextFunction) {
    try {
      const novels = await NovelService.getAllNovels();
      return successResponse(res, novels, 'Novels fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async getNovelById(req: Request, res: Response, next: NextFunction) {
    try {
      // Handle both route param /:id and query param ?novel_id=...
      const queryId = req.query.novel_id || req.params.id;
      if (!queryId) {
        throw new AppError('Novel ID is required', 400);
      }

      const novelId = parseInt(queryId as string, 10);
      if (isNaN(novelId)) {
        throw new AppError('Invalid Novel ID format', 400);
      }

      const novel = await NovelService.getNovelById(novelId);
      if (!novel) {
        throw new AppError('Novel not found', 404);
      }

      return successResponse(res, novel, 'Novel fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async searchNovels(req: Request, res: Response, next: NextFunction) {
    try {
      const novelName = req.query.novel_name;
      if (!novelName) {
        throw new AppError('Query parameter novel_name is required', 400);
      }

      const novels = await NovelService.searchNovelsByName(novelName as string);
      if (novels.length === 0) {
        throw new AppError('No novels found matching name', 404);
      }

      return successResponse(res, novels, 'Novels fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async getTopNovels(req: Request, res: Response, next: NextFunction) {
    try {
      const novels = await NovelService.getTopNovels();
      return successResponse(res, novels, 'Top novels fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async getFantasy(req: Request, res: Response, next: NextFunction) {
    try {
      const novels = await NovelService.getNovelsByGenreFlag('fantasy');
      return successResponse(res, novels, 'Fantasy novels fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async getIsekai(req: Request, res: Response, next: NextFunction) {
    try {
      const novels = await NovelService.getNovelsByGenreFlag('isekai');
      return successResponse(res, novels, 'Isekai novels fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async getAdventure(req: Request, res: Response, next: NextFunction) {
    try {
      const novels = await NovelService.getNovelsByGenreFlag('adventure');
      return successResponse(res, novels, 'Adventure novels fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async getAction(req: Request, res: Response, next: NextFunction) {
    try {
      const novels = await NovelService.getNovelsByGenreFlag('action');
      return successResponse(res, novels, 'Action novels fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async getSliceOfLife(req: Request, res: Response, next: NextFunction) {
    try {
      const novels = await NovelService.getNovelsByGenreFlag('sliceOfLife');
      return successResponse(res, novels, 'Slice of Life novels fetched successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async getNovelsByGenreParam(req: Request, res: Response, next: NextFunction) {
    try {
      const genre = req.query.genre;
      if (!genre) {
        throw new AppError('Genre parameter is required', 400);
      }

      // Map snake_case or standard inputs to schema field names
      let field: 'action' | 'adventure' | 'fantasy' | 'isekai' | 'sliceOfLife';
      switch ((genre as string).toLowerCase()) {
        case 'action':
          field = 'action';
          break;
        case 'adventure':
          field = 'adventure';
          break;
        case 'fantasy':
          field = 'fantasy';
          break;
        case 'isekai':
          field = 'isekai';
          break;
        case 'slice_of_life':
        case 'sliceoflife':
          field = 'sliceOfLife';
          break;
        default:
          throw new AppError(`Invalid genre: ${genre}`, 400);
      }

      const novels = await NovelService.getNovelsByGenreFlag(field);
      return successResponse(res, novels, `Novels for genre ${genre} fetched successfully`);
    } catch (error) {
      return next(error);
    }
  }

  public static async advancedSearch(req: Request, res: Response, next: NextFunction) {
    try {
      const filters = {
        novelName: req.query.novel_name as string | undefined,
        action: req.query.action as string | undefined,
        adventure: req.query.adventure as string | undefined,
        fantasy: req.query.fantasy as string | undefined,
        isekai: req.query.isekai as string | undefined,
        sliceOfLife: (req.query.slice_of_life || req.query.sliceOfLife) as string | undefined,
      };

      const novels = await NovelService.advancedSearch(filters);
      return successResponse(res, novels, 'Advanced search completed successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async incrementReadCount(req: Request, res: Response, next: NextFunction) {
    try {
      const queryId = req.query.novel_id || req.params.id;
      if (!queryId) {
        throw new AppError('Novel ID is required to increment read count', 400);
      }

      const novelId = parseInt(queryId as string, 10);
      if (isNaN(novelId)) {
        throw new AppError('Invalid Novel ID format', 400);
      }

      const updatedNovel = await NovelService.incrementReadCount(novelId);
      if (!updatedNovel) {
        throw new AppError('Novel not found', 404);
      }

      return successResponse(res, updatedNovel, 'Read count updated successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const novel = await NovelService.createNovel(req.body);
      return successResponse(res, novel, 'Novel created successfully', 201);
    } catch (error) {
      return next(error);
    }
  }

  public static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (isNaN(id)) {
        throw new AppError('Invalid Novel ID', 400);
      }

      const novel = await NovelService.updateNovel(id, req.body);
      return successResponse(res, novel, 'Novel updated successfully');
    } catch (error) {
      return next(error);
    }
  }

  public static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (isNaN(id)) {
        throw new AppError('Invalid Novel ID', 400);
      }

      await NovelService.deleteNovel(id);
      return successResponse(res, null, 'Novel deleted successfully');
    } catch (error) {
      return next(error);
    }
  }
}

export default NovelController;
