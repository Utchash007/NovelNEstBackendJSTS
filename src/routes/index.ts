import { Router } from 'express';
import authRouter from './auth-routes';
import userRouter from './user-routes';
import novelRouter from './novel-routes';
import chapterRouter from './chapter-routes';
import authorRouter from './author-routes';
import bookmarkRouter from './bookmark-routes';
import historyRouter from './history-routes';
import ratingRouter from './rating-routes';
import NovelController from '../controllers/novel-controller';
import ChapterController from '../controllers/chapter-controller';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({ success: true, message: 'OK' });
});

// Auth endpoints
router.use('/auth', authRouter);

// User endpoints
router.use('/users', userRouter);

// Novels core endpoints
router.use('/novels', novelRouter);

// Chapters core endpoints
router.use('/chapter', chapterRouter);

// Authors core endpoints
router.use('/authors', authorRouter);

// Bookmarks endpoints
router.use('/bookmarks', bookmarkRouter);

// Read History endpoints
router.use('/', historyRouter);

// Ratings endpoints
router.use('/rating', ratingRouter);

// Legacy/custom novel update endpoints
router.get('/update_novel/read_count_update', NovelController.incrementReadCount);

// Legacy/custom novel-info chapters endpoints
router.get('/novel-info/chapters', ChapterController.getChaptersByNovelId);

export default router;
