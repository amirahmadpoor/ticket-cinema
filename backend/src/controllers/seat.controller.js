// controllers/seat.controller.js
const db = require('../config/database');
const ApiResponse = require('../utils/response');

//Get all cinema seats with optional filters
// const getAllSeats = async (req, res, next) => {
//   try {
//     const { cinema_id, row_label } = req.query;

//     let query = `
//       SELECT 
//         cs.id,
//         cs.cinema_id,
//         cs.row_label,
//         cs.seat_number,
//         cs.created_at,
//         c.name as cinema_name,
//         c.city
//       FROM cinema_seats cs
//       INNER JOIN cinemas c ON cs.cinema_id = c.id
//       WHERE 1=1
//     `;

//     const params = [];

//     if (cinema_id) {
//       query += ' AND cs.cinema_id = ?';
//       params.push(cinema_id);
//     }

//     if (row_label) {
//       query += ' AND cs.row_label = ?';
//       params.push(row_label);
//     }

//     query += ' ORDER BY cs.cinema_id, cs.row_label, cs.seat_number';

//     const [seats] = await db.query(query, params);

//     return ApiResponse.success(res, seats, 'Cinema seats retrieved successfully');

//   } catch (error) {
//     next(error);
//   }
// };

// Get all seats for a specific cinema
const getSeatsByCinema = async (req, res, next) => {
  try {
    const { cinemaId } = req.params;

    const [cinema] = await db.query(
      'SELECT id FROM cinemas WHERE id = ?',
      [cinemaId]
    );

    if (cinema.length === 0) {
      return ApiResponse.notFound(res, 'Cinema not found');
    }

    const query = `
      SELECT 
        id,
        cinema_id,
        row_label,
        seat_number,
        created_at
      FROM cinema_seats
      WHERE cinema_id = ?
      ORDER BY row_label, seat_number
    `;

    const [seats] = await db.query(query, [cinemaId]);

    return ApiResponse.success(
      res,
      seats,
      `Retrieved ${seats.length} seats for cinema`
    );

  } catch (error) {
    next(error);
  }
};


module.exports = {
  // getAllSeats,
  getSeatsByCinema
};