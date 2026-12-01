// validations/review.validation.js
const Joi = require('joi');

const createReview = Joi.object({
  movie_id: Joi.number().integer().positive().required(),
  rating: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().max(2000).optional().allow(null, '')
});


module.exports = {
  createReview
};
