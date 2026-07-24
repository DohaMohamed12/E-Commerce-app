/**
 * Catches every error passed via next(err) anywhere in the app
 * and returns it to the client in one consistent shape.
 *
 * Must be registered last, after all routes, and must keep all
 * four parameters (err, req, res, next) so Express recognizes it
 * as an error-handling middleware.
 */
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Something went wrong on the server.";

  // Mongoose validation errors -> 400 with a readable message
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  // Mongoose bad ObjectId -> 400
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid value for "${err.path}": ${err.value}`;
  }

  // Duplicate key error -> 409
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0];
    message = field
      ? `A record with that ${field} already exists.`
      : "Duplicate value.";
  }

  res.status(statusCode).json({
    success: false,
    status: statusCode,
    message,
  });
}

function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    status: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

module.exports = { errorHandler, notFoundHandler };
