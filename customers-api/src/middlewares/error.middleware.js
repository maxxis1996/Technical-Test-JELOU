function errorMiddleware(error, _req, res, _next) {
  const statusCode = error.statusCode || 500;

  return res.status(statusCode).json({
    error: error.message || "Internal server error"
  });
}

module.exports = errorMiddleware;