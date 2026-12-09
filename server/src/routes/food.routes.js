import { Router } from 'express';
import * as c from '../controllers/food.controller.js';
import { adminOnly, protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { rules } from '../validators/index.js';

const router = Router();

// Public
router.get('/', c.listFoods);
router.get('/categories', c.listCategories);
router.get('/home', c.homeFeed);
router.get('/:id', validate(rules.mongoId()), c.getFood);

// Admin
router.post('/', protect, adminOnly, upload.single('image'), validate(rules.createFood), c.createFood);
router.put(
  '/:id',
  protect,
  adminOnly,
  upload.single('image'),
  validate([...rules.mongoId(), ...rules.updateFood]),
  c.updateFood
);
router.patch(
  '/:id/availability',
  protect,
  adminOnly,
  validate([...rules.mongoId(), ...rules.availability]),
  c.setAvailability
);
router.delete('/:id', protect, adminOnly, validate(rules.mongoId()), c.deleteFood);

export default router;
