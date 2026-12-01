// src/controllers/genre.controller.js
const db = require('../config/database');
const ApiResponse = require('../utils/response');

// دریافت تمام ژانرها
const getAllGenres = async (req, res, next) => {
  try {
    const [genres] = await db.query('SELECT * FROM Genres ORDER BY name');
    return ApiResponse.success(res, genres, 'Genres retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// دریافت یک ژانر
const getGenreById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [genres] = await db.query('SELECT * FROM Genres WHERE id = ?', [id]);
    
    if (genres.length === 0) {
      return ApiResponse.notFound(res, 'Genre not found');
    }
    
    return ApiResponse.success(res, genres[0], 'Genre retrieved successfully');
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getAllGenres,
  getGenreById
};
