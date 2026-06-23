import { Router } from 'express';
import { AuthorController } from '../controllers/author-controller';

const router = Router();

// Sub-routes
router.get('/get_authors', AuthorController.getAuthorsByNovelId);

// CRUD endpoints
router.get('/', AuthorController.getAllAuthors);
router.post('/', AuthorController.create);
router.get('/:id', AuthorController.getAuthorById);
router.put('/:id', AuthorController.update);
router.patch('/:id', AuthorController.update);
router.delete('/:id', AuthorController.delete);

export default router;
