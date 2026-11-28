import { Router } from 'express';
import { register, login, getAllUsers, getUserById, updateUser, deleteUser  } from '../controllers/auth.controller.js';
import { requireAuth, requireRoles } from '../middleware/auth.js';
import { Roles } from '../types/roles.js';
import Joi from 'joi';
import { validate } from '../middleware/validate.js';
import { loginSchema, registerSchema } from '../validators/auth.validator.js';


const router = Router();

router.post('/login', validate(loginSchema), login);
router.post('/register', validate(registerSchema), requireAuth, requireRoles(Roles.ADMIN, Roles.PROCUREMENT_MANAGER), register);



router.get('/users', requireAuth, requireRoles(Roles.ADMIN, Roles.PROCUREMENT_MANAGER), getAllUsers);

router.get('/users/:id', requireAuth, getUserById);

router.put('/users/:id', requireAuth, updateUser);

router.delete('/users/:id', requireAuth, requireRoles(Roles.ADMIN, Roles.PROCUREMENT_MANAGER), deleteUser);

export default router;
