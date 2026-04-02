require('dotenv').config();
const connectDB = require('./src/config/db');
const app = require('./src/app');
const { scheduleDailyBackup } = require('./src/services/backupService');

const PORT = process.env.PORT || 5000;

// Unhandled promise rejection
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION:', err.message);
  process.exit(1);
});

// Uncaught exception
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err.message);
  process.exit(1);
});

const start = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  });

  if (process.env.ENABLE_DAILY_BACKUP !== 'false') {
    scheduleDailyBackup();
  } else {
    console.log('Daily backup scheduler disabled for this environment');
  }
};

start();
