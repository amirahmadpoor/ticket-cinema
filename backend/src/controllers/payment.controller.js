const db = require('../config/database');
const ApiResponse = require('../utils/response');
const expirePendingReservations = require('../utils/expirePendingReservations');

// ایجاد پرداخت جدید (نمایشی - همیشه موفق)
const createPayment = async (req, res, next) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const {reservation_id} = req.body;
    const user_id = req.user.id;

    // Lock the showtime first, matching reservation creation and expiry cleanup
    // so a payment cannot race with releasing an expired reservation.
    const [reservationShowtimes] = await connection.query(
      'SELECT showtime_id FROM reservations WHERE id = ?',
      [reservation_id]
    );

    if (reservationShowtimes.length === 0) {
      await connection.rollback();
      return ApiResponse.notFound(res, 'Reservation not found');
    }

    const showtimeId = reservationShowtimes[0].showtime_id;
    const [showtimes] = await connection.query(
      'SELECT id FROM showtimes WHERE id = ? FOR UPDATE',
      [showtimeId]
    );

    if (showtimes.length === 0) {
      await connection.rollback();
      return ApiResponse.notFound(res, 'Reservation not found');
    }

    await expirePendingReservations(connection, showtimeId);

    // Re-check the reservation after cleanup while holding its row lock.
    const [reservations] = await connection.query(
      `SELECT id, user_id, total_price, status, payment_status,
              (expires_at <= NOW()) AS is_expired
       FROM reservations
       WHERE id = ?
       FOR UPDATE`,
      [reservation_id]
    );

    if (reservations.length === 0) {
      await connection.commit();
      return ApiResponse.notFound(res, 'Reservation not found or expired');
    }

    const reservation = reservations[0];

    if (reservation.status === 'pending' && reservation.is_expired) {
      await expirePendingReservations(connection, showtimeId);
      await connection.commit();
      return ApiResponse.error(res, 'Cannot pay for an expired reservation', 400);
    }

    // بررسی مالکیت رزرو
    if (reservation.user_id !== user_id) {
      await connection.rollback();
      return ApiResponse.error(res, 'You do not have permission to pay for this reservation', 403);
    }

    // بررسی وضعیت رزرو
    if (reservation.status === 'cancelled') {
      await connection.rollback();
      return ApiResponse.error(res, 'Cannot pay for a cancelled reservation', 400);
    }

    if (reservation.status === 'expired') {
      await connection.rollback();
      return ApiResponse.error(res, 'Cannot pay for an expired reservation', 400);
    }

    // بررسی وضعیت پرداخت
    if (reservation.payment_status === 'paid') {
      await connection.rollback();
      return ApiResponse.error(res, 'This reservation has already been paid', 400);
    }

    // تولید شناسه تراکنش تصادفی
    const transaction_id = `TXN${Date.now()}${Math.floor(Math.random() * 10000)}`;

    // درج پرداخت
    const [result] = await connection.query(
      `INSERT INTO payments (reservation_id, user_id, amount,status, transaction_id)
       VALUES (?, ?, ?, 'completed', ?)`,
      [reservation_id, user_id, reservation.total_price, transaction_id]
    );

    // به‌روزرسانی وضعیت رزرو
    await connection.query(
      `UPDATE reservations SET status = 'confirmed', payment_status = 'paid' WHERE id = ?`,
      [reservation_id]
    );

    await connection.commit();

    // دریافت اطلاعات پرداخت ایجاد شده
    const [payments] = await connection.query(
      'SELECT * FROM payments WHERE id = ?',
      [result.insertId]
    );

    return ApiResponse.success(res, payments[0], 'Payment completed successfully', 201);
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// دریافت جزئیات یک پرداخت خاص (برای کاربر)
// const getPaymentById = async (req, res, next) => {
//   try {
//     const { id } = req.params;
//     const user_id = req.user.id;

//     const [payments] = await db.query(
//       `SELECT p.*, r.reservation_code, r.status as reservation_status
//        FROM payments p
//        JOIN reservations r ON p.reservation_id = r.id
//        WHERE p.id = ? AND p.user_id = ?`,
//       [id, user_id]
//     );

//     if (payments.length === 0) {
//       return ApiResponse.notFound(res, 'Payment not found');
//     }

//     return ApiResponse.success(res, payments[0], 'Payment retrieved successfully');
//   } catch (error) {
//     next(error);
//   }
// };

// دریافت تاریخچه پرداخت‌های کاربر
const getMyPayments = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT p.*, r.reservation_code, r.status as reservation_status
      FROM payments p
      JOIN reservations r ON p.reservation_id = r.id
      WHERE p.user_id = ?
    `;
    const params = [user_id];

    if (status) {
      query += ' AND p.status = ?';
      params.push(status);
    }

    query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [payments] = await db.query(query, params);

    // شمارش کل
    let countQuery = 'SELECT COUNT(*) as total FROM payments WHERE user_id = ?';
    const countParams = [user_id];
    if (status) {
      countQuery += ' AND status = ?';
      countParams.push(status);
    }
    const [countResult] = await db.query(countQuery, countParams);

    return ApiResponse.success(res, {
      payments,
      pagination: {
        total: countResult[0].total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(countResult[0].total / limit)
      }
    }, 'Payments retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// دریافت پرداخت مربوط به یک رزرو خاص
// const getPaymentByReservation = async (req, res, next) => {
//   try {
//     const reservation_id = req.params;
//     const user_id = req.user.id;

//     const [payments] = await db.query(
//       `SELECT p.*, r.reservation_code, r.status as reservation_status
//        FROM payments p
//        JOIN reservations r ON p.reservation_id = r.id
//        WHERE p.reservation_id = ? AND p.user_id = ?`,
//       [reservation_id, user_id]
//     );

//     if (payments.length === 0) {
//       return ApiResponse.notFound(res, 'Payment not found for this reservation');
//     }

//     return ApiResponse.success(res, payments[0], 'Payment retrieved successfully');
//   } catch (error) {
//     next(error);
//   }
// };


module.exports = {
  createPayment,
  // getPaymentById,
  getMyPayments,
  // getPaymentByReservation
};
