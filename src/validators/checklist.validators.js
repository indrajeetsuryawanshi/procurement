import Joi from 'joi';

const question = Joi.object({
  key: Joi.string()
    .pattern(/^[a-zA-Z0-9_\-]+$/)
    .required()
    .messages({
      'string.base': 'Question key must be a string',
      'string.empty': 'Question key is required',
      'string.pattern.base': 'Question key may only contain letters, numbers, underscores, or hyphens',
      'any.required': 'Question key is required',
    }),

  label: Joi.string().required().messages({
    'string.empty': 'Question label is required',
    'any.required': 'Question label is required',
  }),

  type: Joi.string()
    .valid('BOOLEAN', 'DROPDOWN', 'MULTI_SELECT', 'TEXT', 'IMAGE')
    .required()
    .messages({
      'any.only': 'Question type must be one of: BOOLEAN, DROPDOWN, MULTI_SELECT, TEXT, IMAGE',
      'any.required': 'Question type is required',
    }),

  required: Joi.boolean().required().messages({
    'any.required': 'Required field must be specified (true or false)',
  }),

  options: Joi.alternatives().conditional('type', {
    is: Joi.valid('DROPDOWN', 'MULTI_SELECT'),
    then: Joi.array().items(Joi.string().min(1)).min(1).required()
      .messages({
        'array.base': 'Options must be an array of strings',
        'array.min': 'At least one option is required for DROPDOWN or MULTI_SELECT',
      }),
    otherwise: Joi.forbidden().messages({
      'any.unknown': 'Options are only allowed when type is DROPDOWN or MULTI_SELECT',
    }),
  }),
  multiple: Joi.alternatives().conditional('type', {
    is: 'IMAGE',
    then: Joi.boolean().default(false).messages({
      'boolean.base': 'Multiple must be true or false',
    }),
    otherwise: Joi.forbidden().messages({
      'any.unknown': 'Multiple is only allowed when type is IMAGE',
    }),
  }),
});

export const createChecklistSchema = Joi.object({
  name: Joi.string().min(3).max(100).required().messages({
    'string.empty': 'Checklist name is required',
    'string.min': 'Checklist name must be at least {#limit} characters long',
    'string.max': 'Checklist name must not exceed {#limit} characters',
    'any.required': 'Checklist name is required',
  }),
  questions: Joi.array().items(question).min(1).required().messages({
    'array.min': 'Checklist must contain at least one question',
    'any.required': 'Checklist questions are required',
  }),
});

export const updateChecklistSchema = Joi.object({
  name: Joi.string().min(3).max(100).messages({
    'string.min': 'Checklist name must be at least {#limit} characters long',
    'string.max': 'Checklist name must not exceed {#limit} characters',
  }),
  questions: Joi.array().items(question).messages({
    'array.base': 'Questions must be an array',
  }),
}).min(1).messages({
  'object.min': 'At least one field (name or questions) must be provided for update',
});
