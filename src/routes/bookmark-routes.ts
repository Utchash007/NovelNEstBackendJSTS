import { Router } from 'express';
import { BookmarkController } from '../controllers/bookmark-controller';
import { authMiddleware } from '../middleware/auth-middleware';
import { validate } from '../middleware/validate';
import { upsertBookmarkSchema, getBookmarkSchema, getSpecificBookmarkSchema } from '../validators/bookmark-validator';

const router = Router();

// All bookmark routes require authentication
router.use(authMiddleware);

router.post('/', validate(upsertBookmarkSchema), BookmarkController.upsert);
router.get('/get', validate(getBookmarkSchema), BookmarkController.getByUser);
router.get('/get_bookmark', validate(getSpecificBookmarkSchema), BookmarkController.getSpecific);
router.delete('/:id', BookmarkController.delete);

export default router;
