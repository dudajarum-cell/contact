const { Readable } = require('stream');
const cron = require('node-cron');
const { getDriveClient } = require('../config/googleDrive');
const Contact = require('../models/Contact');

/**
 * Upload a JSON string as a file to Google Drive
 */
const uploadToDrive = async (filename, jsonString) => {
  const drive = getDriveClient();
  if (!drive) return null;

  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;

  // Convert string to readable stream
  const stream = Readable.from([jsonString]);

  try {
    const response = await drive.files.create({
      requestBody: {
        name: filename,
        mimeType: 'application/json',
        parents: [folderId],
      },
      media: {
        mimeType: 'application/json',
        body: stream,
      },
      fields: 'id, name, webViewLink',
    });

    console.log(`Backup uploaded: ${response.data.name} (${response.data.id})`);
    return response.data;
  } catch (err) {
    console.error('Google Drive upload failed:', err.message);
    return null;
  }
};

/**
 * Backup triggered when a new contact is created
 */
const backupOnNewContact = async (contact) => {
  const filename = `contact-${contact._id}-${Date.now()}.json`;
  const json = JSON.stringify(contact.toObject(), null, 2);
  await uploadToDrive(filename, json);
};

/**
 * Full database backup — all contacts exported to one JSON file
 */
const runDailyBackup = async () => {
  try {
    console.log('Running daily Google Drive backup...');
    const contacts = await Contact.find({}).lean();
    const date = new Date().toISOString().split('T')[0];
    const filename = `backup-${date}.json`;
    const json = JSON.stringify({ date, total: contacts.length, contacts }, null, 2);
    await uploadToDrive(filename, json);
    console.log(`Daily backup complete: ${contacts.length} contacts`);
  } catch (err) {
    console.error('Daily backup failed:', err.message);
  }
};

/**
 * Schedule daily backup at 02:00 AM
 */
const scheduleDailyBackup = () => {
  cron.schedule('0 2 * * *', runDailyBackup, {
    timezone: 'Asia/Tashkent',
  });
  console.log('Daily backup scheduled at 02:00 AM (Tashkent time)');
};

module.exports = { backupOnNewContact, runDailyBackup, scheduleDailyBackup };
