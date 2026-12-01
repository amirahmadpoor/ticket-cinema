const jwt = require('jsonwebtoken');
const ApiResponse = require('../utils/response');
const db = require('../config/database');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return ApiResponse.unauthorized(res, 'No token provided');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const [users] = await db.query(
      'SELECT id, name, email, role FROM users WHERE id = ?',
      [decoded.id]
    );

    if (users.length === 0) {
      return ApiResponse.unauthorized(res, 'User not found or inactive');
    }

    req.user = users[0];
    next();
  } catch (error) {
    return ApiResponse.unauthorized(res, 'Invalid token');
  }
};

const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return ApiResponse.forbidden(res, 'Admin access required');
  }
  next();
};

module.exports = { auth, isAdmin };
