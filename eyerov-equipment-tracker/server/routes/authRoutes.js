import { Router } from 'express';
import {
  getMe,
  getSession,
  login,
  logout,
  register,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/session', getSession);
router.get('/me', protect, getMe);

export default router;
