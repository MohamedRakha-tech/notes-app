const jwt = require('jsonwebtoken');
const { StatusCodes } = require('http-status-codes');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const authenticate = async (req, res, next) => {
  const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];

  if (!token) {
    return next(new AppError('Authentication required. No token provided.', StatusCodes.UNAUTHORIZED));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return next(new AppError('User belonging to this token no longer exists.', StatusCodes.UNAUTHORIZED));
    }
    req.user = user;
    next();
  } catch (error) {
    return next(new AppError('Invalid or expired token.', StatusCodes.UNAUTHORIZED));
  }
};

module.exports = authenticate;
