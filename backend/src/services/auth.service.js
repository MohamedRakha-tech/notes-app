const { StatusCodes } = require('http-status-codes');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const hashService = require('./hash.service');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('Email already in use', StatusCodes.CONFLICT);
  }

  const hashedPassword = await hashService.hash(password);
  const user = await User.create({ name, email, password: hashedPassword });
  const token = generateToken(user._id);

  return { user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar }, token };
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password', StatusCodes.UNAUTHORIZED);
  }

  const isMatch = await hashService.verify(user.password, password);
  if (!isMatch) {
    throw new AppError('Invalid email or password', StatusCodes.UNAUTHORIZED);
  }

  const token = generateToken(user._id);
  return { user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar }, token };
};

const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', StatusCodes.NOT_FOUND);
  }
  return { id: user._id, name: user.name, email: user.email, avatar: user.avatar };
};

const updateAvatar = async (userId, avatarPath) => {
  const user = await User.findByIdAndUpdate(userId, { avatar: avatarPath }, { new: true });
  if (!user) {
    throw new AppError('User not found', StatusCodes.NOT_FOUND);
  }
  return { id: user._id, name: user.name, email: user.email, avatar: user.avatar };
};

module.exports = { registerUser, loginUser, getCurrentUser, updateAvatar };
