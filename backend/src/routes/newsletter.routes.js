const express = require('express');
const router = express.Router();
const newsletterController = require('../controllers/newsletter.controller');
const validate = require('../middlewares/validate');
const { subscribeSchema, } = require('../validations/newsletter.validation');

router.post('/subscribe', validate(subscribeSchema), newsletterController.subscribe);

module.exports = router;
