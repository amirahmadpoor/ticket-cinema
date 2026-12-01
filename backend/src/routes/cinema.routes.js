// routes/cinema.routes.js
const express = require('express');
const router = express.Router();
const cinemaController = require('../controllers/cinema.controller');

// Public routes
router.get('/', cinemaController.getAllCinemas);
router.get('/:id', cinemaController.getCinemaById);


module.exports = router;