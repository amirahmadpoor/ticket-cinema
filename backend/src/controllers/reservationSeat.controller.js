// controllers/reservationSeat.controller.js
const db = require("../config/database");
const ApiResponse = require("../utils/response");
const expirePendingReservations = require("../utils/expirePendingReservations");

// Get all seats for a specific reservation
const getReservationSeats = async (req, res, next) => {
  try {
    const { reservationId } = req.params;
    const userId = req.user.id;

    const query = `
      SELECT
        rs.id,
        rs.reservation_id,
        rs.cinema_seat_id,
        cs.row_label,
        cs.seat_number,
        cs.cinema_id,
        c.name as cinema_name
      FROM reservation_seats rs
      INNER JOIN cinema_seats cs ON rs.cinema_seat_id = cs.id
      INNER JOIN cinemas c ON cs.cinema_id = c.id
      INNER JOIN reservations r ON rs.reservation_id = r.id
      WHERE rs.reservation_id = ? AND r.user_id = ?
      ORDER BY cs.row_label, cs.seat_number
    `;

    const [seats] = await db.query(query, [reservationId, userId]);

    return ApiResponse.success(
      res,
      seats,
      "Reservation seats retrieved successfully",
    );
  } catch (error) {
    next(error);
  }
};

// Get available seats for a specific showtime (مهم‌ترین تابع برای فرانت)
const getAvailableSeatsForShowtime = async (req, res, next) => {
  let connection;

  try {
    const { showtimeId } = req.params;
    connection = await db.getConnection();
    await connection.beginTransaction();

    const [showtime] = await connection.query(
      "SELECT cinema_id FROM showtimes WHERE id = ? FOR UPDATE",
      [showtimeId],
    );

    if (showtime.length === 0) {
      await connection.rollback();
      return ApiResponse.notFound(res, "Showtime not found");
    }

    await expirePendingReservations(connection, showtimeId);

    const cinemaId = showtime[0].cinema_id;

    const query = `
      SELECT 
        cs.id,
        cs.row_label,
        cs.seat_number,
        CASE
          WHEN r.id IS NOT NULL THEN 'reserved'
          ELSE 'available'
        END AS status
      FROM cinema_seats cs
      LEFT JOIN reservation_seats rs ON cs.id = rs.cinema_seat_id
      LEFT JOIN reservations r
        ON rs.reservation_id = r.id
        AND r.showtime_id = ?
        AND r.status NOT IN ('cancelled', 'expired')
        AND (r.expires_at IS NULL OR r.expires_at > NOW())
      WHERE cs.cinema_id = ?
      ORDER BY cs.row_label, cs.seat_number
    `;

    const [seats] = await connection.query(query, [showtimeId, cinemaId]);

    await connection.commit();

    return ApiResponse.success(
      res,
      seats,
      "Available seats retrieved successfully",
    );
  } catch (error) {
    if (connection) await connection.rollback();
    next(error);
  } finally {
    if (connection) connection.release();
  }
};

// Get reservation seat by ID
// const getReservationSeatById = async (req, res, next) => {
//   try {
//     const { id } = req.params;

//     const query = `
//       SELECT
//         rs.id,
//         rs.reservation_id,
//         rs.cinema_seat_id,
//         cs.row_label,
//         cs.seat_number,
//         c.name as cinema_name,
//         r.status as reservation_status,
//         r.user_id
//       FROM reservation_seats rs
//       INNER JOIN cinema_seats cs ON rs.cinema_seat_id = cs.id
//       INNER JOIN cinemas c ON cs.cinema_id = c.id
//       INNER JOIN reservations r ON rs.reservation_id = r.id
//       WHERE rs.id = ?
//     `;

//     const [result] = await db.query(query, [id]);

//     if (result.length === 0) {
//       return ApiResponse.notFound(res, 'Reservation seat not found');
//     }

//     return ApiResponse.success(res, result[0]);
//   } catch (error) {
//     next(error);
//   }
// };

// Add seats to reservation (تابع کلیدی رزرو صندلی)
const addSeatsToReservation = async (
  connection,
  reservationId,
  cinemaSeatIds,
  showtimeId,
) => {
  const [showtimeRows] = await connection.query(
    "SELECT cinema_id FROM showtimes WHERE id = ?",
    [showtimeId],
  );

  if (showtimeRows.length === 0) throw new Error("Showtime not found");

  const cinemaId = showtimeRows[0].cinema_id;

  const placeholders = cinemaSeatIds.map(() => "?").join(",");
  const [seats] = await connection.query(
    `SELECT id, cinema_id FROM cinema_seats WHERE id IN (${placeholders}) FOR UPDATE`,
    cinemaSeatIds,
  );

  if (seats.length !== cinemaSeatIds.length)
    throw new Error("One or more seats not found");

  const invalidSeats = seats.filter((s) => s.cinema_id !== cinemaId);
  if (invalidSeats.length > 0)
    throw new Error("Some seats do not belong to this cinema");

const [alreadyReserved] = await connection.query(
  `SELECT rs.cinema_seat_id
   FROM reservation_seats rs
   INNER JOIN reservations r ON rs.reservation_id = r.id
   WHERE rs.cinema_seat_id IN (${placeholders})
     AND r.showtime_id = ?
     AND r.status NOT IN ('cancelled', 'expired')
     AND (
       r.status <> 'pending'
       OR r.expires_at IS NULL
       OR r.expires_at > NOW()
     )`,
  [...cinemaSeatIds, showtimeId],
);

  if (alreadyReserved.length > 0)
    throw new Error("One or more seats are already reserved");

  const rows = cinemaSeatIds.map((seatId) => [reservationId, seatId]);
  await connection.query(
    "INSERT INTO reservation_seats (reservation_id, cinema_seat_id) VALUES ?",
    [rows],
  );

  return cinemaSeatIds.length;
};

module.exports = {
  getReservationSeats,
  getAvailableSeatsForShowtime,
  // getReservationSeatById,
  addSeatsToReservation,
};
