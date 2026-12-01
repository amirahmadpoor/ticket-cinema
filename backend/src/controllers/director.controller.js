const db = require('../config/database');
const ApiResponse = require('../utils/response');

// دریافت همه نویسنده ها
const getAllDirectors = async (req, res, next) => {
  try {
    const [directors] = await db.query('SELECT * FROM Directors ORDER BY name ASC');
    return ApiResponse.success(res, directors, 'Directors retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// Get director by ID with movies
const getDirectorById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const [directors] = await db.query('SELECT * FROM Directors WHERE id = ?', [id]);
    
    if (directors.length === 0) {
      return ApiResponse.notFound(res, 'Director not found');
    }
    
    const director = directors[0];
    
    // Get director's movies
    const [movies] = await db.query(
      `SELECT m.* 
       FROM Movies m
       INNER JOIN MovieDirectors md ON m.id = md.movie_id
       WHERE md.director_id = ?
       ORDER BY m.release_date DESC`,
      [id]
    );
    
    director.movies = movies;
    
    return ApiResponse.success(res, director, 'Director retrieved successfully');
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getAllDirectors,
  getDirectorById
};
