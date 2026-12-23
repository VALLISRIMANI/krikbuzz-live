const errorMiddleware = (err, req, res, next) => {
  console.error("API Error:", err.message);

  const statusCode = err.statusCode || 500;

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500
        ? "An internal server error occurred"
        : err.message
  });
};

module.exports = errorMiddleware;