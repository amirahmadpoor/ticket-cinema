// controllers/review.controller.js
const db = require('../config/database');
const ApiResponse = require('../utils/response');

// Get reviews by movie
const getReviewsByMovie = async (req, res, next) => {
  try {
    const { movieId } = req.params;

    // Check if movie exists
    const [movies] = await db.query('SELECT id FROM movies WHERE id = ?', [movieId]);
    if (movies.length === 0) {
      return ApiResponse.notFound(res, 'Movie not found');
    }

    const query = `
      SELECT 
        r.id,
        r.user_id,
        u.name as user_name,
        r.rating,
        r.comment,
        r.created_at,
        r.updated_at
      FROM reviews r
      LEFT JOIN users u ON r.user_id = u.id
      WHERE r.movie_id = ?
      ORDER BY r.created_at DESC
    `;

    const [reviews] = await db.query(query, [movieId]);

    // Calculate average rating
    const avgQuery = 'SELECT AVG(rating) as avg_rating, COUNT(*) as total_reviews FROM reviews WHERE movie_id = ?';
    const [avgResult] = await db.query(avgQuery, [movieId]);

    ApiResponse.success(
      res,
      {
        reviews,
        statistics: {
          average_rating: avgResult[0].avg_rating ? parseFloat(avgResult[0].avg_rating).toFixed(2) : 0,
          total_reviews: avgResult[0].total_reviews
        }
      },
      'Reviews retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

// Create new review
const createReview = async (req, res, next) => {
  try {
    const { movie_id, rating, comment } = req.body;
    const user_id = req.user.id;

    // Check if movie exists
    const [movies] = await db.query('SELECT id FROM movies WHERE id = ?', [movie_id]);
    if (movies.length === 0) {
      return ApiResponse.notFound(res, 'Movie not found');
    }

    // Check if user already reviewed this movie
    const [existing] = await db.query(
      'SELECT id FROM reviews WHERE user_id = ? AND movie_id = ?',
      [user_id, movie_id]
    );

    if (existing.length > 0) {
      return ApiResponse.error(res, 'You have already reviewed this movie', 400);
    }

    const insertQuery = `
      INSERT INTO reviews (user_id, movie_id, rating, comment)
      VALUES (?, ?, ?, ?)
    `;

    const [result] = await db.query(insertQuery, [user_id, movie_id, rating, comment || null]);

    const [newReview] = await db.query(
      `SELECT 
        r.id,
        r.user_id,
        r.movie_id,
        m.title as movie_title,
        r.rating,
        r.comment,
        r.created_at
      FROM reviews r
      LEFT JOIN movies m ON r.movie_id = m.id
      WHERE r.id = ?`,
      [result.insertId]
    );

    ApiResponse.success(res, newReview[0], 'Review created successfully', 201);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getReviewsByMovie,
  createReview
};
