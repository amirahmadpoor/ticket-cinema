const Joi = require('joi');

const createPaymentSchema = Joi.object({
  reservation_id: Joi.number().integer().positive().required()
    .messages({
      'number.base': 'Reservation ID must be a number',
      'number.integer': 'Reservation ID must be an integer',
      'number.positive': 'Reservation ID must be positive',
      'any.required': 'Reservation ID is required'
    }),
});

const paymentIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().required()
    .messages({
      'number.base': 'Payment ID must be a number',
      'number.integer': 'Payment ID must be an integer',
      'number.positive': 'Payment ID must be positive',
      'any.required': 'Payment ID is required'
    })
});

const reservationIdParamSchema = Joi.object({
  reservation_id: Joi.number().integer().positive().required()
    .messages({
      'number.base': 'Reservation ID must be a number',
      'number.integer': 'Reservation ID must be an integer',
      'number.positive': 'Reservation ID must be positive',
      'any.required': 'Reservation ID is required'
    })
});

const paymentQuerySchema = Joi.object({
  status: Joi.string().valid('pending', 'completed', 'failed').optional()
    .messages({
      'string.base': 'Status must be a string',
      'any.only': 'Status must be one of: pending, completed, failed'
    }),
  page: Joi.number().integer().min(1).default(1).optional()
    .messages({
      'number.base': 'Page must be a number',
      'number.integer': 'Page must be an integer',
      'number.min': 'Page must be at least 1'
    }),
  limit: Joi.number().integer().min(1).max(100).default(10).optional()
    .messages({
      'number.base': 'Limit must be a number',
      'number.integer': 'Limit must be an integer',
      'number.min': 'Limit must be at least 1',
      'number.max': 'Limit cannot exceed 100'
    })
});

const adminPaymentQuerySchema = Joi.object({
  status: Joi.string().valid('pending', 'completed', 'failed').optional()
    .messages({
      'string.base': 'Status must be a string',
      'any.only': 'Status must be one of: pending, completed, failed'
    }),
  start_date: Joi.date().iso().optional()
    .messages({
      'date.base': 'Start date must be a valid date',
      'date.format': 'Start date must be in ISO format'
    }),
  end_date: Joi.date().iso().min(Joi.ref('start_date')).optional()
    .messages({
      'date.base': 'End date must be a valid date',
      'date.format': 'End date must be in ISO format',
      'date.min': 'End date must be after start date'
    }),
  page: Joi.number().integer().min(1).default(1).optional()
    .messages({
      'number.base': 'Page must be a number',
      'number.integer': 'Page must be an integer',
      'number.min': 'Page must be at least 1'
    }),
  limit: Joi.number().integer().min(1).max(100).default(10).optional()
    .messages({
      'number.base': 'Limit must be a number',
      'number.integer': 'Limit must be an integer',
      'number.min': 'Limit must be at least 1',
      'number.max': 'Limit cannot exceed 100'
    })
});

const statisticsQuerySchema = Joi.object({
  start_date: Joi.date().iso().optional()
    .messages({
      'date.base': 'Start date must be a valid date',
      'date.format': 'Start date must be in ISO format'
    }),
  end_date: Joi.date().iso().min(Joi.ref('start_date')).optional()
    .messages({
      'date.base': 'End date must be a valid date',
      'date.format': 'End date must be in ISO format',
      'date.min': 'End date must be after start date'
    })
});

module.exports = {
  createPaymentSchema,
  paymentIdParamSchema,
  reservationIdParamSchema,
  paymentQuerySchema,
  adminPaymentQuerySchema,
  statisticsQuerySchema
};
