import { Router } from 'express';
import { requireAuth, requireRoles } from '../middleware/auth.js';
import { Roles } from '../types/roles.js';
import { submitAnswer, getAnswersForOrder } from '../controllers/answer.controller.js';
import { upload } from '../utils/upload.js';

const router = Router();

router.use(requireAuth);
router.post('/:orderId', requireRoles(Roles.INSPECTION_MANAGER), upload.any(), submitAnswer);
router.get('/:orderId', requireRoles(Roles.ADMIN, Roles.PROCUREMENT_MANAGER, Roles.INSPECTION_MANAGER, Roles.CLIENT), getAnswersForOrder);

export default router;


