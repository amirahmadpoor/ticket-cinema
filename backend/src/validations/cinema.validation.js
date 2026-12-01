const Joi = require('joi');

const createCinema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  address: Joi.string().min(5).max(255).required(),
  city: Joi.string().min(2).max(50).required(),
  phone: Joi.string().min(10).max(15).required(),
  facilities: Joi.string().max(500).optional()
});

const updateCinema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  address: Joi.string().min(5).max(255).optional(),
  city: Joi.string().min(2).max(50).optional(),
  phone: Joi.string().min(10).max(15).optional(),
  facilities: Joi.string().max(500).optional()
}).min(1);

module.exports = {
  createCinema,
  updateCinema
};
