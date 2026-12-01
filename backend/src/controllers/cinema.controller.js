// controllers/cinema.controller.js
const db = require('../config/database');
const ApiResponse = require('../utils/response');

// دریافت سینما ها
const getAllCinemas = async (req, res, next) => {
  try {
    const [cinemas] = await db.query('SELECT * FROM cinemas ORDER BY name');
    return ApiResponse.success(res, cinemas, 'Cinemas retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// دریافت سینما با ایدی
const getCinemaById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [cinemas] = await db.query(
      'SELECT * FROM cinemas WHERE id = ?',
      [id]
    );

    if (cinemas.length === 0) {
      return ApiResponse.notFound(res, 'Cinema not found');
    }

    return ApiResponse.success(res, cinemas[0]);
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getAllCinemas,
  getCinemaById
};