const Joi = require('joi');

const createMovie = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  description: Joi.string().required(),
  release_date: Joi.date().required(),
  duration: Joi.number().integer().min(1).required(),
  poster_url: Joi.string().uri().optional(),
  trailer_url: Joi.string().uri().optional(),
  rating: Joi.number().min(0).max(10).optional(),
  language: Joi.string().max(50).optional(),
  country: Joi.string().max(100).optional(),
  age_rating: Joi.string().max(10).optional(),
  genres: Joi.array().items(Joi.number().integer()).optional(),
  actors: Joi.array().items(Joi.number().integer()).optional(),
  writers: Joi.array().items(Joi.number().integer()).optional(),
  directors: Joi.array().items(Joi.number().integer()).optional(), 
});

const updateMovie = Joi.object({
  title: Joi.string().min(1).max(255).optional(),
  description: Joi.string().optional(),
  release_date: Joi.date().optional(),
  duration: Joi.number().integer().min(1).optional(),
  poster_url: Joi.string().uri().optional(),
  trailer_url: Joi.string().uri().optional(),
  rating: Joi.number().min(0).max(10).optional(),
  language: Joi.string().max(50).optional(),
  country: Joi.string().max(100).optional(),
  age_rating: Joi.string().max(10).optional(),
  genres: Joi.array().items(Joi.number().integer()).optional(),
  actors: Joi.array().items(Joi.number().integer()).optional(),
  writers: Joi.array().items(Joi.number().integer()).optional(),
  directors: Joi.array().items(Joi.number().integer()).optional(), 
}).min(1);

module.exports = {
  createMovie,
  updateMovie,
};
