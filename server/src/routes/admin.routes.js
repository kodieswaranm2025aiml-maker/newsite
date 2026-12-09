import { Router } from 'express';
import * as c from '../controllers/admin.controller.js';
import { adminOnly, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { rules } from '../validators/index.js';

const router = Router();
router.use(protect, adminOnly);

router.get('/stats', c.stats);
router.get('/analytics', c.analyticsReport);
router.get('/orders', c.listOrders);
router.get('/orders/:id', validate(rules.mongoId()), c.getOrder);
router.patch('/orders/:id/status', validate(rules.orderStatus), c.updateOrderStatus);
router.get('/users', c.listUsers);

export default router;
