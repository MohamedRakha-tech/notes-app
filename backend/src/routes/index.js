const express = require('express');
const router = express.Router();
const authRoutes = require('./auth.routes');
const noteRoutes = require('./note.routes');

router.use('/auth', authRoutes);
router.use('/notes', noteRoutes);

module.exports = router;
