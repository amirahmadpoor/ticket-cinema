// controllers/showtime.controller.js
const db = require('../config/database');
const ApiResponse = require('../utils/response');

// Get all showtimes with filters and pagination
const getAllShowtimes = async (req, res, next) => {
  try {
    const [showtimes] = await db.query(`
      SELECT 
        s.*,
        m.title as movie_title,
        m.duration as movie_duration,
        m.poster_url as movie_poster,
        c.name as cinema_name,
        c.city as cinema_city,
        c.address as cinema_address,
        c.facilities as cinema_facilities
      FROM showtimes s
      LEFT JOIN movies m ON s.movie_id = m.id
      LEFT JOIN cinemas c ON s.cinema_id = c.id
      ORDER BY s.show_date DESC, s.show_time DESC
    `);
    
    return ApiResponse.success(res, { showtimes }, 'Showtimes retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// Get showtime by ID
const getShowtimeById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        s.*,
        m.title as movie_title,
        m.duration as movie_duration,
        m.description as movie_description,
        m.poster_url as movie_poster,
        m.trailer_url as movie_trailer,
        c.name as cinema_name,
        c.city as cinema_city,
        c.address as cinema_address
      FROM showtimes s
      LEFT JOIN movies m ON s.movie_id = m.id
      LEFT JOIN cinemas c ON s.cinema_id = c.id
      WHERE s.id = ?
    `;

    const [showtimes] = await db.query(query, [id]);

    if (showtimes.length === 0) {
      return ApiResponse.notFound(res, 'Showtime not found');
    }

    ApiResponse.success(res, showtimes[0], 'Showtime retrieved successfully');
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getAllShowtimes,
  getShowtimeById
};