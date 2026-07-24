/**
 * A lightweight error class that carries an HTTP status code
 * alongside the message. Controllers and services throw this
 * whenever a request cannot be fulfilled, and the central error
 * middleware knows how to translate it into a clean response.
 */
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }
}

module.exports = AppError;
