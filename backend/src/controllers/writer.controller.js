// src/controllers/writer.controller.js
const db = require('../config/database');
const ApiResponse = require('../utils/response');

// دریافت تمام نویسندگان
const getAllWriters = async (req, res, next) => {
  try {
    const [writers] = await db.query('SELECT * FROM Writers ORDER BY name');
    return ApiResponse.success(res, writers, 'Writers retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// دریافت یک نویسنده با فیلم‌هایش
const getWriterById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const [writers] = await db.query('SELECT * FROM Writers WHERE id = ?', [id]);
    
    if (writers.length === 0) {
      return ApiResponse.notFound(res, 'Writer not found');
    }
    
    const writer = writers[0];
    
    // دریافت فیلم‌های نویسنده
    const [movies] = await db.query(
      `SELECT m.id, m.title, m.release_date, m.poster_url, m.rating 
       FROM Movies m 
       JOIN MovieWriters mw ON m.id = mw.movie_id 
       WHERE mw.writer_id = ? 
       ORDER BY m.release_date DESC`,
      [id]
    );
    
    writer.movies = movies;
    
    return ApiResponse.success(res, writer, 'Writer retrieved successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllWriters,
  getWriterById
};
