const { StatusCodes } = require('http-status-codes');
const path = require('path');
const fs = require('fs');
const authService = require('../services/auth.service');

const register = async (req, res) => {
  const { user } = await authService.registerUser(req.body);

  res.status(StatusCodes.CREATED).json({ success: true, message: 'Registration successful. Please log in.', data: { user } });
};

const login = async (req, res) => {
  const { user, token } = await authService.loginUser(req.body);

  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(StatusCodes.OK).json({ success: true, message: 'Login successful', data: { user } });
};

const logout = async (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  });

  res.status(StatusCodes.OK).json({ success: true, message: 'Logged out successfully' });
};

const getMe = async (req, res) => {
  const user = await authService.getCurrentUser(req.user._id);
  res.status(StatusCodes.OK).json({ success: true, data: { user } });
};

const uploadAvatar = async (req, res) => {
  if (!req.file) {
    return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'No file uploaded' });
  }

  const oldUser = await authService.getCurrentUser(req.user._id);
  if (oldUser.avatar) {
    const oldPath = path.join(__dirname, '..', '..', 'public', oldUser.avatar);
    fs.unlink(oldPath, (err) => {
      if (err && err.code !== 'ENOENT') {
        console.error('Failed to delete old avatar:', err.message);
      }
    });
  }

  const avatarPath = `/uploads/${req.file.filename}`;
  const user = await authService.updateAvatar(req.user._id, avatarPath);

  res.status(StatusCodes.OK).json({ success: true, message: 'Avatar uploaded', data: { user } });
};

module.exports = { register, login, logout, getMe, uploadAvatar };
