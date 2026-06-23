import { Router } from 'express';
import { RatingController } from '../controllers/rating-controller';
import { authMiddleware } from '../middleware/auth-middleware';
import { validate } from '../middleware/validate';
import { getAverageRatingSchema, userRatingActionSchema } from '../validators/rating-validator';

const router = Router();

// avgrate query doesn't strictly require authentication, but we can protect user_rating
router.get('/avgrate', validate(getAverageRatingSchema), RatingController.getAverage);
router.post('/user_rating', authMiddleware, validate(userRatingActionSchema), RatingController.handleUserRatingAction);

export default router;
