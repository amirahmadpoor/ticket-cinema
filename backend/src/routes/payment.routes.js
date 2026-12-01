const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { auth, isAdmin } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  createPaymentSchema,
  paymentIdParamSchema,
  reservationIdParamSchema,
  paymentQuerySchema
} = require('../validations/payment.validation');

// مسیرهای عمومی (نیاز به احراز هویت)
router.post('/', auth, validate(createPaymentSchema), paymentController.createPayment);

router.get('/my-payments', auth, validate(paymentQuerySchema, 'query'), paymentController.getMyPayments);

// router.get('/reservation/:reservation_id', auth, validate(reservationIdParamSchema, 'params'), paymentController.getPaymentByReservation);

// router.get('/:id', auth, validate(paymentIdParamSchema, 'params'), paymentController.getPaymentById);


module.exports = router;
