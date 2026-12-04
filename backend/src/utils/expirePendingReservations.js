// Delete expired pending reservations and restore their showtime capacity.
// The caller must lock the corresponding showtime row before calling this
// helper so cleanup is serialized with reservation creation.
const expirePendingReservations = async (connection, showtimeId) => {
  const [expiredReservations] = await connection.query(
    `SELECT id
     FROM reservations
     WHERE showtime_id = ?
       AND status = 'pending'
       AND expires_at <= NOW()
     ORDER BY id
     FOR UPDATE`,
    [showtimeId],
  );

  if (expiredReservations.length === 0) return 0;

  const reservationIds = expiredReservations.map(({ id }) => id);
  const [reservedSeats] = await connection.query(
    `SELECT id
     FROM reservation_seats
      WHERE reservation_id IN (?)
      FOR UPDATE`,
    [reservationIds],
  );

  const [deleteResult] = await connection.query(
    `DELETE FROM reservations
     WHERE id IN (?)
       AND showtime_id = ?
       AND status = 'pending'
       AND expires_at <= NOW()`,
    [reservationIds, showtimeId],
  );

  // Reservation seats and any related payments are removed by their
  // ON DELETE CASCADE foreign keys. Only restore capacity for rows actually
  // deleted, making repeated cleanup calls safe.
  if (deleteResult.affectedRows > 0 && reservedSeats.length > 0) {
    await connection.query(
      `UPDATE showtimes
       SET available_seats = LEAST(total_seats, available_seats + ?)
       WHERE id = ?`,
      [reservedSeats.length, showtimeId],
    );
  }

  return deleteResult.affectedRows;
};

module.exports = expirePendingReservations;