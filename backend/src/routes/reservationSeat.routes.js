const express = require('express');
const router = express.Router();
const reservationSeatController = require('../controllers/reservationSeat.controller');
// const validate = require('../middlewares/validate');
const { auth } = require('../middlewares/auth');

router.get('/reservation/:reservationId', auth, reservationSeatController.getReservationSeats);
router.get('/showtime/:showtimeId/available', auth, reservationSeatController.getAvailableSeatsForShowtime);
// router.get('/:id', auth, reservationSeatController.getReservationSeatById);

module.exports = router;
