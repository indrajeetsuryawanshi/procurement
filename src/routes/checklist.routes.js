import { Router } from 'express';
import Joi from 'joi';
import { requireAuth, requireRoles } from '../middleware/auth.js';
import { Roles } from '../types/roles.js';
import { createChecklist, listChecklists, getChecklist, updateChecklist, deleteChecklist } from '../controllers/checklist.controller.js';
import { createChecklistSchema, updateChecklistSchema } from '../validators/checklist.validators.js';
import { validate } from '../middleware/validate.js';

const router = Router();



// router.use(requireAuth, requireRoles(Roles.ADMIN, Roles.PROCUREMENT_MANAGER));
router.get('/', listChecklists);
router.post('/createchecklist',requireAuth, requireRoles(Roles.ADMIN, Roles.PROCUREMENT_MANAGER), validate(createChecklistSchema), createChecklist);
router.get('/:id', getChecklist);
router.put('/:id', requireAuth, requireRoles(Roles.ADMIN, Roles.PROCUREMENT_MANAGER),validate(updateChecklistSchema), updateChecklist);
router.delete('/:id', requireAuth, requireRoles(Roles.ADMIN, Roles.PROCUREMENT_MANAGER),deleteChecklist);

export default router;


