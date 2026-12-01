// routes/reservation.routes.js
const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservation.controller');
const { auth } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const reservationValidation = require('../validations/reservation.validation');

router.post('/', auth, validate(reservationValidation.createReservation), reservationController.createReservation);
router.get('/', auth, reservationController.getAllReservations);
router.get('/watched-movies', auth, reservationController.getWatchedMovies);
router.get('/:id', auth, reservationController.getReservationById);
// router.get('/code/:code', auth, reservationController.getReservationByCode);
router.get('/:id/ticket', auth, reservationController.getReservationTicket);

module.exports = router;