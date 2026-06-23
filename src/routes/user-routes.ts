import { Router } from 'express';
import { UserController } from '../controllers/user-controller';
import authMiddleware from '../middleware/auth-middleware';

const router = Router();

// Apply authMiddleware to protect user profile access
router.get('/', authMiddleware, UserController.getAllUsers);
router.get('/get_user', authMiddleware, UserController.getUserByQuery);
router.get('/:id', authMiddleware, UserController.getUserById);

export default router;
