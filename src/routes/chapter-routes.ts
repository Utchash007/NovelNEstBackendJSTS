import { Router } from 'express';
import { ChapterController } from '../controllers/chapter-controller';

const router = Router();

// Sub-routes (registered before parameterized route to avoid matching collisions)
router.get('/chapters', ChapterController.getChaptersByNovelId);
router.get('/contents', ChapterController.getChapterContent);
router.get('/chapter_rank', ChapterController.getChapterRank);

// CRUD endpoints
router.get('/', ChapterController.getAllChapters);
router.post('/', ChapterController.create);
router.get('/:id', ChapterController.getChapterById);
router.put('/:id', ChapterController.update);
router.patch('/:id', ChapterController.update);
router.delete('/:id', ChapterController.delete);

export default router;
