// routes/review.routes.js
const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');
const { auth } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const reviewValidation = require('../validations/review.validation');

router.get('/movie/:movieId', reviewController.getReviewsByMovie)
router.post('/', auth, validate(reviewValidation.createReview), reviewController.createReview);

module.exports = router;
