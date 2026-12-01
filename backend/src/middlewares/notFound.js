const ApiResponse = require('../utils/response');

const notFound = (req, res) => {
  ApiResponse.notFound(res, `Route ${req.originalUrl} not found`);
};

module.exports = notFound;
