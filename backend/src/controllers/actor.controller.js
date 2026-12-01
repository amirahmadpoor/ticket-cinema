// src/controllers/actor.controller.js
const db = require('../config/database');
const ApiResponse = require('../utils/response');

// دریافت تمام بازیگران
const getAllActors = async (req, res, next) => {
  try {
    const [actors] = await db.query('SELECT * FROM Actors');
    return ApiResponse.success(res, actors, 'Actors retrieved successfully');
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getAllActors
};
