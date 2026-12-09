import { Router } from 'express';
import * as c from '../controllers/recommendation.controller.js';
import { validate } from '../middleware/validate.js';
import { rules } from '../validators/index.js';

const router = Router();

router.get('/preferences', c.getPreferences);
router.get('/', validate(rules.recommend), c.getRecommendations);

export default router;
