const Joi = require('joi');

const createReservation = Joi.object({
  showtime_id: Joi.number().integer().positive().required(),
  seat_ids: Joi.array()
    .items(Joi.number().integer().positive())
    .min(1)
    .max(10)
    .unique()
    .required()
    .messages({
      'array.base': 'seat_ids باید یک آرایه باشد',
      'array.min': 'حداقل یک صندلی باید انتخاب شود',
      'array.max': 'حداکثر ۱۰ صندلی قابل رزرو است',
      'array.unique': 'صندلی‌های تکراری مجاز نیستند',
      'any.required': 'seat_ids الزامی است'
    }),
  expires_in_minutes: Joi.number().integer().positive().optional()
});

const updatePaymentStatus = Joi.object({
  payment_status: Joi.string().valid('unpaid', 'paid', 'refunded').required()
});

module.exports = {
  createReservation,
  updatePaymentStatus
};
