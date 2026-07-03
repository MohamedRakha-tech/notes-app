const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const hpp = require('hpp');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');

const errorHandler = require('./middlewares/error.middleware');
const routes = require('./routes/index');
const { swaggerServe, swaggerSetup } = require('./config/swagger');
const { globalLimiter } = require('./config/rateLimiter');

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'blob:', '*'],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        connectSrc: ["'self'", process.env.CLIENT_URL || '*'],
      },
    },
  })
);
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));

app.use('/api', globalLimiter);
mongoose.set("sanitizeFilter", true)
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());
app.use(hpp({ whitelist: ['category', 'status', 'sort', 'tags', 'search', 'page', 'limit'] }));
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, '..', 'public', 'uploads')));

app.use('/api', routes);
app.use('/api-docs', swaggerServe, swaggerSetup);

app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is running' });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

app.use(errorHandler);

module.exports = app;
