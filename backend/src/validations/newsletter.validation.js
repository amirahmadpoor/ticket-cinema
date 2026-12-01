const Joi = require('joi');

const subscribeSchema = Joi.object({
  email: Joi.string().trim().email().max(100).required()
    .messages({
      'string.empty': 'Email is required',
      'string.email': 'Email must be a valid email address',
      'string.max': 'Email must not exceed 100 characters',
      'any.required': 'Email is required'
    })
});


module.exports = {
  subscribeSchema
};
