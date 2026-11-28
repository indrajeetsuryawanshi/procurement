import Joi from 'joi';
import { Roles } from '../types/roles.js';



export const registerSchema = Joi.object({
    name: Joi.string()
  .pattern(/^[A-Za-z\s]+$/) 
  .min(3)
  .max(50)
  .required()
  .messages({
    'string.base': 'Name must be a string',
    'string.empty': 'Name is required',
    'string.min': 'Name must be at least {#limit} characters long',
    'string.max': 'Name must not exceed {#limit} characters',
    'string.pattern.base': 'Name can only contain alphabets and spaces',
    'any.required': 'Name is required',
  }),
  
    email: Joi.string()
      .email({ tlds: { allow: false } })
      .optional()
      .messages({
        'string.email': 'Email must be a valid email address',
      }),
  
    phone: Joi.string()
      .pattern(/^[0-9]{10,15}$/)
      .message('Phone must be 10–15 digits')
      .optional(),
  
    password: Joi.string()
      .min(8)
      .max(128)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/)
      .required()
      .messages({
        'string.empty': 'Password is required',
        'string.min': 'Password must be at least {#limit} characters',
        'string.pattern.base':
          'Password must include uppercase, lowercase, number, and special character',
        'any.required': 'Password is required',
      }),
  
    role: Joi.string()
      .valid(Roles.ADMIN, Roles.PROCUREMENT_MANAGER, Roles.INSPECTION_MANAGER, Roles.CLIENT)
      .required()
      .messages({
        'any.only': 'Role must be one of: admin, procurement manager, inspection manager, client',
        'any.required': 'Role is required',
      }),
  
    managerId: Joi.string()
      .hex()
      .length(24)
      .allow(null, '')
      .optional()
      // .messages({
      //   'string.hex': 'ManagerId must be a valid ObjectId',
      //   'string.length': 'ManagerId must be exactly {#limit} characters',
      // }),
  });
  
  export const loginSchema = Joi.object({
    identifier: Joi.string().required().messages({
      'string.empty': 'Email or phone is required',
      'any.required': 'Email or phone is required',
    }),
    password: Joi.string().required().messages({
      'string.empty': 'Password is required',
      'any.required': 'Password is required',
    }),
  });
  