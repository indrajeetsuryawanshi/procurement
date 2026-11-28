import Joi from 'joi';

export const createOrderSchema = Joi.object({
  title: Joi.string().min(3).max(100).required().messages({
    'string.empty': 'Order title is required',
    'string.min': 'Order title must be at least {#limit} characters long',
    'string.max': 'Order title must not exceed {#limit} characters',
    'any.required': 'Order title is required',
  }),

  description: Joi.string().allow('').max(500).messages({
    'string.max': 'Order description must not exceed {#limit} characters',
  }),

  clientId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/) 
    .required()
    .messages({
      'string.empty': 'Client ID is required',
      'string.pattern.base': 'Client ID must be a valid ObjectId',
      'any.required': 'Client ID is required',
    }),

  inspectionManagerId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .optional()
    .messages({
      'string.pattern.base': 'Inspection Manager ID must be a valid ObjectId',
    }),

  checklistId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .optional()
    .required()
    .messages({
      'string.empty': 'Checklist ID is required',
      'string.pattern.base': 'Checklist ID must be a valid ObjectId',
    }),
});

export const updateOrderSchema = Joi.object({
  title: Joi.string().min(3).max(100).messages({
    'string.min': 'Order title must be at least {#limit} characters long',
    'string.max': 'Order title must not exceed {#limit} characters',
  }),

  description: Joi.string().allow('').max(500).messages({
    'string.max': 'Order description must not exceed {#limit} characters',
  }),

  status: Joi.string()
    .valid('CREATED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED')
    .messages({
      'any.only': 'Status must be one of: CREATED, IN_PROGRESS, COMPLETED, REJECTED',
    }),

  inspectionManagerId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .allow(null)
    .messages({
      'string.pattern.base': 'Inspection Manager ID must be a valid ObjectId',
    }),

  checklistId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .allow(null)
    .messages({
      'string.pattern.base': 'Checklist ID must be a valid ObjectId',
    }),
}).min(1).messages({
  'object.min': 'At least one field must be provided to update an order',
});
