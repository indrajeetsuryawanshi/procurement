import { Router } from 'express';
import Joi from 'joi';
import { requireAuth, requireRoles } from '../middleware/auth.js';
import { Roles } from '../types/roles.js';
import { createOrder, listOrders, updateOrder, getOrder, deleteOrder } from '../controllers/order.controller.js';
import { createOrderSchema, updateOrderSchema } from '../validators/order.validators.js';
import { validate } from '../middleware/validate.js';

const router = Router();



router.use(requireAuth);
router.get('/getorder', listOrders);
router.post('/', validate(createOrderSchema),requireRoles(Roles.PROCUREMENT_MANAGER), createOrder);
router.put('/:id', requireRoles(Roles.ADMIN, Roles.PROCUREMENT_MANAGER, Roles.INSPECTION_MANAGER), updateOrder);
router.get('/:id',getOrder);
router.delete('/:id',deleteOrder);

export default router;


