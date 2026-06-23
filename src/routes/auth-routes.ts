import { Router } from 'express';
import { AuthController } from '../controllers/auth-controller';
import authMiddleware from '../middleware/auth-middleware';

const router = Router();

router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.post('/logout', authMiddleware, AuthController.logout);
router.get('/me', authMiddleware, AuthController.me);
router.post('/refresh', AuthController.refresh);

export default router;
