import { Router } from 'express';
import { HistoryController } from '../controllers/history-controller';
import { authMiddleware } from '../middleware/auth-middleware';
import { validate } from '../middleware/validate';
import { logHistorySchema, getHistorySchema } from '../validators/history-validator';

const router = Router();

// Endpoint for logging reading history
router.post('/user_history', authMiddleware, validate(logHistorySchema), HistoryController.log);

// Endpoint for getting history list per novel
router.get('/history/get_history', authMiddleware, validate(getHistorySchema), HistoryController.getHistoryList);

export default router;
