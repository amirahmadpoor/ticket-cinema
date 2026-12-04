// controllers/reservation.controller.js
const db = require("../config/database");
const ApiResponse = require("../utils/response");
const expirePendingReservations = require("../utils/expirePendingReservations");
// const crypto = require('crypto');
const { addSeatsToReservation } = require("./reservationSeat.controller");

// Generate unique reservation code
// const generateReservationCode = () => {
//   return 'RES' + crypto.randomBytes(6).toString('hex').toUpperCase();
// };

// Get all reservations (برای چک صندلی‌ها و پروفایل)
const getAllReservations = async (req, res, next) => {
  try {
    const userId = req.user.id; // برای فیلتر پروفایل

    const query = `
      SELECT 
        r.id,
        r.user_id,
        r.reservation_code,
        r.total_price,
        r.status,
        r.payment_status,
        r.created_at,
        m.title as movie_title,
        c.name as cinema_name,
        s.show_date,
        s.show_time,
        s.id as showtime_id
      FROM reservations r
      LEFT JOIN showtimes s ON r.showtime_id = s.id
      LEFT JOIN movies m ON s.movie_id = m.id
      LEFT JOIN cinemas c ON s.cinema_id = c.id
      WHERE r.payment_status = 'paid'
        AND r.status IN ('confirmed', 'pending')
        AND user_id = ?
      ORDER BY r.created_at DESC
    `;

    const [reservations] = await db.query(query, [userId]);

    console.log(`Total active reservations: ${reservations.length}`);

    ApiResponse.success(
      res,
      { reservations },
      "Reservations retrieved successfully",
    );
  } catch (error) {
    console.error("Error in getAllReservations:", error);
    next(error);
  }
};

// Get reservation by ID
const getReservationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const query = `
      SELECT 
        r.*,
        m.title as movie_title,
        c.name as cinema_name,
        c.address as cinema_address,
        c.city as cinema_city,
        s.hall_number,
        s.show_date,
        s.show_time,
        s.price as seat_price
      FROM reservations r
      LEFT JOIN showtimes s ON r.showtime_id = s.id
      LEFT JOIN movies m ON s.movie_id = m.id
      LEFT JOIN cinemas c ON s.cinema_id = c.id
      WHERE r.id = ? AND r.user_id = ?
    `;

    const [reservations] = await db.query(query, [id, userId]);

    if (reservations.length === 0) {
      return ApiResponse.notFound(res, "Reservation not found");
    }

    ApiResponse.success(
      res,
      reservations[0],
      "Reservation retrieved successfully",
    );
  } catch (error) {
    next(error);
  }
};

// Get reservation by code
// const getReservationByCode = async (req, res, next) => {
//   try {
//     const { code } = req.params;
//     const userId = req.user.id;

//     const query = `
//       SELECT
//         r.*,
//         m.title as movie_title,
//         c.name as cinema_name,
//         c.address as cinema_address,
//         c.city as cinema_city,
//         s.hall_number,
//         s.show_date,
//         s.show_time,
//         s.price as seat_price
//       FROM reservations r
//       LEFT JOIN showtimes s ON r.showtime_id = s.id
//       LEFT JOIN movies m ON s.movie_id = m.id
//       LEFT JOIN cinemas c ON s.cinema_id = c.id
//       WHERE r.reservation_code = ? AND r.user_id = ?
//     `;

//     const [reservations] = await db.query(query, [code, userId]);

//     if (reservations.length === 0) {
//       return ApiResponse.notFound(res, 'Reservation not found');
//     }

//     ApiResponse.success(res, reservations[0], 'Reservation retrieved successfully');
//   } catch (error) {
//     next(error);
//   }
// };

// Create new reservation

const createReservation = async (req, res, next) => {
  const connection = await db.getConnection();

  try {
    const user_id = req.user.id;
    const { showtime_id, seat_ids = [], expires_in_minutes } = req.body;

    console.log("[CREATE RESERVATION] Received:", {
      user_id,
      showtime_id,
      seat_ids,
    });

    if (!showtime_id || !seat_ids.length) {
      return ApiResponse.error(res, "showtime_id و seat_ids الزامی هستند", 400);
    }

    await connection.beginTransaction();

    // بررسی سانس
    const [showtimes] = await connection.query(
      "SELECT id, cinema_id, available_seats, price FROM showtimes WHERE id = ? FOR UPDATE",
      [showtime_id],
    );

    if (showtimes.length === 0) {
      await connection.rollback();
      return ApiResponse.error(res, `سانس با id=${showtime_id} یافت نشد`, 404);
    }

    // Release seats/capacity from expired pending reservations before checking
    // capacity or attempting to reserve the selected seats.
    await expirePendingReservations(connection, showtime_id);

    // Cleanup may have restored capacity, so use the updated value.
    const [updatedShowtimes] = await connection.query(
      "SELECT available_seats, price FROM showtimes WHERE id = ?",
      [showtime_id],
    );
    const showtime = updatedShowtimes[0];
    console.log("[CREATE RESERVATION] Showtime found:", showtime);

    if (showtime.available_seats < seat_ids.length) {
      await connection.rollback();
      return ApiResponse.error(res, "ظرفیت کافی موجود نیست", 400);
    }

    const totalPrice = showtime.price * seat_ids.length;

    const expiresAt = expires_in_minutes
      ? new Date(Date.now() + expires_in_minutes * 60000)
      : new Date(Date.now() + 15 * 60000);

    // ایجاد رزرو
    const [result] = await connection.query(
      `INSERT INTO reservations 
       (user_id, showtime_id, total_price, status, expires_at) 
       VALUES (?, ?, ?, 'pending', ?)`,
      [user_id, showtime_id, totalPrice, expiresAt],
    );

    const reservationId = result.insertId;

    // افزودن صندلی‌ها
    try {
      await addSeatsToReservation(
        connection,
        reservationId,
        seat_ids,
        showtime_id,
      );
    } catch (seatError) {
      await connection.rollback();
      return ApiResponse.error(res, seatError.message, 400);
    }

    // کاهش ظرفیت
    await connection.query(
      "UPDATE showtimes SET available_seats = available_seats - ? WHERE id = ?",
      [seat_ids.length, showtime_id],
    );

    await connection.commit();

    // برگرداندن اطلاعات کامل
    const [reservation] = await db.query(
      `SELECT r.*, m.title as movie_title, c.name as cinema_name 
       FROM reservations r
       JOIN showtimes s ON r.showtime_id = s.id
       JOIN movies m ON s.movie_id = m.id
       JOIN cinemas c ON s.cinema_id = c.id
       WHERE r.id = ?`,
      [reservationId],
    );

    console.log("[CREATE RESERVATION] Success, reservationId:", reservationId);

    return ApiResponse.success(
      res,
      reservation[0],
      "رزرو با موفقیت ایجاد شد",
      201,
    );
  } catch (error) {
    await connection.rollback();
    console.error("[CREATE RESERVATION] Error:", error);
    next(error);
  } finally {
    connection.release();
  }
};

// Get reservation ticket with seats
const getReservationTicket = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const query = `
      SELECT 
        r.id,
        r.reservation_code,
        r.total_price,
        r.status,
        r.payment_status,

        u.name AS customer_name,
        u.email AS customer_email,
        u.phone AS customer_phone,

        m.title AS movie_title,
        m.duration AS movie_duration,
        m.trailer_url AS trailer,

        c.name AS cinema_name,
        c.address AS cinema_address,

        s.show_date,
        s.show_time,
        s.hall_number,

        cs.row_label,
        cs.seat_number

      FROM reservations r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN showtimes s ON r.showtime_id = s.id
      LEFT JOIN movies m ON s.movie_id = m.id
      LEFT JOIN cinemas c ON s.cinema_id = c.id
      LEFT JOIN reservation_seats rs ON r.id = rs.reservation_id
      LEFT JOIN cinema_seats cs ON rs.cinema_seat_id = cs.id
      WHERE r.id = ? AND r.user_id = ?
    `;

    const [rows] = await db.query(query, [id, user_id]);

    if (rows.length === 0) {
      return ApiResponse.error(res, "رزرو یافت نشد", 404);
    }

    const { row_label, seat_number, ...ticketInfo } = rows[0];

    const seats = rows
      .filter((r) => r.row_label !== null && r.seat_number !== null)
      .map((r) => ({ row_label: r.row_label, seat_number: r.seat_number }));

    return ApiResponse.success(
      res,
      { ...ticketInfo, seats },
      "بلیط با موفقیت دریافت شد",
    );
  } catch (error) {
    next(error);
  }
};

// Get watched movies for current user
const getWatchedMovies = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const query = `
      SELECT DISTINCT
        m.id,
        m.title,
        m.poster_url,
        m.duration,
        m.description,
        m.imdb_rating
      FROM reservations r
      INNER JOIN showtimes s
        ON r.showtime_id = s.id
      INNER JOIN movies m
        ON s.movie_id = m.id
      WHERE r.user_id = ?
        AND r.payment_status = 'paid'
        AND r.status = 'confirmed'
        AND TIMESTAMP(s.show_date, s.show_time) < NOW()
      ORDER BY s.show_date DESC
    `;

    const [movies] = await db.query(query, [userId]);

    return ApiResponse.success(
      res,
      movies,
      "Watched movies retrieved successfully",
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllReservations,
  getReservationById,
  // getReservationByCode,
  createReservation,
  getReservationTicket,
  getWatchedMovies,
};
