// src/controllers/movie.controller.js
const db = require('../config/database');
const ApiResponse = require('../utils/response');

// دریافت تمام فیلم‌ها با فیلتر و صفحه‌بندی
const getAllMovies = async (req, res, next) => {
  try {
    const [movies] = await db.query(`
      SELECT 
        m.*,
        GROUP_CONCAT(DISTINCT g.name) AS genres
      FROM Movies m
      LEFT JOIN movie_genres mg ON m.id = mg.movie_id
      LEFT JOIN Genres g ON mg.genre_id = g.id
      GROUP BY m.id
      ORDER BY m.release_date DESC
    `);

    return ApiResponse.success(
      res,
      movies,
      'Movies retrieved successfully'
    );

  } catch (error) {
    next(error);
  }
};

// دریافت جزئیات یک فیلم
const getMovieById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [movies] = await db.query('SELECT * FROM Movies WHERE id = ?', [id]);

    if (movies.length === 0) {
      return ApiResponse.notFound(res, 'Movie not found');
    }

    const movie = movies[0];

    // دریافت ژانرها
    const [genres] = await db.query(
      'SELECT g.* FROM Genres g JOIN Movie_Genres mg ON g.id = mg.genre_id WHERE mg.movie_id = ?',
      [id]
    );

    // دریافت بازیگران
    const [actors] = await db.query(
      'SELECT a.* FROM Actors a JOIN Movie_Actors ma ON a.id = ma.actor_id WHERE ma.movie_id = ?',
      [id]
    );

    // دریافت نویسندگان
    const [writers] = await db.query(
      'SELECT w.* FROM Writers w JOIN Movie_Writers mw ON w.id = mw.writer_id WHERE mw.movie_id = ?',
      [id]
    );

    // دریافت کارگردان‌ها
    const [directors] = await db.query(
      'SELECT d.* FROM Directors d JOIN Movie_Directors md ON d.id = md.director_id WHERE md.movie_id = ?',
      [id]
    );

    movie.genres = genres;
    movie.actors = actors;
    movie.writers = writers;
    movie.directors = directors;

    return ApiResponse.success(res, movie, 'Movie retrieved successfully');
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getAllMovies,
  getMovieById
};
