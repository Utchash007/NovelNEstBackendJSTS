import { Router } from 'express';
import { NovelController } from '../controllers/novel-controller';

const router = Router();

// Sub-routes (registered before parameterized route to avoid matching collisions)
router.get('/search', NovelController.searchNovels);
router.get('/top', NovelController.getTopNovels);
router.get('/novel_fantasy', NovelController.getFantasy);
router.get('/novel_isekai', NovelController.getIsekai);
router.get('/novel_adventure', NovelController.getAdventure);
router.get('/novel_action', NovelController.getAction);
router.get('/novel_slice_of_life', NovelController.getSliceOfLife);
router.get('/novel_genre', NovelController.getNovelsByGenreParam);
router.get('/advanced_search', NovelController.advancedSearch);
router.get('/novel', NovelController.getNovelById); // Matches ?novel_id=... query param fallback

// CRUD endpoints
router.get('/', NovelController.getAllNovels);
router.post('/', NovelController.create);
router.get('/:id', NovelController.getNovelById);
router.put('/:id', NovelController.update);
router.patch('/:id', NovelController.update);
router.delete('/:id', NovelController.delete);

export default router;
