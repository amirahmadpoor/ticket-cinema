// routes/seat.routes.js
const express = require('express');
const router = express.Router();
const seatController = require('../controllers/seat.controller');
const validate = require('../middlewares/validate');

// Public routes
// router.get('/', seatController.getAllSeats);
router.get('/cinema/:cinemaId', seatController.getSeatsByCinema);


module.exports = router;