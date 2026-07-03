require('dotenv').config();
require('./src/config/env');
const app = require('./src/app');
const connectDB = require('./src/config/db');

const start = async () => {
  try {
    await connectDB();
    const port = process.env.PORT || 3000;
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

start();
