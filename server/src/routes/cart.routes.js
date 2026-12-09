import { Router } from 'express';
import * as c from '../controllers/cart.controller.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { rules } from '../validators/index.js';

const router = Router();
router.use(protect);

router.get('/', c.getCart);
router.post('/', validate(rules.cartAdd), c.addToCart);
router.post('/bulk', validate(rules.cartBulk), c.addManyToCart);
router.patch('/:foodId', validate(rules.cartUpdate), c.updateQuantity);
router.delete('/:foodId', validate(rules.mongoId('foodId')), c.removeFromCart);
router.delete('/', c.clearCart);

export default router;
