const db = require('../config/database');
const ApiResponse = require('../utils/response');

//اشتراک در خبرنامه (عمومی)
const subscribe = async (req, res, next) => {
  try {
    const { email } = req.body;

    // بررسی وجود ایمیل قبلی
    const [existing] = await db.query(
      'SELECT id FROM newsletter_subscribers WHERE email = ?',
      [email]
    );

    if (existing.length > 0) {
      return ApiResponse.error(res, 'This email is already subscribed', 400);
    }

    // ثبت اشتراک
    const [result] = await db.query(
      'INSERT INTO newsletter_subscribers (email) VALUES (?)',
      [email]
    );

    const [subscriber] = await db.query(
      'SELECT id, email, subscribed_at FROM newsletter_subscribers WHERE id = ?',
      [result.insertId]
    );

    return ApiResponse.success(res, subscriber[0], 'Successfully subscribed to newsletter', 201);
  } catch (error) {
    next(error);
  }
};


module.exports = {
  subscribe
};
