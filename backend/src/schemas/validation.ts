import Joi from 'joi';

export const validationSchemas = {
  // Auth validation schemas
  signup: Joi.object({
    name: Joi.string()
      .min(1)
      .max(100)
      .required()
      .messages({
        'string.empty': 'Name is required',
        'string.max': 'Name must not exceed 100 characters',
      }),
    email: Joi.string()
      .email()
      .lowercase()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'string.empty': 'Email is required',
      }),
    password: Joi.string()
      .min(8)
      .pattern(/[A-Z]/, 'uppercase')
      .pattern(/[0-9]/, 'number')
      .required()
      .messages({
        'string.min': 'Password must be at least 8 characters',
        'string.pattern.name': 'Password must contain at least one {#name} character',
        'string.empty': 'Password is required',
      }),

    departmentId: Joi.string().allow('', null).optional(),
  }),

  login: Joi.object({
    email: Joi.string()
      .email()
      .lowercase()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'string.empty': 'Email is required',
      }),
    password: Joi.string().required().messages({
      'string.empty': 'Password is required',
    }),
  }),

  // Department validation schemas
  assignMember: Joi.object({
    userId: Joi.string().required().messages({
      'string.empty': 'User ID is required',
    }),
    departmentId: Joi.string().required().messages({
      'string.empty': 'Department ID is required',
    }),
  }),

  unassignMember: Joi.object({
    userId: Joi.string().required().messages({
      'string.empty': 'User ID is required',
    }),
  }),

  // Member validation schemas
  createMember: Joi.object({
    name: Joi.string()
      .min(1)
      .max(100)
      .required()
      .messages({
        'string.empty': 'Name is required',
      }),
    email: Joi.string()
      .email()
      .lowercase()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
      }),
    role: Joi.string()
      .valid('Founder', 'General Manager', 'Worker')
      .required()
      .messages({
        'any.only': 'Role must be one of: Founder, General Manager, Worker',
      }),
    departmentId: Joi.string().allow('', null).optional(),
  }),

  updateMember: Joi.object({
    name: Joi.string().min(1).max(100).optional(),
    email: Joi.string().email().lowercase().optional(),
    role: Joi.string()
      .valid('Founder', 'General Manager', 'Worker')
      .optional(),
    departmentId: Joi.string().allow('', null).optional(),
  }),

  // Project validation schemas
  createProject: Joi.object({
    name: Joi.string()
      .min(1)
      .max(100)
      .required()
      .messages({
        'string.empty': 'Project name is required',
      }),
    description: Joi.string().max(1000).optional(),
    status: Joi.string()
      .valid('planning', 'active', 'completed')
      .default('planning'),
    progress: Joi.number().min(0).max(100).default(0),
    memberIds: Joi.array().items(Joi.string()).optional(),
  }),

  updateProject: Joi.object({
    name: Joi.string().min(1).max(100).optional(),
    description: Joi.string().max(1000).optional(),
    status: Joi.string()
      .valid('planning', 'active', 'completed')
      .optional(),
    progress: Joi.number().min(0).max(100).optional(),
    memberIds: Joi.array().items(Joi.string()).optional(),
  }),

  assignProjectMembers: Joi.object({
    memberIds: Joi.array()
      .items(Joi.string())
      .required()
      .messages({
        'array.base': 'memberIds must be an array',
      }),
  }),

  // Sprint validation schemas
  createSprint: Joi.object({
    name: Joi.string()
      .min(1)
      .max(100)
      .required()
      .messages({
        'string.empty': 'Sprint name is required',
        'string.max': 'Sprint name must not exceed 100 characters',
      }),
    startDate: Joi.string()
      .isoDate()
      .required()
      .messages({
        'string.empty': 'Start date is required',
        'string.isoDate': 'Start date must be a valid ISO 8601 date',
      }),
  }),

  // Task validation schemas
  createTask: Joi.object({
    title: Joi.string()
      .min(1)
      .max(200)
      .required()
      .messages({
        'string.empty': 'Task title is required',
        'string.max': 'Task title must not exceed 200 characters',
      }),
    description: Joi.string().max(2000).allow('').optional().messages({
      'string.max': 'Description must not exceed 2000 characters',
    }),
  }),

  // Resource validation schemas
  createResource: Joi.object({
    label: Joi.string()
      .min(1)
      .max(100)
      .required()
      .messages({
        'string.empty': 'Label is required',
        'string.max': 'Label must not exceed 100 characters',
      }),
    url: Joi.string()
      .min(1)
      .max(2000)
      .pattern(/^https?:\/\//)
      .required()
      .messages({
        'string.empty': 'URL is required',
        'string.max': 'URL must not exceed 2000 characters',
        'string.pattern.base': 'URL must start with http:// or https://',
      }),
  }),

  // Insights validation schemas
  assignVentureLead: Joi.object({
    ventureleadId: Joi.string().allow(null).required().messages({
      'any.required': 'ventureleadId is required (use null to remove)',
    }),
  }),

  updateTask: Joi.object({
    title: Joi.string().min(1).max(200).optional().messages({
      'string.max': 'Task title must not exceed 200 characters',
    }),
    description: Joi.string().max(2000).allow('').optional().messages({
      'string.max': 'Description must not exceed 2000 characters',
    }),
    status: Joi.string()
      .valid('To-do', 'In Progress', 'In Review', 'Done')
      .optional()
      .messages({
        'any.only': 'Status must be one of: To-do, In Progress, In Review, Done',
      }),
  }).min(1).messages({
    'object.min': 'At least one field must be provided for update',
  }),
};
