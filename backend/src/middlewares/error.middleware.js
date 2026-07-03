const { StatusCodes } = require('http-status-codes');
const AppError = require('../utils/AppError');

const errorHandler = (err, req, res, next) => {
  if (process.env.NODE_ENV === 'development') {
    console.error(err);
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ success: false, message: err.message });
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Validation failed', errors });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(StatusCodes.CONFLICT).json({ success: false, message: `Duplicate value for ${field}. Please use another value.` });
  }

  if (err.name === 'CastError') {
    return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: `Invalid ${err.path}: ${err.value}` });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(StatusCodes.UNAUTHORIZED).json({ success: false, message: 'Invalid or expired token' });
  }

  if (err.name === 'MulterError') {
    return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: err.message });
  }

  return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, message: err.message });
};

module.exports = errorHandler;
