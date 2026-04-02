require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const { runDailyBackup } = require('../src/services/backupService');

const main = async () => {
  await connectDB();

  try {
    await runDailyBackup();
  } finally {
    await mongoose.disconnect();
  }
};

main()
  .then(() => {
    console.log('Backup job finished');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Backup job failed:', error.message);
    process.exit(1);
  });
