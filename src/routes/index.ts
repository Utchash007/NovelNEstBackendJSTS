import { Router } from 'express';
import authRouter from './auth-routes';
import userRouter from './user-routes';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({ success: true, message: 'OK' });
});

// Auth endpoints
router.use('/auth', authRouter);

// User endpoints
router.use('/users', userRouter);

export default router;
