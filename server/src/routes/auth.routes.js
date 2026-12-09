import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as c from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { rules } from '../validators/index.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again in 15 minutes.' },
});

router.post('/register', authLimiter, validate(rules.register), c.register);
router.post('/login', authLimiter, validate(rules.login), c.login);
router.post('/forgot-password', authLimiter, validate(rules.forgotPassword), c.forgotPassword);
router.post('/reset-password/:token', authLimiter, validate(rules.resetPassword), c.resetPassword);

router.get('/me', protect, c.me);
router.put('/profile', protect, validate(rules.updateProfile), c.updateProfile);
router.put('/change-password', protect, validate(rules.changePassword), c.changePassword);

export default router;
