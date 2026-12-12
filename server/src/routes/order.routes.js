import { Router } from 'express';
import * as c from '../controllers/order.controller.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { rules } from '../validators/index.js';

const router = Router();
router.use(protect);

router.post('/', validate(rules.placeOrder), c.placeOrder);
router.get('/my', c.myOrders);
router.post('/:id/demo-payment', validate(rules.mongoId()), c.completeDemoPayment);
router.get('/:id', validate(rules.mongoId()), c.getMyOrder);
router.patch('/:id/cancel', validate(rules.mongoId()), c.cancelOrder);
router.post('/:id/reorder', validate(rules.mongoId()), c.reorder);

export default router;
